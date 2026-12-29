// Builds db/universities.sqlite (foreign keys + CHECK constraints enforced) and src/data/universities.json from db/seed/*.csv.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        q = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      q = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    if (row.some((v) => v !== '')) rows.push(row);
  }
  const head = rows.shift() ?? [];
  return rows.map((r, i) => {
    if (r.length !== head.length) {
      throw new Error(`CSV row ${i + 2} has ${r.length} columns, expected ${head.length}: ${JSON.stringify(r)}`);
    }
    return Object.fromEntries(head.map((h, idx) => [h, r[idx] ?? '']));
  });
}

function getOverallTier(score) {
  if (score >= 90) return 'Global Apex';
  if (score >= 82) return 'World Leader';
  if (score >= 74) return 'Distinguished';
  return 'Global Contender';
}

const seed = (name) => parseCsv(readFileSync(`${root}db/seed/${name}.csv`, 'utf8'));
const dbPath = `${root}db/universities.sqlite`;
if (existsSync(dbPath)) rmSync(dbPath);

const db = new DatabaseSync(dbPath);
db.exec(`
PRAGMA foreign_keys = ON;
CREATE TABLE regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE types (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE eras (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE countries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  iso2 TEXT NOT NULL UNIQUE,
  region_id TEXT NOT NULL REFERENCES regions(id)
);
CREATE TABLE universities (
  rank INTEGER PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  country_id TEXT NOT NULL REFERENCES countries(id),
  city TEXT NOT NULL,
  type_id TEXT NOT NULL REFERENCES types(id),
  era_id TEXT NOT NULL REFERENCES eras(id),
  founded_year INTEGER NOT NULL CHECK (founded_year BETWEEN 500 AND 2026),
  endowment_usd_b REAL NOT NULL CHECK (endowment_usd_b >= 0),
  tuition_intl_usd INTEGER NOT NULL CHECK (tuition_intl_usd >= 0),
  acceptance_rate_pct REAL NOT NULL CHECK (acceptance_rate_pct > 0 AND acceptance_rate_pct <= 100),
  students_total INTEGER NOT NULL CHECK (students_total > 0),
  nobel_laureates INTEGER NOT NULL CHECK (nobel_laureates >= 0),
  research_score INTEGER NOT NULL CHECK (research_score BETWEEN 1 AND 100),
  teaching_score INTEGER NOT NULL CHECK (teaching_score BETWEEN 1 AND 100),
  legacy_score INTEGER NOT NULL CHECK (legacy_score BETWEEN 1 AND 100),
  affordability_score INTEGER NOT NULL CHECK (affordability_score BETWEEN 1 AND 100),
  overall_score INTEGER NOT NULL CHECK (overall_score BETWEEN 1 AND 100),
  is_public INTEGER NOT NULL CHECK (is_public IN (0, 1)),
  flagship_fields TEXT NOT NULL,
  lat REAL NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lon REAL NOT NULL CHECK (lon BETWEEN -180 AND 180),
  summary TEXT NOT NULL,
  academic_note TEXT NOT NULL,
  campus_note TEXT NOT NULL,
  wikipedia_slug TEXT NOT NULL
);
CREATE TABLE university_crosslinks (
  university_id TEXT NOT NULL REFERENCES universities(id),
  target_site TEXT NOT NULL CHECK (target_site IN ('leader', 'landmark')),
  target_slug TEXT NOT NULL,
  target_name TEXT NOT NULL,
  relation_note TEXT NOT NULL,
  PRIMARY KEY (university_id, target_site, target_slug)
);
`);

