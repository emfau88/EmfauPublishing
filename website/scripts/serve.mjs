#!/usr/bin/env node
// Tiny zero-dependency static server for local preview.
//   node scripts/serve.mjs [dir] [port]   (defaults: dist-preview 4173)
//   EMFAU_BASE_PATH=/name serves the directory below that prefix, like a GitHub Pages project site.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = resolve(ROOT, process.argv[2] || 'dist-preview');
const port = Number(process.argv[3] || process.env.PORT || 4173);
const base = `/${String(process.env.EMFAU_BASE_PATH || '').replace(/^\/+|\/+$/g, '')}`.replace(/^\/$/, '');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let pathname = decodeURIComponent(url.pathname);
    if (base) {
      if (pathname === base) { res.writeHead(301, { Location: `${base}/` }).end(); return; }
      if (!pathname.startsWith(`${base}/`)) { res.writeHead(404, { 'Content-Type': TYPES['.txt'] }).end(`Not found. The site is served below ${base}/`); return; }
      pathname = pathname.slice(base.length);
    }
    let p = normalize(pathname).replace(/^(\.\.[/\\])+/, '');
    let file = join(dir, p);
    if (!file.startsWith(dir)) { res.writeHead(403).end(); return; }
    let s = await stat(file).catch(() => null);
    if (s && s.isDirectory()) { file = join(file, 'index.html'); s = await stat(file).catch(() => null); }
    if (!s) {
      const body = await readFile(join(dir, '404.html'));
      res.writeHead(404, { 'Content-Type': TYPES['.html'] }).end(body); return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(await readFile(file));
  } catch (e) { res.writeHead(500).end(String(e)); }
}).listen(port, () => console.log(`Serving ${dir} at http://localhost:${port}${base}/`));
