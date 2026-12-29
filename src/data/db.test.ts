import { describe, expect, it } from 'vitest';
import { getBannerMedia, getUniversityMedia, isMediaEnabled } from '../lib/media';
import {
  computeWeightedScore,
  countriesMap,
  dataset,
  erasMap,
  formatAcceptance,
  formatCoords,
  formatEndowment,
  formatTuition,
  getOverallTier,
  getPrestigeScore,
  LIST_DEFS,
  regionsMap,
  typesMap,
  universitiesMap,
} from './db';

const REQUIRED_FLAGSHIPS = [
  'harvard-university',
  'stanford-university',
  'massachusetts-institute-of-technology',
  'university-of-oxford',
  'university-of-cambridge',
  'california-institute-of-technology',
  'princeton-university',
  'yale-university',
  'columbia-university',
  'university-of-chicago',
  'university-of-pennsylvania',
  'cornell-university',
  'university-of-california-berkeley',
  'university-of-california-los-angeles',
  'university-of-michigan',
  'eth-zurich',
  'epfl',
  'imperial-college-london',
  'university-college-london',
  'university-of-edinburgh',
  'university-of-toronto',
  'mcgill-university',
  'university-of-british-columbia',
  'university-of-tokyo',
  'kyoto-university',
  'national-university-of-singapore',
  'nanyang-technological-university',
  'tsinghua-university',
  'peking-university',
  'university-of-hong-kong',
  'seoul-national-university',
  'kaist',
  'university-of-melbourne',
  'university-of-sydney',
  'australian-national-university',
  'sorbonne-university',
  'psl-university',
  'ecole-polytechnique',
  'technical-university-of-munich',
  'lmu-munich',
  'heidelberg-university',
  'delft-university-of-technology',
  'university-of-amsterdam',
  'ku-leuven',
  'karolinska-institutet',
  'university-of-copenhagen',
  'university-of-bologna',
  'university-of-padua',
  'university-of-salamanca',
  'university-of-sao-paulo',
  'unam',
  'university-of-cape-town',
  'cairo-university',
  'hebrew-university-of-jerusalem',
  'technion',
  'iit-bombay',
  'iit-delhi',
];

