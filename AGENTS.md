# AGENTS.md: Global Universities Index (School Index)

Rules for any agent (Claude, Gemini, other). Shared project knowledge, pipelines and tool gotchas live in **https://github.com/mac9001/agent-code** (start with its `AGENTS.md`, then `docs/sites/`). This file holds only what is specific to this repo.

## Working rules
- One open PR per repo: add to it instead of opening new ones, push rarely (every push triggers a build). Tell Maciej when the batch is ready; do not merge unless he says so.
- No secrets in git. Ask before spending credits, posting socially, or changing domains/DNS.
- Future AI/media assets: **dark backgrounds**, **no baked-in words** (English names only), and inspect generated images by eye before publishing.

## This repo
Normalized global index of 100 landmark research universities, collegiate federations, institutes of technology, and specialized institutions worldwide. Vite + React 19 + TypeScript + `d3-geo`/`topojson-client`/`world-atlas`, deployed as static assets on Cloudflare Workers (`wrangler.jsonc`, `previews: {}`).
- Hub id: `universities`
- Package & Worker name: `school-index`
- Default `SITE_URL`: `https://schoolindex.mainindex.fun`
- Target R2 bucket: `school-index-media` (proposed CDN: `https://school.mainindex.fun`, pending DNS approval; `src/lib/media.ts` returns `null` whenever `VITE_MEDIA_URL` is unset so zero broken `<img>`/`<video>` tags render).

## Commands
`npm run db`, `dev`, `typecheck`, `lint`, `test`, `build`. Per-route OG/Twitter tags, canonicals, `sitemap.xml`, `robots.txt`, `404.html`, and JSON-LD `@graph` (`CollegeOrUniversity`, `FAQPage`, depth-4 `BreadcrumbList`) are generated in `scripts/prerender.mjs`.

## Dataset & Schema
Normalized CSV seeds live under `db/seed/`:
- `regions.csv` (7 global regions)
- `types.csv` (5 institutional types)
- `eras.csv` (5 founding eras)
- `countries.csv` (39 countries/territories, zero unused)
- `universities.csv` (100 ranked institutions with coordinates, founding year, indicative endowment, annual international tuition USD, acceptance rate, student enrollment, Nobel laureate count, 4 pillar scores `research_score`, `teaching_score`, `legacy_score`, `affordability_score`, `overall_score`, `is_public`, `flagship_fields`, narrative notes, and Wikipedia slug)
- `university_crosslinks.csv` (links to Leader Index and Landmark Index)

`scripts/build-db.mjs` enforces foreign keys and `CHECK` constraints via Node 22 `node:sqlite`, computes derived global rankings, and outputs `db/universities.sqlite` + `src/data/universities.json`.

## Env
Build-time env: `SITE_URL`, `VITE_MEDIA_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_LEADER_SITE_URL`, `VITE_LANDMARK_SITE_URL`. About, Contact, Privacy, and Terms pages are included for AdSense readiness and methodology disclosure (indicative tuition/endowment/laureate figures).
