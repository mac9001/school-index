import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SSR_OUT = path.join(ROOT, 'dist-ssr');
const SITE_URL = (process.env.SITE_URL || 'https://schoolindex.mainindex.fun').replace(/\/$/, '');
const GTM_ID = process.env.GTM_ID || '';
const GA_ID = process.env.GA_ID || '';
const ADSENSE_CLIENT = process.env.ADSENSE_CLIENT || '';

function headExtra() {
  const out = [];
  if (GTM_ID) {
    out.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');</script>`
    );
  }
  if (GA_ID) {
    out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`);
    out.push(
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`
    );
  }
  if (ADSENSE_CLIENT) {
    out.push(
      `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`
    );
  }
  return out.join('\n    ');
}

const BODY_EXTRA = GTM_ID
  ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
  : '';

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'universities.json'), 'utf8'));

await build({
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
  },
  logLevel: 'silent',
});

const entryUrl = pathToFileURL(path.join(SSR_OUT, 'entry-server.js')).href;
const { render } = await import(entryUrl);
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fmtTuition(usd) {
  if (usd === 0) return 'Free ($0/yr)';
  return `$${usd.toLocaleString('en-US')}/yr`;
}

function fmtEndowment(usdB) {
  if (usdB >= 1) return `$${usdB.toFixed(1)}B`;
  return `$${Math.round(usdB * 1000)}M`;
}

function writeRoute(routePath, title, description, extra = {}) {
  const appHtml = render(routePath);
  const canonical = `${SITE_URL}${routePath}`;
  let html = template.replace('<!--app-html-->', appHtml);
  const meta = [
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  ];
  if (extra.jsonLd) {
    meta.push(
      `<script type="application/ld+json">${JSON.stringify(extra.jsonLd).replaceAll('<', '\\u003c')}</script>`
    );
  }
  html = html.replace('<!--head-extra-->', [...meta, headExtra()].filter(Boolean).join('\n    '));
  html = html.replace('<!--body-extra-->', BODY_EXTRA);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />\n    <link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  const rel = routePath === '/' ? 'index.html' : path.join(routePath.slice(1), 'index.html');
  const outPath = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
}

const regionsMap = new Map(data.regions.map((r) => [r.id, r]));
const typesMap = new Map(data.types.map((t) => [t.id, t]));
const erasMap = new Map(data.eras.map((e) => [e.id, e]));

const LIST_ROUTES = [
  ['highest-research', 'Highest Research Output — Top 10 Global Universities'],
  ['most-nobel-laureates', 'Most Nobel Laureates — Top 10 Universities'],
  ['oldest-universities', 'Oldest Surviving Universities — Top 10 Foundations'],
  ['lowest-acceptance', 'Lowest Acceptance Rates — Top 10 Most Selective Universities'],
  ['best-value-flagships', 'Best Value Low-Tuition Flagships — Top 10 Universities'],
  ['largest-endowments', 'Largest Endowments — Top 10 University Funds'],
  ['top-stem-institutes', 'Top STEM & Technology Institutes — Top 10 Worldwide'],
  ['leading-asia-oceania', 'Leading Asian & Oceanic Universities — Top 10'],
  ['us-public-universities', 'Top 10 US Public Universities — Flagship Rankings'],
  ['us-private-universities', 'Top 10 US Private Universities — Elite Research Rankings'],
];

const routes = [
  {
    path: '/',
    title: 'Global Universities Index — World Higher Education Atlas & Custom Rankings',
    description: `Explore ${data.counts.universities} landmark global universities across ${data.counts.countries} countries with interactive 4-slider custom rankings, Cost vs. Prestige analysis, and Natural Earth campus maps.`,
  },
  {
    path: '/universities/',
    title: 'All Global Universities — School Index Directory',
    description: `Search, filter, and compare all ${data.counts.universities} profiled global universities by region, type, founding era, public/private charter, tuition, acceptance rate, and research score.`,
  },
  {
    path: '/compare/',
    title: 'Compare Universities Side by Side — School Index',
    description: 'Head-to-head comparison of any two global universities across 4-pillar scores, international tuition, endowment, acceptance rate, Nobel laureates, and founding era.',
  },
  {
    path: '/lists/',
    title: 'Top 10 Global University Lists — School Index',
    description: 'Ten curated Top 10 rankings covering highest research output, US Public and US Private universities, most Nobel laureates, oldest foundations, selectivity, best value flagships, endowments, and STEM institutes.',
  },
  {
    path: '/about/',
    title: 'About Global Universities Index — Methodology & Disclosures',
    description: 'How School Index compiles its normalized SQLite dataset, 4-pillar weighting formula, and indicative international tuition, endowment, and laureate disclosures.',
  },
  {
    path: '/contact/',
    title: 'Contact Global Universities Index',
    description: 'Submit tuition updates, historical corrections, or university nominations for Global Universities Index.',
  },
  {
    path: '/privacy/',
    title: 'Privacy Policy — Global Universities Index',
    description: 'Privacy Policy for Global Universities Index (School Index).',
  },
  {
    path: '/terms/',
    title: 'Terms of Use — Global Universities Index',
    description: 'Terms of Use for Global Universities Index (School Index).',
  },
];