const tables = ['regions', 'types', 'eras', 'countries', 'universities', 'university_crosslinks'];
db.exec('BEGIN');
for (const table of tables) {
  const rows = seed(table);
  if (!rows.length) continue;
  const cols = Object.keys(rows[0]);
  const stmt = db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`);
  rows.forEach((row, i) => {
    try {
      stmt.run(...cols.map((c) => (row[c] === '' ? null : row[c])));
    } catch (err) {
      throw new Error(`db/seed/${table}.csv row ${i + 2}: ${err.message}\n${JSON.stringify(row)}`);
    }
  });
}
db.exec('COMMIT');

const all = (sql) => db.prepare(sql).all();
const regions = all('SELECT * FROM regions ORDER BY sort_order');
const types = all('SELECT * FROM types ORDER BY sort_order');
const eras = all('SELECT * FROM eras ORDER BY sort_order');
const countries = all('SELECT * FROM countries ORDER BY name');
const countryById = new Map(countries.map((c) => [c.id, c]));
const regionById = new Map(regions.map((r) => [r.id, r]));
const uniRows = all('SELECT * FROM universities ORDER BY rank');
const crossRows = all('SELECT * FROM university_crosslinks ORDER BY university_id, target_site, target_name');

const normalizedRows = uniRows.map((u) => {
  const computedOverall = Math.round(
    u.research_score * 0.35 +
      u.teaching_score * 0.25 +
      u.legacy_score * 0.25 +
      u.affordability_score * 0.15
  );
  if (u.overall_score !== computedOverall) {
    throw new Error(
      `overall_score mismatch for ${u.id}: CSV=${u.overall_score}, computed=${computedOverall}`
    );
  }
  return {
    ...u,
    is_public: Boolean(u.is_public),
    overall_score: computedOverall,
  };
});

const byOverall = [...normalizedRows].sort((a, b) => b.overall_score - a.overall_score || a.rank - b.rank);
const overallRank = new Map(byOverall.map((u, i) => [u.id, i + 1]));
const byResearch = [...normalizedRows].sort((a, b) => b.research_score - a.research_score || a.rank - b.rank);
const researchRank = new Map(byResearch.map((u, i) => [u.id, i + 1]));
const byAge = [...normalizedRows].sort((a, b) => a.founded_year - b.founded_year || a.rank - b.rank);
const ageRank = new Map(byAge.map((u, i) => [u.id, i + 1]));
const byEndowment = [...normalizedRows].sort((a, b) => b.endowment_usd_b - a.endowment_usd_b || a.rank - b.rank);
const endowmentRank = new Map(byEndowment.map((u, i) => [u.id, i + 1]));
const byNobel = [...normalizedRows].sort((a, b) => b.nobel_laureates - a.nobel_laureates || a.rank - b.rank);
const nobelRank = new Map(byNobel.map((u, i) => [u.id, i + 1]));

const universities = normalizedRows.map((u) => {
  const country = countryById.get(u.country_id);
  const regionId = country?.region_id ?? 'north-america';
  const region = regionById.get(regionId);
  const crosslinks = crossRows
    .filter((x) => x.university_id === u.id)
    .map((x) => ({
      target_site: x.target_site,
      target_slug: x.target_slug,
      target_name: x.target_name,
      relation_note: x.relation_note,
    }));
  return {
    ...u,
    country_name: country?.name ?? u.country_id,
    country_iso2: country?.iso2 ?? u.country_id.toUpperCase(),
    region_id: regionId,
    region_name: region?.name ?? regionId,
    overall_tier: getOverallTier(u.overall_score),
    overall_rank: overallRank.get(u.id),
    research_rank: researchRank.get(u.id),
    age_rank: ageRank.get(u.id),
    endowment_rank: endowmentRank.get(u.id),
    nobel_rank: nobelRank.get(u.id),
    crosslinks,
  };
});

// Verify every country has at least 1 university
const usedCountries = new Set(universities.map((u) => u.country_id));
const unused = countries.filter((c) => !usedCountries.has(c.id)).map((c) => c.id);
if (unused.length > 0) {
  throw new Error(`Unused countries in countries.csv: ${unused.join(', ')}`);
}

// Verify exact 105 entries
if (universities.length !== 105) {
  throw new Error(`Expected exactly 105 universities, got ${universities.length}`);
}

const dataset = {
  generatedAt: new Date().toISOString(),
  counts: {
    universities: universities.length,
    regions: regions.length,
    types: types.length,
    eras: eras.length,
    countries: countries.length,
    publicCount: universities.filter((u) => u.is_public).length,
    privateCount: universities.filter((u) => !u.is_public).length,
    crosslinks: crossRows.length,
  },
  regions,
  types,
  eras,
  countries,
  universities,
};

mkdirSync(`${root}src/data`, { recursive: true });
writeFileSync(`${root}src/data/universities.json`, JSON.stringify(dataset, null, 2), 'utf8');
db.close();
console.log(
  `Built db/universities.sqlite and src/data/universities.json: ${universities.length} universities across ${countries.length} countries and ${regions.length} regions, ${crossRows.length} crosslinks.`
);
