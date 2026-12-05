// Privacy-friendly analytics, prepared but OFF by default (site.config.json analytics.enabled=false).
// Supported providers (both cookieless):
//   umami      : { provider: "umami", scriptUrl: "https://cloud.umami.is/script.js", websiteId: "<uuid>" }
//                page views + custom events (book_detail_view, landing_view, outbound_lulu) + UTM reports.
//   cloudflare : { provider: "cloudflare", token: "<beacon token>" }  page views only, no custom events.
// Nothing is injected unless enabled AND the provider config is complete. Before enabling,
// the privacy policy must name the provider (see analytics-plan.md); the build refuses otherwise.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function analyticsSetup(a) {
  const off = { enabled: false, head: '', csp: { script: [], connect: [] }, warnings: [] };
  if (!a?.enabled) return off;
  if (!a.privacyNoticeReady) return { ...off, warnings: ['analytics.enabled but privacyNoticeReady is not true: not injected'] };
  if (a.provider === 'umami') {
    let u;
    try { u = new URL(a.scriptUrl); } catch { return { ...off, warnings: ['umami: invalid scriptUrl'] }; }
    if (u.protocol !== 'https:' || !UUID.test(a.websiteId || '')) return { ...off, warnings: ['umami: scriptUrl must be https and websiteId a UUID'] };
    return {
      enabled: true,
      provider: 'umami',
      head: `<script defer src="${esc(u.href)}" data-website-id="${esc(a.websiteId)}" data-do-not-track="true"></script>\n<script defer src="/js/track-umami.js"></script>`,
      csp: { script: [u.origin], connect: [u.origin, ...(a.connectOrigins || [])] },
      warnings: [],
    };
  }
  if (a.provider === 'cloudflare') {
    if (!/^[0-9a-f]{32}$/i.test(a.token || '')) return { ...off, warnings: ['cloudflare: token must be the 32-hex beacon token'] };
    return {
      enabled: true,
      provider: 'cloudflare',
      head: `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${esc(a.token)}"}'></script>`,
      csp: { script: ['https://static.cloudflareinsights.com'], connect: ['https://cloudflareinsights.com'] },
      warnings: [],
    };
  }
  return { ...off, warnings: [`unknown analytics provider "${a.provider}"`] };
}
