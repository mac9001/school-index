import rawData from './universities.json';
import type {
  Country,
  CrosslinkSite,
  Era,
  ListDef,
  OverallTier,
  Region,
  UniversitiesDataset,
  University,
  UniversityType,
} from '../types';

export const dataset = rawData as UniversitiesDataset;

export const regionsMap = new Map<string, Region>(dataset.regions.map((r) => [r.id, r]));
export const typesMap = new Map<string, UniversityType>(dataset.types.map((t) => [t.id, t]));
export const erasMap = new Map<string, Era>(dataset.eras.map((e) => [e.id, e]));
export const countriesMap = new Map<string, Country>(dataset.countries.map((c) => [c.id, c]));
export const universitiesMap = new Map<string, University>(dataset.universities.map((u) => [u.id, u]));

export const LEADER_SITE_URL = (
  import.meta.env.VITE_LEADER_SITE_URL ?? 'https://leaderindex.mainindex.fun'
).replace(/\/$/, '');

export const LANDMARK_SITE_URL = (
  import.meta.env.VITE_LANDMARK_SITE_URL ?? 'https://landmarkindex.mainindex.fun'
).replace(/\/$/, '');

export function getCrosslinkUrl(site: CrosslinkSite, slug: string): string {
  if (site === 'leader') return `${LEADER_SITE_URL}/leaders/${slug}/`;
  return `${LANDMARK_SITE_URL}/landmarks/${slug}/`;
}

export function getCrosslinkSiteLabel(site: CrosslinkSite): string {
  return site === 'leader' ? 'Leader Index' : 'Landmark Index';
}

export function getOverallTier(score: number): OverallTier {
  if (score >= 90) return 'Global Apex';
  if (score >= 82) return 'World Leader';
  if (score >= 74) return 'Distinguished';
  return 'Global Contender';
}

export function getTierSummary(tier: OverallTier): string {
  if (tier === 'Global Apex') {
    return 'Top-decile global research institution balancing elite scientific output, selective teaching intensity, deep historical legacy, and strong value or endowment depth.';
  }
  if (tier === 'World Leader') {
    return 'Internationally prominent university driving high-impact doctoral research, global alumni mobility, and flagship leadership across key academic disciplines.';
  }
  if (tier === 'Distinguished') {
    return 'Respected national or regional leader combining notable heritage, strong disciplinary centers, and broad access for international scholars.';
  }
  return 'Specialized or emerging global institution carving out distinctive strengths in targeted fields and regional development.';
}

/** Weighted prestige score excluding affordability, used in Cost vs. Prestige analysis. */
export function getPrestigeScore(u: University): number {
  return Math.round(u.research_score * 0.45 + u.teaching_score * 0.30 + u.legacy_score * 0.25);
}

export function computeWeightedScore(
  u: University,
  weights: { research: number; teaching: number; legacy: number; affordability: number }
): number {
  const total = weights.research + weights.teaching + weights.legacy + weights.affordability;
  if (total <= 0) return u.overall_score;
  return (
    (u.research_score * weights.research +
      u.teaching_score * weights.teaching +
      u.legacy_score * weights.legacy +
      u.affordability_score * weights.affordability) /
    total
  );
}

export function formatTuition(usd: number): string {
  if (usd === 0) return 'Free ($0/yr)';
  return `$${usd.toLocaleString('en-US')}/yr`;
}

export function formatTuitionShort(usd: number): string {
  if (usd === 0) return '$0';
  if (usd >= 1000) return `$${Math.round(usd / 1000)}k`;
  return `$${usd}`;
}

export function formatEndowment(usdBillions: number): string {
  if (usdBillions >= 1) return `$${usdBillions.toFixed(1)}B`;
  return `$${Math.round(usdBillions * 1000)}M`;
}

export function formatAcceptance(pct: number): string {
  return `${pct.toFixed(1)}%`;
}

export function formatEnrollment(count: number): string {
  return count.toLocaleString('en-US');
}

export function formatYear(year: number): string {
  return `${year} CE`;
}

