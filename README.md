# Global Universities Index (School Index)

An open, normalized reference atlas of 100 landmark universities, collegiate federations, institutes of technology, and specialized research institutions worldwide. Built with Vite, React 19, TypeScript, Node 22 `node:sqlite`, and Natural Earth `d3-geo` maps—featuring an interactive 4-slider Custom Ranking Builder, Cost vs. Prestige scatter plot, global campus map, side-by-side comparer, eight curated Top 10 lists, and cross-links to Leader Index and Landmark Index.

Part of the [mainindex.fun](https://mainindex.fun) network.

## Commands
- `npm run db` — rebuild `db/universities.sqlite` and `src/data/universities.json` from `db/seed/*.csv`
- `npm run dev` — start Vite dev server
- `npm run typecheck` — run TypeScript type checks
- `npm run lint` — run `oxlint` across `src` and `scripts`
- `npm test` — run Vitest dataset validation tests
- `npm run build` — build client bundle + SSR prerender all routes, `sitemap.xml`, `robots.txt`, and `404.html`

## Env vars (optional, build-time)
`SITE_URL`, `VITE_MEDIA_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_LEADER_SITE_URL`, `VITE_LANDMARK_SITE_URL`.

## Media & R2
Target R2 bucket: `school-index-media`, CDN: `https://school.mainindex.fun`. `src/lib/media.ts` returns `null` when `VITE_MEDIA_URL` is unset so no broken media elements render.

## License
MIT © Maciej (mac9001).
