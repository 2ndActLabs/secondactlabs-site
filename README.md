# Second Act Labs — studio and Journal

Static pages with one signup endpoint and no site build step. Production is the Git-connected Cloudflare Pages project
`secondactlabs-site`, deployed from the protected `master` branch.

## Contents
- index.html — studio homepage (inline CSS + vanilla JS: contour-field hero, scroll reveals, parallax, hide-on-scroll header)
- journal/ — Journal index, essays and sample media
- films.js — shared silent video controls and motion preferences
- letter.css and letter.js — studio email invitation
- functions/api/letters.js and _routes.json — only /api/letters runs a Pages Function
- assets/ — product screenshots for GenCatalog, Fieldnote, Street Legal, and Silverkeep
- favicon.svg / favicon.ico / favicon-16.png / favicon-32.png — the rule mark alone (identity rule 1)
- avatar-180.png (apple-touch-icon), avatar-512.png
- robots.txt, sitemap.xml, llms.txt
- _headers — Cloudflare Pages / Netlify header rules (ignore on other hosts)

## Brand refresh notes
- Type: EB Garamond (masthead, headlines, italic Act), Archivo (proposition, body), IBM Plex Mono (uppercase labels).
- Off-white is #f4f1ea on #0b0a09, per the identity sheet.
- The "2A" monogram is retired. The masthead is the double-rule glyph + Second *Act* Labs.
- Footer colophon uses the paste-ready "Built by" setting from identity-final/colophons/street-legal.html.
- The hero links to GenCatalog, Fieldnote, Street Legal and Silverkeep in four columns on wide screens, two pairs on tablets and four rows on phones. Silverkeep remains No. 04, In the Lab. The Mac library and iPhone Collections screenshots use sample media. The iPhone comes first on narrow screens. Each Silverkeep screenshot opens at full size.

## Deployment
- Fonts load from Google Fonts — no local font files needed.
- No dependencies, no framework, no build.
- Hero canvas and scroll effects degrade gracefully without JS (content stays visible).
- gencatalog-library.webp is 5120px wide (918 KB). Optionally generate a ~2400px version to save bandwidth.
- Update sitemap.xml lastmod on future edits.

## Studio notes

- The production Pages project binds LETTERS to the dedicated secondactlabs-letters D1 database. Its schema is in .github/sql/letters.sql. Leave preview deployments unbound. No app launch list participates.
- A successful signup records only an address and its initial UTC request time. Case variants have the same result. These are requests, without mailbox verification. There is no outbound mailer.
- The unsubscribe link opens a request to studio support. Process each request from the matching address by removing that exact row from studio_letters before any future send. Keep addresses out of code, logs and issue reports.
- Run `node .github/scripts/test-studio.mjs` on Node 22.13+ for isolated SQLite and redirect tests. For browser testing use `wrangler pages dev . --d1 LETTERS` with a local database initialized from the schema. Use synthetic addresses only.

## Canonical address

- Pages owns secondactlabs.com. The separate redirect in .github/www accepts only www.secondactlabs.com and returns a permanent redirect to the HTTPS main address with the same path and query.
- Deploy that redirect only from a clean, reviewed master revision using `wrangler deploy --config .github/www/wrangler.jsonc` when its configuration or code changes. Check the destination for the root and a nested Journal URL. This command does not deploy Pages.

## Release safety
- `master` is the production source of truth. Direct production uploads and dirty-worktree deploys are prohibited.
- Run `node .github/scripts/verify-site.mjs` before opening a pull request.
- `.github/brand-contract.json` pins the approved refreshed identity, required homepage markers, product count, and identity-asset hashes.
- The required `Verify approved site` check blocks identity regressions before merge.
- `Verify production parity` checks every production push and runs every 15 minutes so an out-of-band deployment cannot remain silent.
- The approved recovery point is tagged `approved-brand-2026-08-17`.
