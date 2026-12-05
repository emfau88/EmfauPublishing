# Emfau Editions

Restored facsimile editions of historical books, printed on demand.
Emfau Editions is the preferred imprint name of **Emfau Works**; the final name is pending a trademark check.

First title: **The Key of Solomon the King (Clavicula Salomonis)**, translated and edited by S. Liddell MacGregor Mathers, restored from the 1889 first edition. 160 pages, 7 × 10 in hardcover, premium black-and-white printing on cream paper.

## Links

| | |
|---|---|
| Lulu Bookstore | [The Key of Solomon the King](https://www.lulu.com/shop/s-liddell-macgregor-mathers-and-s-liddell-macgregor-mathers/the-key-of-solomon-the-king/hardcover/product-je456k7.html) (URL may change after a contributor correction; stable part: `product-je456k7`) |
| Project status | [PROJECT_STATUS.md](PROJECT_STATUS.md) |
| Development preview | to follow (the owner sets it up; not online yet). Local preview and phone testing: [website/README.md](website/README.md). Access-protected online preview under a neutral project name: [website/cloudflare-setup.md](website/cloudflare-setup.md) |
| Official website | to follow |
| Publishing playbook | [commerce/lulu-publishing-playbook.md](commerce/lulu-publishing-playbook.md) |

## Repository structure

| Path | Content | Owner |
|---|---|---|
| `book/` | Restoration and print production: audit, page mapping, production record, `product-facts.json` (single source of product data), pipeline and cover tool | Agent 03 |
| `commerce/` | Lulu print spec, pricing and cost model, sales configuration, launch and reporting notes | Agent 02 |
| `website/` | Static publisher website V2 (Node, no framework), tests, screenshots V1/V2, Cloudflare Pages setup. Brand name is set in `website/site.config.json` only | Agent 01 |
| `local-artifacts/` | Small generated reports only | — |

Print-ready PDFs are deliberately **not** in this repository.

## Working rules

- `main` is the integration branch. New branches start from `main`; changes arrive by pull request.
- Each area changes only its own directory.
- No credentials, tax, address or payment data in the repository.
- No public release, domain registration, paid order or advertising without the owner's approval.

## Quick start

```bash
# website
cd website && npm ci && npm test && npm run preview   # http://localhost:4173 (phone in the same Wi-Fi: http://<PC-IP>:4173)
npm run test:e2e                                      # browser, accessibility and responsive checks (needs Playwright Chromium)

# book pipeline tests
cd book/pipeline && pip install -r requirements.txt && pytest
```
