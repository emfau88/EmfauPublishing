export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const NAV = [
  { href: '/books/', label: 'Catalogue' },
  { href: '/edition-standards/', label: 'Our standards' },
  { href: '/about/', label: 'About' },
  { href: '/ordering/', label: 'Ordering' },
];
const FOOTER_NAV = [...NAV, { href: '/contact/', label: 'Contact' }];

export function layout(ctx, { path, title, description, body, ogImage, ogImageAlt, jsonLd, noindex = false, bare = false, after = '', preloadImage = null, styles = [], bodyClass = '', themeColor = '#f6f1e7' }) {
  const { config, mode } = ctx;
  const brand = config.brand;
  const fullTitle = path === '/' ? `${brand.name} — ${brand.tagline}` : `${title} — ${brand.name}`;
  const base = config.site.baseUrl ? config.site.baseUrl.replace(/\/$/, '') : null;
  const canonical = base ? `<link rel="canonical" href="${esc(base + path)}">` : '';
  const ogUrl = base ? `<meta property="og:url" content="${esc(base + path)}">` : '';
  const ogImg = ogImage ? (base ? base + ogImage : ogImage) : null;
  const robots = (noindex || !config.site.launchReady) ? '<meta name="robots" content="noindex, nofollow">' : '';
  const cta = ctx.navCta && !path.startsWith(ctx.navCta.href) ? `<li><a class="nav-cta" href="${esc(ctx.navCta.href)}">${esc(ctx.navCta.label)}</a></li>` : '';
  const nav = NAV.map((n) => `<li><a href="${n.href}"${path.startsWith(n.href) ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`).join('') + cta;
  const notice = !config.site.launchReady
    ? `<div class="notice" role="note"><strong>${esc(config.site.previewNotice)}</strong>${mode === 'preview' ? ' · Local preview build, includes internal pages.' : ''}</div>`
    : '';
  const contact = config.contact.email
    ? `<a href="mailto:${esc(config.contact.email)}">${esc(config.contact.email)}</a>`
    : `<span class="placeholder">${esc(config.contact.emailPlaceholder)}</span>`;
  const year = new Date().getFullYear();

  return `<!doctype html>
<html lang="${esc(config.site.language)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
${robots}
${canonical}
<meta name="theme-color" content="${esc(themeColor)}">
<link rel="icon" href="/assets/brand/${esc(brand.concept)}/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/eb-garamond-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
${preloadImage ? `<link rel="preload" as="image" href="${esc(preloadImage.href)}"${preloadImage.srcset ? ` imagesrcset="${esc(preloadImage.srcset)}" imagesizes="${esc(preloadImage.sizes)}"` : ''} fetchpriority="high">` : ''}
<link rel="stylesheet" href="/styles/main.css">${styles.map((s) => `\n<link rel="stylesheet" href="${esc(s)}">`).join('')}
<meta property="og:type" content="${path.startsWith('/books/') && path !== '/books/' ? 'book' : 'website'}">
<meta property="og:site_name" content="${esc(brand.name)}">
<meta property="og:title" content="${esc(title || brand.name)}">
<meta property="og:description" content="${esc(description)}">
${ogUrl}
${ogImg ? `<meta property="og:image" content="${esc(ogImg)}">${ogImageAlt ? `\n<meta property="og:image:alt" content="${esc(ogImageAlt)}">` : ''}\n<meta name="twitter:card" content="summary_large_image">` : '<meta name="twitter:card" content="summary">'}
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : ''}
${ctx.analytics?.head || ''}
<script src="/js/site.js" defer></script>
</head>
<body${[after ? 'has-buybar' : '', bodyClass].filter(Boolean).length ? ` class="${esc([after ? 'has-buybar' : '', bodyClass].filter(Boolean).join(' '))}"` : ''} data-analytics="${ctx.analytics?.enabled ? 'on' : 'off'}">
<a class="skip" href="#main">Skip to content</a>
${notice}
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="/">
      <img src="/assets/brand/${esc(brand.concept)}/signet.svg" alt="" width="35" height="35">
      <span><span class="brand-name">${esc(brand.shortName)}</span><span class="brand-sub">${esc(brand.sub || '')}</span></span>
    </a>
    ${bare ? '<p class="header-aside">Printed and delivered by Lulu</p>' : `<nav class="nav" aria-label="Main">
      <details open><summary>Menu</summary><ul>${nav}</ul></details>
    </nav>`}
  </div>
</header>
<main id="main">
${body}
</main>
${after}
<footer class="site-footer">
  <div class="wrap">
    <p class="footer-claim">${esc(brand.tagline)}</p>
    <div class="footer-grid">
      <div>
        <span class="label">${esc(brand.name)}</span>
        <p>${esc(brand.description)}</p>
        <p>Contact: ${contact}</p>
      </div>
      <div>
        <span class="label">The press</span>
        <ul>${FOOTER_NAV.map((n) => `<li><a href="${n.href}">${esc(n.label)}</a></li>`).join('')}</ul>
      </div>
      <div>
        <span class="label">Legal</span>
        <ul>
          <li><a href="/legal/imprint/">Legal notice (Impressum)</a></li>
          <li><a href="/legal/privacy/">Privacy policy</a></li>
          <li><a href="/legal/terms/">Terms &amp; consumer information</a></li>
        </ul>
      </div>
    </div>
    <p class="colophon">© ${year} ${esc(brand.operator)}, ${esc(brand.country)}. ${esc(brand.name)} is a publishing name of ${esc(brand.operator)}. Set in EB Garamond. Historical texts and source scans are in the public domain; their sources are named on each book page.</p>
  </div>
</footer>
</body>
</html>
`;
}