describe('School Index normalized dataset', () => {
  it('contains exactly 105 unique universities ranked 1..105', () => {
    expect(dataset.universities).toHaveLength(105);
    expect(dataset.counts.universities).toBe(105);
    const ids = new Set(dataset.universities.map((u) => u.id));
    expect(ids.size).toBe(105);
    const ranks = dataset.universities.map((u) => u.rank).sort((a, b) => a - b);
    expect(ranks).toEqual(Array.from({ length: 105 }, (_, i) => i + 1));
  });

  it('includes all required flagship global universities', () => {
    for (const id of REQUIRED_FLAGSHIPS) {
      expect(universitiesMap.has(id), `Missing required university: ${id}`).toBe(true);
    }
  });

  it('covers 7 regions, 5 types, 5 eras, and 39 countries with zero unused lookups', () => {
    expect(dataset.regions).toHaveLength(7);
    expect(dataset.types).toHaveLength(5);
    expect(dataset.eras).toHaveLength(5);
    expect(dataset.countries).toHaveLength(39);

    const usedCountries = new Set(dataset.universities.map((u) => u.country_id));
    expect(usedCountries.size).toBe(dataset.countries.length);
  });

  it('enforces valid foreign keys, numeric bounds, coordinates, and exact overall_score math', () => {
    for (const u of dataset.universities) {
      expect(countriesMap.has(u.country_id), `${u.id} invalid country_id`).toBe(true);
      expect(regionsMap.has(u.region_id), `${u.id} invalid region_id`).toBe(true);
      expect(typesMap.has(u.type_id), `${u.id} invalid type_id`).toBe(true);
      expect(erasMap.has(u.era_id), `${u.id} invalid era_id`).toBe(true);

      expect(u.founded_year).toBeGreaterThanOrEqual(800);
      expect(u.founded_year).toBeLessThanOrEqual(2026);
      expect(u.endowment_usd_b).toBeGreaterThanOrEqual(0);
      expect(u.tuition_intl_usd).toBeGreaterThanOrEqual(0);
      expect(u.acceptance_rate_pct).toBeGreaterThan(0);
      expect(u.acceptance_rate_pct).toBeLessThanOrEqual(100);
      expect(u.students_total).toBeGreaterThan(0);
      expect(u.nobel_laureates).toBeGreaterThanOrEqual(0);
      expect(u.lat).toBeGreaterThanOrEqual(-90);
      expect(u.lat).toBeLessThanOrEqual(90);
      expect(u.lon).toBeGreaterThanOrEqual(-180);
      expect(u.lon).toBeLessThanOrEqual(180);

      for (const score of [u.research_score, u.teaching_score, u.legacy_score, u.affordability_score]) {
        expect(score).toBeGreaterThanOrEqual(1);
        expect(score).toBeLessThanOrEqual(100);
        expect(Number.isInteger(score)).toBe(true);
      }

      const expectedOverall = Math.round(
        computeWeightedScore(u, { research: 35, teaching: 25, legacy: 25, affordability: 15 })
      );
      expect(u.overall_score).toBe(expectedOverall);
      expect(u.overall_tier).toBe(getOverallTier(expectedOverall));
      expect(getPrestigeScore(u)).toBeGreaterThanOrEqual(1);
      expect(u.wikipedia_slug.length).toBeGreaterThan(0);
    }
  });

  it('produces 10 Top 10 lists with 10 unique entries each (incl. US Public & Private)', () => {
    expect(LIST_DEFS).toHaveLength(10);
    for (const def of LIST_DEFS) {
      const items = def.filterSort(dataset.universities);
      expect(items, `List ${def.id} length`).toHaveLength(10);
      const unique = new Set(items.map((x) => x.id));
      expect(unique.size, `List ${def.id} uniqueness`).toBe(10);
    }
    const usPub = LIST_DEFS.find((l) => l.id === 'us-public-universities')!.filterSort(dataset.universities);
    expect(usPub.every((u) => u.country_id === 'us' && u.is_public)).toBe(true);
    const usPriv = LIST_DEFS.find((l) => l.id === 'us-private-universities')!.filterSort(dataset.universities);
    expect(usPriv.every((u) => u.country_id === 'us' && !u.is_public)).toBe(true);
  });

  it('preserves full UC Wikipedia slugs with commas', () => {
    expect(universitiesMap.get('university-of-california-berkeley')?.wikipedia_slug).toBe(
      'University_of_California,_Berkeley'
    );
    expect(universitiesMap.get('university-of-california-los-angeles')?.wikipedia_slug).toBe(
      'University_of_California,_Los_Angeles'
    );
    expect(universitiesMap.get('university-of-california-san-diego')?.wikipedia_slug).toBe(
      'University_of_California,_San_Diego'
    );
  });

  it('validates crosslink targets and R2 media graceful null fallback', () => {
    expect(dataset.counts.crosslinks).toBeGreaterThan(30);
    for (const u of dataset.universities) {
      for (const link of u.crosslinks) {
        expect(['leader', 'landmark']).toContain(link.target_site);
        expect(link.target_slug.length).toBeGreaterThan(0);
        expect(link.target_name.length).toBeGreaterThan(0);
      }
    }

    expect(isMediaEnabled()).toBe(false);
    expect(getUniversityMedia('harvard-university')).toBeNull();
    expect(getBannerMedia('home')).toBeNull();
  });

  it('formats tuition, endowment, acceptance, and coordinates cleanly', () => {
    expect(formatTuition(0)).toBe('Free ($0/yr)');
    expect(formatTuition(59076)).toBe('$59,076/yr');
    expect(formatEndowment(53.2)).toBe('$53.2B');
    expect(formatEndowment(0.4)).toBe('$400M');
    expect(formatAcceptance(3.6)).toBe('3.6%');
    expect(formatCoords(42.377, -71.1167)).toBe('42.377° N, 71.117° W');
    expect(formatCoords(-33.9577, 18.4612)).toBe('33.958° S, 18.461° E');
  });
});