for (const [id, title] of LIST_ROUTES) {
  routes.push({
    path: `/lists/${id}/`,
    title: `${title} | School Index`,
    description: `Explore the ${title} ranking derived from School Index’s normalized SQLite dataset of ${data.counts.universities} global universities.`,
  });
}

for (const r of data.regions) {
  routes.push({
    path: `/regions/${r.id}/`,
    title: `${r.name} Universities — Global Universities Index`,
    description: r.description,
  });
}

for (const t of data.types) {
  routes.push({
    path: `/types/${t.id}/`,
    title: `${t.name} Universities — Global Universities Index`,
    description: t.description,
  });
}

for (const e of data.eras) {
  routes.push({
    path: `/eras/${e.id}/`,
    title: `${e.name} Universities — Global Universities Index`,
    description: e.description,
  });
}

for (const co of data.countries) {
  routes.push({
    path: `/countries/${co.id}/`,
    title: `${co.name} Universities — Global Universities Index`,
    description: `Profiled landmark universities in ${co.name} with indicative tuition, endowments, acceptance rates, Nobel laureate counts, and campus maps.`,
  });
}

for (const u of data.universities) {
  const region = regionsMap.get(u.region_id);
  const type = typesMap.get(u.type_id);
  const era = erasMap.get(u.era_id);

  const faqEntities = [
    {
      '@type': 'Question',
      name: `Where is ${u.name} located and when was it founded?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${u.name} is located in ${u.city}, ${u.country_name} (${region?.name ?? u.region_name}), at ${u.lat.toFixed(3)}°, ${u.lon.toFixed(3)}°. It was founded in ${u.founded_year} CE during the ${era?.name ?? u.era_id} era and operates as a ${u.is_public ? 'public' : 'private'} ${type?.name ?? u.type_id}.`,
      },
    },
    {
      '@type': 'Question',
      name: `How does ${u.name} score across the four School Index pillars?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${u.name} posts an overall weighted index score of ${u.overall_score}/100 (${u.overall_tier} tier, ranking #${u.overall_rank} overall out of ${data.counts.universities}). Pillar scores: ${u.research_score}/100 Research Output, ${u.teaching_score}/100 Teaching & Selectivity, ${u.legacy_score}/100 Nobel & Legacy, and ${u.affordability_score}/100 Affordability.`,
      },
    },
    {
      '@type': 'Question',
      name: `What is the typical annual international tuition at ${u.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Indicative annual international tuition is approximately ${fmtTuition(u.tuition_intl_usd)}. Actual net costs vary by program, residency agreements, and scholarship funding.`,
      },
    },
    {
      '@type': 'Question',
      name: `How selective is ${u.name} and how large is its student body?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `The indicative acceptance rate is approximately ${u.acceptance_rate_pct.toFixed(1)}%, with total enrollment near ${u.students_total.toLocaleString('en-US')} students.`,
      },
    },
    {
      '@type': 'Question',
      name: `What fields and research strengths define ${u.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Flagship academic strengths include ${u.flagship_fields}. ${u.academic_note}`,
      },
    },
    {
      '@type': 'Question',
      name: `How many Nobel laureates and what endowment are associated with ${u.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Publicly compiled affiliation estimates associate roughly ${u.nobel_laureates} Nobel laureate${u.nobel_laureates === 1 ? '' : 's'} with ${u.name}, alongside an indicative endowment figure of ${fmtEndowment(u.endowment_usd_b)}.`,
      },
    },
  ];

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'School Index', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: region?.name ?? u.region_name, item: `${SITE_URL}/regions/${u.region_id}/` },
    { '@type': 'ListItem', position: 3, name: u.country_name, item: `${SITE_URL}/countries/${u.country_id}/` },
    { '@type': 'ListItem', position: 4, name: u.name, item: `${SITE_URL}/universities/${u.id}/` },
  ];

  routes.push({
    path: `/universities/${u.id}/`,
    title: `${u.name} — Rankings, Tuition, Acceptance Rate & Campus Map | School Index`,
    description: `${u.name} (${u.city}, ${u.country_name}): est. ${u.founded_year}, Overall ${u.overall_score}/100, Tuition ${fmtTuition(u.tuition_intl_usd)}, Acceptance ${u.acceptance_rate_pct.toFixed(1)}%. ${u.summary}`.slice(0, 160),
    extra: {
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollegeOrUniversity',
            name: u.name,
            description: u.summary,
            url: `${SITE_URL}/universities/${u.id}/`,
            foundingDate: String(u.founded_year),
            address: {
              '@type': 'PostalAddress',
              addressLocality: u.city,
              addressCountry: u.country_iso2,
            },
            geo: {
              '@type': 'GeoCoordinates',
              latitude: u.lat,
              longitude: u.lon,
            },
            sameAs: u.wikipedia_slug ? [`https://en.wikipedia.org/wiki/${u.wikipedia_slug}`] : undefined,
          },
          {
            '@type': 'FAQPage',
            mainEntity: faqEntities,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems,
          },
        ],
      },
    },
  });
}

for (const r of routes) {
  writeRoute(r.path, r.title, r.description, r.extra);
}

fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`, 'utf8');
const sitemapUrls = routes
  .map((r) => `  <url><loc>${escapeHtml(`${SITE_URL}${r.path}`)}</loc></url>`)
  .join('\n');
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
  'utf8'
);

fs.rmSync(SSR_OUT, { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + sitemap.xml + robots.txt + 404.html.`);
