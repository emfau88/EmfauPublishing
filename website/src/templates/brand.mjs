import { esc } from './layout.mjs';

// Internal comparison page. Rendered only in the preview build.
const CONCEPTS = [
  {
    key: 'emfau', name: 'Emfau Editions', rank: 1, idea: 'House name',
    meaning: 'Named after the operating company, Emfau Works, which already appears on the printed cover. "Editions" signals facsimiles and collector copies rather than a self-publishing service.',
    palette: [['Paper', '#f4efe6'], ['Ink', '#1c1a17'], ['Rubric', '#8e2a1e'], ['Gold (decorative)', '#a8844c']],
    type: 'EB Garamond + IBM Plex Mono', mood: 'Same reading-room system; signet repeats the double rule of the black-and-gold cover.',
    pro: 'Invented word, so a strong mark. No EU trade mark EMFAU found (EUIPO eSearch, 05.12.2026). emfaueditions.com, emfaupress.com, emfaupublishing.com and emfau.com unregistered (Verisign RDAP, 05.12.2026). Matches the publisher line already printed on the book.',
    con: 'Carries no meaning for English-speaking buyers and has no obvious pronunciation. emfau.de is registered (since at least 2021, owner not visible). A screen-printing business called EMFAU is listed in Rostock. USPTO and DPMA not yet checked.',
  },
  {
    key: 'rushlight', name: 'Rushlight Editions', rank: 4, idea: 'Reading room',
    meaning: 'A rushlight was the cheapest, humblest light of the pre-electric household: a peeled rush dipped in fat. The name suggests reading old books by a small, steady light, without pomp.',
    palette: [['Paper', '#f4efe6'], ['Ink', '#1c1a17'], ['Rubric', '#8e2a1e'], ['Night', '#191714']],
    type: 'EB Garamond + IBM Plex Mono', mood: 'Warm paper, iron-gall ink, a single red accent taken from manuscript rubrication. Metadata set like a library catalogue card.',
    pro: 'Distinctive and arbitrary for books, so a strong mark. No publisher of that name found. rushlighteditions.com unregistered (05.12.2026). Neutral across esoteric, religious, philosophical and scientific titles.',
    con: 'Shelved 05.12.2026: an active Amazon imprint "Rushlight Press" publishes books (same class). Unfamiliar word for many non-native speakers. rushlightpress.com registered 24.11.2026 by an unknown party.',
  },
  {
    key: 'reliquary', name: 'Reliquary Editions', rank: 2, idea: 'Vault',
    meaning: 'A reliquary is the vessel that keeps what remains of something precious. A facsimile does exactly that for a book.',
    palette: [['Bone', '#efebe2'], ['Verdigris', '#2b3a34'], ['Bronze', '#9a7b4f'], ['Slate', '#1e2523']],
    type: 'Cormorant-style display + EB Garamond text', mood: 'Cool stone and bronze, arched niche signet, quiet museum tone.',
    pro: 'Strongest metaphor for what the press does. reliquaryeditions.com unregistered (05.12.2026).',
    con: 'Religious and slightly gothic connotation narrows the range. Harder to pronounce (REL-i-kwer-ee). A US fiction publisher called Reliquary Press existed (founded 2009, believed defunct).',
  },
  {
    key: 'recto', name: 'Recto Editions', rank: 3, idea: 'Leaf',
    meaning: 'Recto is the right-hand page of an open book, the side that is read first.',
    palette: [['White', '#fbfaf7'], ['Black', '#111111'], ['Ink blue', '#1d3557'], ['Grey', '#8a8f98']],
    type: 'Grotesk + Garamond', mood: 'Modern Swiss restraint, an open spread with the recto set solid.',
    pro: 'Short, crisp, easy to say in any language. rectoeditions.com unregistered (05.12.2026).',
    con: 'Descriptive for printed matter, so weak as a trademark. Several RECTO / RECTO VERSO marks exist in class 16 (France, India). rectopress.com registered 06.2026. Feels more design studio than historical press.',
  },
];

export function brandPage(ctx) {
  const items = CONCEPTS.map((c) => `
  <article class="concept" style="${c.key === 'reliquary' ? 'background:#efebe2' : c.key === 'recto' ? 'background:#fbfaf7' : ''}">
    <span class="label">${c.rank === 1 ? 'Recommendation · ' : ''}Rank ${c.rank} · Concept “${esc(c.idea)}”</span>
    <img src="/assets/brand/${c.key}/lockup.svg" alt="${esc(c.name)} logo lockup" style="height:3.2rem;width:auto">
    <img src="/assets/brand/${c.key}/wordmark.svg" alt="" style="height:2.6rem;width:auto">
    <p>${esc(c.meaning)}</p>
    <div class="swatches">${c.palette.map(([n, h]) => `<span class="swatch"><i style="background:${h}"></i>${n}<br>${h}</span>`).join('')}</div>
    <p class="muted"><strong>Type:</strong> ${esc(c.type)}. ${esc(c.mood)}</p>
    <p><strong>For:</strong> ${esc(c.pro)}</p>
    <p><strong>Against:</strong> ${esc(c.con)}</p>
  </article>`).join('');
  return `<section class="section"><div class="wrap">
  <div class="section-head"><span class="label label--rubric">Internal · preview build only · not linked publicly</span><h1>Brand concepts</h1>
  <p class="lede">Three candidates for the owner’s decision. The site currently uses the first. Changing the name means editing <code>site.config.json</code> only.</p>
  <p class="muted">Preliminary name research, not a legal trademark clearance. See website/brand-decision.md.</p></div>
  <div class="concepts">${items}</div>
  </div></section>`;
}