export function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${ns}, ${Math.abs(lon).toFixed(3)}° ${ew}`;
}

export function getUniversityStandings(uni: University) {
  const byRegion = dataset.universities
    .filter((u) => u.region_id === uni.region_id)
    .sort((a, b) => b.overall_score - a.overall_score || a.rank - b.rank);
  const byType = dataset.universities
    .filter((u) => u.type_id === uni.type_id)
    .sort((a, b) => b.overall_score - a.overall_score || a.rank - b.rank);
  const byCountry = dataset.universities
    .filter((u) => u.country_id === uni.country_id)
    .sort((a, b) => a.rank - b.rank);

  return {
    overallRank: uni.overall_rank,
    researchRank: uni.research_rank,
    ageRank: uni.age_rank,
    endowmentRank: uni.endowment_rank,
    nobelRank: uni.nobel_rank,
    regionRank: byRegion.findIndex((u) => u.id === uni.id) + 1,
    regionTotal: byRegion.length,
    typeRank: byType.findIndex((u) => u.id === uni.id) + 1,
    typeTotal: byType.length,
    countryCount: byCountry.length,
  };
}

export function getGlobalAverages() {
  const total = dataset.universities.length;
  return {
    overall: Math.round(dataset.universities.reduce((acc, u) => acc + u.overall_score, 0) / total),
    research: Math.round(dataset.universities.reduce((acc, u) => acc + u.research_score, 0) / total),
    teaching: Math.round(dataset.universities.reduce((acc, u) => acc + u.teaching_score, 0) / total),
    legacy: Math.round(dataset.universities.reduce((acc, u) => acc + u.legacy_score, 0) / total),
    affordability: Math.round(dataset.universities.reduce((acc, u) => acc + u.affordability_score, 0) / total),
    tuition: Math.round(dataset.universities.reduce((acc, u) => acc + u.tuition_intl_usd, 0) / total),
    nobels: dataset.universities.reduce((acc, u) => acc + u.nobel_laureates, 0),
    students: dataset.universities.reduce((acc, u) => acc + u.students_total, 0),
  };
}

export const REGION_COLORS: Record<string, string> = {
  'north-america': '#60a5fa',
  europe: '#d4a84f',
  'east-asia': '#34d399',
  'south-southeast-asia': '#fb923c',
  oceania: '#38bdf8',
  'latin-america': '#a78bfa',
  'middle-east-africa': '#f472b6',
};

export const LIST_DEFS: ListDef[] = [
  {
    id: 'highest-research',
    title: 'Highest Research Output',
    shortTitle: 'Highest Research',
    eyebrow: 'Top 10 Scientific Powerhouses',
    description:
      'The ten universities earning the highest Research Output scores—combining peer-reviewed citation impact, laboratory funding, patent creation, and global doctoral intensity.',
    metricLabel: 'Research',
    getMetric: (u) => `${u.research_score}/100`,
    filterSort: (unis) =>
      [...unis].sort((a, b) => b.research_score - a.research_score || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'most-nobel-laureates',
    title: 'Most Nobel Laureates',
    shortTitle: 'Most Nobel Laureates',
    eyebrow: 'Top 10 Laureate Lineages',
    description:
      'Universities with the largest indicative counts of affiliated Nobel laureates across alumni, faculty, and long-term visiting researchers (reporting scopes vary by institution).',
    metricLabel: 'Laureates',
    getMetric: (u) => `${u.nobel_laureates} laureates`,
    filterSort: (unis) =>
      [...unis].sort((a, b) => b.nobel_laureates - a.nobel_laureates || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'oldest-universities',
    title: 'Oldest Surviving Universities',
    shortTitle: 'Oldest Universities',
    eyebrow: 'Top 10 Earliest Foundations',
    description:
      'The oldest continually operating higher-education foundations in the atlas—spanning ninth-century North African madrasa-universities, medieval Italian guilds, and early European seats.',
    metricLabel: 'Founded',
    getMetric: (u) => `${u.founded_year} CE`,
    filterSort: (unis) =>
      [...unis].sort((a, b) => a.founded_year - b.founded_year || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'lowest-acceptance',
    title: 'Lowest Acceptance Rates',
    shortTitle: 'Most Selective',
    eyebrow: 'Top 10 Selective Admissions',
    description:
      'The ten institutions with the lowest indicative undergraduate or flagship entry acceptance rates—spanning ultra-competitive Chinese, Indian, and US private admissions.',
    metricLabel: 'Acceptance',
    getMetric: (u) => formatAcceptance(u.acceptance_rate_pct),
    filterSort: (unis) =>
      [...unis].sort((a, b) => a.acceptance_rate_pct - b.acceptance_rate_pct || b.research_score - a.research_score).slice(0, 10),
  },
  {
    id: 'best-value-flagships',
    title: 'Best Value Low-Tuition Flagships',
    shortTitle: 'Best Value Flagships',
    eyebrow: 'Top 10 High-ROI Public & Fellowship Seats',
    description:
      'Public research flagships and fully funded institutes pairing typical annual international tuition under $8,000 USD with elite global prestige and research scores.',
    metricLabel: 'Tuition / Prestige',
    getMetric: (u) => `${formatTuitionShort(u.tuition_intl_usd)} · ${getPrestigeScore(u)}`,
    filterSort: (unis) =>
      unis
        .filter((u) => u.tuition_intl_usd <= 8000)
        .sort((a, b) => getPrestigeScore(b) - getPrestigeScore(a) || a.tuition_intl_usd - b.tuition_intl_usd)
        .slice(0, 10),
  },
  {
    id: 'largest-endowments',
    title: 'Largest Endowments',
    shortTitle: 'Largest Endowments',
    eyebrow: 'Top 10 Financial Foundations',
    description:
      'Universities backed by the largest indicative financial endowments (USD billions), including private trusts, collegiate holdings, and flagship public system funds.',
    metricLabel: 'Endowment',
    getMetric: (u) => formatEndowment(u.endowment_usd_b),
    filterSort: (unis) =>
      [...unis].sort((a, b) => b.endowment_usd_b - a.endowment_usd_b || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'top-stem-institutes',
    title: 'Top STEM & Technology Institutes',
    shortTitle: 'Top STEM Institutes',
    eyebrow: 'Top 10 Engineering & Deep Tech',
    description:
      'Leading specialized institutes of technology worldwide ranked by combined research output and overall index score across computing, physics, aerospace, and engineering.',
    metricLabel: 'Research / Overall',
    getMetric: (u) => `R${u.research_score} · ${u.overall_score}/100`,
    filterSort: (unis) =>
      unis
        .filter((u) => u.type_id === 'institute-technology')
        .sort((a, b) => b.research_score - a.research_score || b.overall_score - a.overall_score)
        .slice(0, 10),
  },
  {
    id: 'leading-asia-oceania',
    title: 'Leading Asian & Oceanic Universities',
    shortTitle: 'Asia & Oceania Leaders',
    eyebrow: 'Top 10 Indo-Pacific Institutions',
    description:
      'The top ten universities across East Asia, South & Southeast Asia, and Oceania ranked by prestige and research impact—spanning Tokyo, Singapore, Beijing, Seoul, and Melbourne.',
    metricLabel: 'Prestige / Overall',
    getMetric: (u) => `P${getPrestigeScore(u)} · ${u.overall_score}/100`,
    filterSort: (unis) =>
      unis
        .filter((u) => ['east-asia', 'south-southeast-asia', 'oceania'].includes(u.region_id))
        .sort((a, b) => getPrestigeScore(b) - getPrestigeScore(a) || b.overall_score - a.overall_score)
        .slice(0, 10),
  },
  {
    id: 'us-public-universities',
    title: 'Top 10 US Public Universities',
    shortTitle: 'Top 10 US Public',
    eyebrow: 'Top 10 US Public Flagships',
    description:
      'The ten highest-scoring public research universities in the United States ranked by overall index score (research, teaching, legacy, and affordability)—spanning the UC system, Michigan, UIUC, UNC, Wisconsin, Texas, Washington, Georgia Tech, Virginia, and Florida.',
    metricLabel: 'Overall / Research',
    getMetric: (u) => `${u.overall_score}/100 · R${u.research_score}`,
    filterSort: (unis) =>
      unis
        .filter((u) => u.country_id === 'us' && u.is_public)
        .sort((a, b) => b.overall_score - a.overall_score || b.research_score - a.research_score || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'us-private-universities',
    title: 'Top 10 US Private Universities',
    shortTitle: 'Top 10 US Private',
    eyebrow: 'Top 10 US Private Institutions',
    description:
      'The ten highest-scoring private research universities and institutes in the United States ranked by overall index score—spanning Harvard, MIT, Princeton, Stanford, Caltech, Yale, Chicago, Columbia, Johns Hopkins, and Penn.',
    metricLabel: 'Overall / Research',
    getMetric: (u) => `${u.overall_score}/100 · R${u.research_score}`,
    filterSort: (unis) =>
      unis
        .filter((u) => u.country_id === 'us' && !u.is_public)
        .sort((a, b) => b.overall_score - a.overall_score || b.research_score - a.research_score || a.rank - b.rank)
        .slice(0, 10),
  },
];

export const listsMap = new Map<string, ListDef>(LIST_DEFS.map((l) => [l.id, l]));
