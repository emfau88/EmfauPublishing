// Product photos of the PRINTED book (proof copy or production copy).
//
// Rules (see website/photo-brief.md):
// - Only real photographs of a physical copy. No renders, mockups or AI images.
// - A slot is shown publicly only if: file exists, alt + caption set,
//   approved === true, approved_by + approved_at set, photo_of_revision set.
// - Unapproved photos appear only in the preview build, flagged as internal.
// - Every rendered caption gets a fixed suffix naming it a photograph of the
//   printed copy and the interior revision it shows, so nothing digital can
//   pass as a photo and no photo can drift away from the product data.

import { readFileSync, existsSync, openSync, readSync, closeSync } from 'node:fs';
import { join, extname } from 'node:path';

export const PHOTO_ROLES = ['hero', 'gallery', 'og'];
const EXT = new Set(['.jpg', '.jpeg', '.webp', '.png']);

// Read pixel dimensions from the file header (JPEG, PNG, WebP). No dependencies.
export function imageSize(file) {
  const fd = openSync(file, 'r');
  try {
    const buf = Buffer.alloc(256 * 1024);
    const n = readSync(fd, buf, 0, buf.length, 0);
    const b = buf.subarray(0, n);
    if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
    if (b.length > 30 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
      const kind = b.toString('ascii', 12, 16);
      if (kind === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
      if (kind === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
      if (kind === 'VP8L') { const v = b.readUInt32LE(21); return { width: 1 + (v & 0x3fff), height: 1 + ((v >> 14) & 0x3fff) }; }
    }
    if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
      let i = 2;
      while (i + 9 < b.length) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
    return null;
  } finally { closeSync(fd); }
}

export function loadPhotoManifest(dir, bookId) {
  const p = join(dir, `${bookId}.json`);
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null;
}

export function isApproved(slot) {
  return slot.approved === true && !!slot.approved_by && !!slot.approved_at && !!slot.photo_of_revision;
}

// Returns { photos: [...usable], warnings: [...] }. photos[i].internal = true in preview for unapproved ones.
export function resolvePhotos(manifest, { photosDir, mode = 'public', currentRevision = null }) {
  const out = { photos: [], warnings: [] };
  if (!manifest?.slots) return out;
  for (const s of manifest.slots) {
    if (!s.file) continue; // empty slot: nothing to show, nothing to warn
    const w = (msg) => out.warnings.push(`photo ${s.id}: ${msg}`);
    if (!PHOTO_ROLES.includes(s.role)) { w(`unknown role "${s.role}"`); continue; }
    if (!EXT.has(extname(s.file).toLowerCase()) || s.file.includes('/') || s.file.includes('\\')) { w('file must be a plain .jpg/.webp/.png name inside the photos folder'); continue; }
    const from = join(photosDir, s.file);
    if (!existsSync(from)) { w(`file missing: ${s.file}`); continue; }
    if (!s.alt?.trim() || !s.caption?.trim()) { w('alt and caption are required'); continue; }
    const approved = isApproved(s);
    if (!approved && mode !== 'preview') { w('not approved for public use, skipped'); continue; }
    const size = imageSize(from);
    if (!size) { w('could not read image size'); continue; }
    if (approved && currentRevision && s.photo_of_revision !== currentRevision) w(`shows interior ${s.photo_of_revision}, product data is ${currentRevision}`);
    const rev = s.photo_of_revision ? ` (interior ${s.photo_of_revision})` : '';
    out.photos.push({
      id: s.id, role: s.role, from, src: `photos/${s.file}`, ...size, alt: s.alt.trim(),
      caption: `${s.caption.trim()} Photograph of the printed ${manifest.copy_kind === 'production' ? 'book' : 'proof copy'}${rev}.`,
      internal: !approved,
    });
  }
  return out;
}
