import type { ListDef, University } from '../types';
import {
  countriesMap,
  dataset,
  erasMap,
  formatAcceptance,
  formatEndowment,
  formatEnrollment,
  formatTuition,
  getGlobalAverages,
  getPrestigeScore,
  getTierSummary,
  regionsMap,
  typesMap,
} from './db';

export const REGION_GUIDES: Record<string, { overview: string; funding: string; trajectory: string }> = {
  'north-america': {
    overview:
      'North American higher education is defined by an unparalleled mix of richly endowed private research universities, massive land-grant public flagship systems, and globally influential institutes of technology across the United States and Canada.',
    funding:
      'Tuition for international undergraduates runs substantially higher at US private institutions and major public flagships than in continental Europe or East Asia, though multi-billion-dollar endowments fund extensive doctoral fellowships and selective need-based aid.',
    trajectory:
      'Tight coupling between university laboratories, federal research agencies, teaching hospitals, and venture-capital ecosystems continues to drive North America’s outsized share of Nobel laureates, biotech patents, and foundational software breakthroughs.',
  },
  europe: {
    overview:
      'Europe preserves the oldest unbroken university tradition in the Western world alongside modern federal polytechnics, collegiate federations, and specialized medical academies spanning seventeen nations.',
    funding:
      'Outside the United Kingdom—where international tuition mirrors North American ranges—most continental European public universities remain heavily tax-subsidized, charging modest annual fees even to international students in Switzerland, Germany, France, Italy, and the Nordic region.',
    trajectory:
      'Cross-border initiatives including the Bologna degree framework and Horizon Europe grants enable historic medieval seats like Bologna, Heidelberg, and Uppsala to collaborate seamlessly with rising deep-tech hubs like ETH Zurich, EPFL, TU Munich, and TU Delft.',
  },
  'east-asia': {
    overview:
      'East Asia unites storied imperial foundations in Japan and China with high-velocity national research flagships across South Korea, Hong Kong, and Taiwan.',
    funding:
      'Strong national investment in STEM infrastructure keeps typical international tuition remarkably accessible—often under $6,500 USD per year across Japan, mainland China, South Korea, and Taiwan—while expanding English-taught graduate cohorts.',
    trajectory:
      'Over the past two decades, institutions such as Tsinghua, Peking, Tokyo, Kyoto, SNU, KAIST, and HKU have sharply elevated citation impact in semiconductors, robotics, AI, materials science, and stem-cell biology.',
  },
  'south-southeast-asia': {
    overview:
      'South and Southeast Asia anchor two sharply contrasting models of excellence: globally recruited maritime hubs in Singapore and Kuala Lumpur alongside hyper-selective Indian research and engineering institutes.',
    funding:
      'Singapore’s NUS and NTU deploy competitive tuition grants and state-backed endowments to recruit international faculty, while India’s IISc and IITs deliver elite STEM preparation at exceptionally low public fees.',
    trajectory:
      'Alumni of the region increasingly shape global technology leadership while expanding domestic capability in clean energy, tropical medicine, quantum computing, and semiconductor design.',
  },
  oceania: {
    overview:
      'Oceania’s leading research universities combine nineteenth-century sandstone civic traditions with intensely internationalized Pacific-rim graduate programs in Australia and New Zealand.',
    funding:
      'International tuition forms a major revenue pillar supporting expansive biomedical precincts, astronomical observatories, and public-policy centers across Melbourne, Sydney, Canberra, and Auckland.',
    trajectory:
      'Close collaboration with Indo-Pacific scientific consortia, national hospitals, and climate research agencies sustains high global rankings in medicine, earth sciences, photovoltaics, and Asia-Pacific studies.',
  },
  'latin-america': {
    overview:
      'Latin American higher education showcases an extraordinary public-access ethos led by sprawling tuition-free national flagships alongside select private universities driving economics and engineering research.',
    funding:
      'Flagships including USP, Unicamp, UNAM, and UBA charge zero standard tuition even to large cohorts of domestic and regional scholars, relying on direct public appropriations rather than large private endowments.',
    trajectory:
      'Strong output in infectious-disease medicine, agriculture, astronomy, architecture, and social sciences persists despite cyclical public-budget pressures compared with North America or East Asia.',
  },
  'middle-east-africa': {
    overview:
      'The Middle East and Africa bridge the deepest historical roots of continuous higher education—al-Qarawiyyin (859 CE) and Al-Azhar (970 CE)—with elite Israeli science institutes, Red Sea graduate campuses, and Southern African medical leaders.',
    funding:
      'Funding spans zero-tuition endowed fellowships at Weizmann and KAUST, modest public fees across Egypt, Morocco, and South Africa, and vibrant venture-backed tech transfer ecosystems in Haifa and Jerusalem.',
    trajectory:
      'High-impact work in desalination, infectious disease, paleoanthropology, crystallography, and cryptography underscores how focused talent strategies yield global scientific reach across diverse regional economies.',
  },
};

export const TYPE_GUIDES: Record<string, { overview: string; strengths: string; tradeoffs: string }> = {
  'public-research': {
    overview:
      'Public research universities operate under state or national charters to pair wide societal access with comprehensive doctoral scholarship spanning medicine, law, engineering, natural sciences, and humanities.',
    strengths:
      'Scale brings unmatched breadth of faculties, teaching hospitals, massive libraries, and—outside select US/UK/Australian fee structures—dramatically lower international tuition than private peers.',
    tradeoffs:
      'Large enrollments can mean bigger introductory lectures, heavier administrative layers, and vulnerability to public-sector budget shifts during economic downturns.',
  },
  'private-research': {
    overview:
      'Independent non-profit private research universities sustain selective cohorts through long-term endowments, alumni philanthropy, competitive federal grants, and flexible self-governance.',
    strengths:
      'High per-student endowment income enables smaller seminar ratios, generous need-based undergraduate financial aid, rapid campus investment, and deeply integrated residential communities.',
    tradeoffs:
      'Sticker-price international tuition frequently tops $60,000 USD per year prior to aid, and single-digit admissions rates restrict direct entry to a narrow fraction of applicants.',
  },
  'institute-technology': {
    overview:
      'Institutes of technology concentrate intellectual capital inside engineering, computing, physics, applied mathematics, architecture, and industrial innovation.',
    strengths:
      'Hands-on laboratory culture, patent density, deep-tech spinout velocity, and close industry partnerships give graduates direct pathways into global R&D, semiconductors, aerospace, and AI.',
    tradeoffs:
      'Narrower coverage of classics, law, or fine arts—outside notable exceptions like MIT economics or CMU drama—makes campus intellectual life heavily STEM-tilted.',
  },
  'collegiate-federation': {
    overview:
      'Collegiate federations split university life between central degree-granting departments and semi-autonomous residential colleges offering intimate tutoring, dining, libraries, and governance.',
    strengths:
      'Students gain both the vast research horsepower of a flagship institution and the close cross-disciplinary community of a small college—typified by Oxford, Cambridge, Toronto, PSL, and CUHK.',
    tradeoffs:
      'Decentralized college wealth and admissions rules create complex navigation for applicants and variable scholarship resources across colleges within the same university.',
  },
  'specialized-medical': {
    overview:
      'Specialized and medical institutions focus intensively on a tight domain—such as biomedicine, fundamental natural sciences, or economics and the social sciences.',
    strengths:
      'Concentration yields extraordinary citation quality per researcher, unmatched hospital or policy proximity, and tightly networked alumni circles within their core fields.',
    tradeoffs:
      'Because overall enrollment is small and offerings remain sharply focused, multidisciplinary pivoting outside core strengths requires cross-registration or partner networks.',
  },
};

export const ERA_GUIDES: Record<string, string> = {
  'medieval-ancient':
    'Foundations established before 1500 CE invented the enduring grammar of higher education—faculties, charters, academic robes, doctoral disputations, and self-governing scholarly guilds. From Fez and Cairo to Bologna, Oxford, Cambridge, Paris, Heidelberg, and Krakow, these institutions command extraordinary global legacy alongside thriving modern laboratories.',
  'early-modern':
    'Early modern charters (1500–1799 CE) unfolded during the Scientific Revolution, Enlightenment, and Atlantic expansion. Institutions such as UNAM, Edinburgh, Harvard, Yale, Princeton, Columbia, Penn, and École Polytechnique fused classical philology with experimental physics, civic law, and engineering academies.',
  'nineteenth-century':
    'The nineteenth century invented the modern research university. Humboldt’s Berlin blueprint united teaching with laboratory discovery, while industrializing nations launched land-grant public flagships (Berkeley, Michigan), federal polytechnics (ETH Zurich, TUM, Delft), imperial seats (Tokyo, Kyoto), and vibrant civic sandstone universities across the UK, Canada, and Australia.',
  'early-twentieth':
    'Between 1900 and 1949, emerging global centers expanded tertiary access across metropolises and newly modernizing regions. Flagships including Imperial College, Tsinghua, HKU, NUS, UCLA, Technion, Weizmann, USP, and Seoul National University laid the scientific backbone for post-war economic transformations.',
  'post-1950':
    'Post-1950 institutions proved that elite global standing no longer requires centuries of age. Focused investment in STEM talent, international recruitment, and entrepreneurial tech transfer propelled EPFL, KAIST, NTU Singapore, IIT Bombay, IIT Delhi, UCSD, Waterloo, Unicamp, PSL, and KAUST rapidly into the international top tier.',
};

export function buildGroupStats(items: University[]) {
  const count = items.length;
  const publicCount = items.filter((u) => u.is_public).length;
  const avgOverall = Math.round(items.reduce((acc, u) => acc + u.overall_score, 0) / Math.max(1, count));
  const avgResearch = Math.round(items.reduce((acc, u) => acc + u.research_score, 0) / Math.max(1, count));
  const avgTeaching = Math.round(items.reduce((acc, u) => acc + u.teaching_score, 0) / Math.max(1, count));
  const avgLegacy = Math.round(items.reduce((acc, u) => acc + u.legacy_score, 0) / Math.max(1, count));
  const avgAffordability = Math.round(items.reduce((acc, u) => acc + u.affordability_score, 0) / Math.max(1, count));
  const avgTuition = Math.round(items.reduce((acc, u) => acc + u.tuition_intl_usd, 0) / Math.max(1, count));
  const totalNobels = items.reduce((acc, u) => acc + u.nobel_laureates, 0);
  const totalStudents = items.reduce((acc, u) => acc + u.students_total, 0);
  const strongest = [...items].sort((a, b) => b.overall_score - a.overall_score || a.rank - b.rank)[0] ?? null;
  const topResearch = [...items].sort((a, b) => b.research_score - a.research_score || a.rank - b.rank)[0] ?? null;
  const oldest = [...items].sort((a, b) => a.founded_year - b.founded_year)[0] ?? null;
  const mostAffordable = [...items].sort((a, b) => a.tuition_intl_usd - b.tuition_intl_usd || b.research_score - a.research_score)[0] ?? null;
  return {
    count,
    publicCount,
    privateCount: count - publicCount,
    avgOverall,
    avgResearch,
    avgTeaching,
    avgLegacy,
    avgAffordability,
    avgTuition,
    totalNobels,
    totalStudents,
    strongest,
    topResearch,
    oldest,
    mostAffordable,
  };
}

export function buildUniversityFaqs(uni: University): Array<{ q: string; a: string }> {
  const region = regionsMap.get(uni.region_id);
  const type = typesMap.get(uni.type_id);
  const era = erasMap.get(uni.era_id);

  return [
    {
      q: `Where is ${uni.name} located and when was it founded?`,
      a: `${uni.name} is located in ${uni.city}, ${uni.country_name} (${region?.name ?? uni.region_name}), at ${uni.lat.toFixed(3)}°, ${uni.lon.toFixed(3)}°. It was founded in ${uni.founded_year} CE during the ${era?.name ?? uni.era_id} era and operates as a ${uni.is_public ? 'public' : 'private'} ${type?.name ?? uni.type_id}.`,
    },
    {
      q: `How does ${uni.name} score across the four School Index pillars?`,
      a: `${uni.name} posts an overall weighted index score of ${uni.overall_score}/100 (${uni.overall_tier} tier, ranking #${uni.overall_rank} overall out of ${dataset.counts.universities}). Its pillar breakdown is ${uni.research_score}/100 Research Output, ${uni.teaching_score}/100 Teaching & Selectivity, ${uni.legacy_score}/100 Nobel & Legacy, and ${uni.affordability_score}/100 Affordability.`,
    },
    {
      q: `What is the typical annual international tuition at ${uni.name}?`,
      a: `Indicative annual international tuition is approximately ${formatTuition(uni.tuition_intl_usd)}. Actual net cost varies considerably by program, residency treaties, scholarships, and need-based or fellowship funding; consult the university’s official admissions office for current rates.`,
    },
    {
      q: `How selective is ${uni.name} and how large is its student body?`,
      a: `The indicative acceptance rate is approximately ${formatAcceptance(uni.acceptance_rate_pct)}, with total enrollment near ${formatEnrollment(uni.students_total)} students across undergraduate, graduate, and doctoral tracks.`,
    },
    {
      q: `What fields and research strengths define ${uni.name}?`,
      a: `Flagship academic strengths include ${uni.flagship_fields}. ${uni.academic_note}`,
    },
    {
      q: `How many Nobel laureates and what endowment are associated with ${uni.name}?`,
      a: `Publicly compiled affiliation estimates associate roughly ${uni.nobel_laureates} Nobel laureate${uni.nobel_laureates === 1 ? '' : 's'} with ${uni.name} (ranking #${uni.nobel_rank} in this index), alongside an indicative endowment figure of ${formatEndowment(uni.endowment_usd_b)} (note that public universities outside North America often rely on direct state appropriations rather than US-style endowment trusts).`,
    },
  ];
}

export function buildUniversityEditorial(uni: University) {
  const globalAvg = getGlobalAverages();
  const region = regionsMap.get(uni.region_id);
  const type = typesMap.get(uni.type_id);
  const era = erasMap.get(uni.era_id);
  const prestige = getPrestigeScore(uni);

  const pillars = [
    { label: 'Research Output', value: uni.research_score },
    { label: 'Teaching & Selectivity', value: uni.teaching_score },
    { label: 'Nobel & Legacy', value: uni.legacy_score },
    { label: 'Affordability', value: uni.affordability_score },
  ].sort((a, b) => b.value - a.value);

  const topPillar = pillars[0];
  const lowPillar = pillars[pillars.length - 1];
  const delta = uni.overall_score - globalAvg.overall;
  const compareText =
    delta > 2
      ? `${delta} points above the global atlas average of ${globalAvg.overall}/100`
      : delta < -2
        ? `${Math.abs(delta)} points below the global atlas average of ${globalAvg.overall}/100`
        : `closely aligned with the global atlas average of ${globalAvg.overall}/100`;

  const comparativeAnalysis = `${uni.name} earns an overall weighted score of ${uni.overall_score}/100 (${uni.overall_tier} tier), standing ${compareText}, with a pure Cost-excluded Prestige Score of ${prestige}/100. ${getTierSummary(uni.overall_tier)} Its leading pillar is ${topPillar.label} (${topPillar.value}/100), whereas ${lowPillar.label} (${lowPillar.value}/100) marks its sharpest relative tradeoff compared with global peers. Across the ${dataset.counts.universities}-institution atlas, it ranks #${uni.overall_rank} overall, #${uni.research_rank} in Research Output, #${uni.nobel_rank} by Nobel laureate affiliations, #${uni.endowment_rank} in indicative endowment scale, and #${uni.age_rank} from oldest surviving foundation to newest.`;

  const methodologyCaveat = `All financial and admissions statistics—including typical annual international tuition (${formatTuition(uni.tuition_intl_usd)}), endowment estimates (${formatEndowment(uni.endowment_usd_b)}), acceptance rate (${formatAcceptance(uni.acceptance_rate_pct)}), and affiliated Nobel counts (${uni.nobel_laureates})—are indicative reference figures rounded from public reports. Degree costs, scholarship waivers, and affiliation counting rules differ sharply across higher-education systems.`;

  return {
    comparativeAnalysis,
    methodologyCaveat,
    typeGuide: TYPE_GUIDES[uni.type_id] ?? TYPE_GUIDES['public-research'],
    eraGuide: ERA_GUIDES[uni.era_id] ?? ERA_GUIDES['nineteenth-century'],
    regionGuide: REGION_GUIDES[uni.region_id] ?? REGION_GUIDES['north-america'],
    labels: {
      region: region?.name ?? uni.region_name,
      type: type?.name ?? uni.type_id,
      era: era?.name ?? uni.era_id,
    },
  };
}

export function buildGroupFaqs(
  kind: 'region' | 'type' | 'era' | 'country',
  name: string,
  items: University[]
): Array<{ q: string; a: string }> {
  const stats = buildGroupStats(items);
  const globalAvg = getGlobalAverages();
  const sampleNames = items.slice(0, 5).map((u) => u.name).join(', ');
  const delta = stats.avgOverall - globalAvg.overall;
  const deltaText =
    delta > 0 ? `${delta} points above` : delta < 0 ? `${Math.abs(delta)} points below` : 'equal to';

  const faqs: Array<{ q: string; a: string }> = [
    {
      q: `How many ${kind === 'country' ? `universities in ${name}` : `${name} universities`} are profiled in School Index?`,
      a: `This ${kind} profile includes ${stats.count} institution${stats.count === 1 ? '' : 's'} (${stats.publicCount} public, ${stats.privateCount} private), featuring ${sampleNames}${items.length > 5 ? ', plus additional peer institutions in the table above' : ''}.`,
    },
    {
      q: `What is the average overall score and tuition for ${name}?`,
      a: `This group averages ${stats.avgOverall}/100 overall—${deltaText} the global index mean of ${globalAvg.overall}/100—with typical indicative international tuition averaging ${formatTuition(stats.avgTuition)} per year (Research ${stats.avgResearch}/100, Teaching ${stats.avgTeaching}/100, Legacy ${stats.avgLegacy}/100, Affordability ${stats.avgAffordability}/100).`,
    },
  ];

  if (stats.strongest && stats.mostAffordable) {
    faqs.push({
      q: `Which institution leads overall and which is most affordable in ${name}?`,
      a: `${stats.strongest.name} achieves the top overall score at ${stats.strongest.overall_score}/100 (${stats.strongest.overall_tier}), while ${stats.mostAffordable.name} offers the lowest indicative annual international tuition at ${formatTuition(stats.mostAffordable.tuition_intl_usd)}.`,
    });
  }

  if (stats.oldest && stats.topResearch) {
    faqs.push({
      q: `Which university is oldest and which carries the highest research score?`,
      a: `${stats.oldest.name} traces the earliest foundation (${stats.oldest.founded_year} CE), while ${stats.topResearch.name} leads Research Output at ${stats.topResearch.research_score}/100. Together these institutions enroll roughly ${formatEnrollment(stats.totalStudents)} students and account for ${stats.totalNobels} affiliated Nobel laureates.`,
    });
  }

  return faqs;
}

export function buildGroupEditorial(
  kind: 'region' | 'type' | 'era' | 'country',
  id: string,
  name: string,
  items: University[]
): string[] {
  const stats = buildGroupStats(items);
  const globalAvg = getGlobalAverages();
  const paragraphs: string[] = [];

  if (kind === 'region') {
    const g = REGION_GUIDES[id];
    if (g) paragraphs.push(g.overview, g.funding, g.trajectory);
  } else if (kind === 'type') {
    const g = TYPE_GUIDES[id];
    if (g) paragraphs.push(g.overview, g.strengths, g.tradeoffs);
  } else if (kind === 'era') {
    if (ERA_GUIDES[id]) paragraphs.push(ERA_GUIDES[id]);
    paragraphs.push(
      `Across the ${stats.count} institutions founded in the ${name} period, collective enrollment reaches approximately ${formatEnrollment(stats.totalStudents)} students with ${stats.totalNobels} affiliated Nobel laureates and an average overall score of ${stats.avgOverall}/100 versus the global mean of ${globalAvg.overall}/100.`
    );
  } else if (kind === 'country') {
    const country = countriesMap.get(id);
    const region = country ? regionsMap.get(country.region_id) : undefined;
    if (country && REGION_GUIDES[country.region_id]) {
      paragraphs.push(REGION_GUIDES[country.region_id].overview);
      paragraphs.push(REGION_GUIDES[country.region_id].funding);
    }
    const detailSnippet = items
      .slice(0, 3)
      .map((u) => `${u.name} (${u.city}, founded ${u.founded_year}): ${u.summary} ${u.academic_note}`)
      .join(' ');
    paragraphs.push(
      `Within ${name}${region ? ` (${region.name})` : ''}, Global Universities Index profiles ${stats.count} landmark institution${stats.count === 1 ? '' : 's'} averaging ${stats.avgOverall}/100 overall and ${formatTuition(stats.avgTuition)} in indicative annual international tuition. ${detailSnippet}`
    );
  }

  if (stats.strongest && stats.topResearch && stats.mostAffordable) {
    paragraphs.push(
      `Comparative snapshot for ${name}: ${stats.publicCount} public and ${stats.privateCount} private institutions span an average Research Output score of ${stats.avgResearch}/100 and Affordability score of ${stats.avgAffordability}/100. ${stats.strongest.name} leads overall (${stats.strongest.overall_score}/100), ${stats.topResearch.name} heads research output (${stats.topResearch.research_score}/100), and ${stats.mostAffordable.name} offers the lowest listed international tuition (${formatTuition(stats.mostAffordable.tuition_intl_usd)}).`
    );
  }

  return paragraphs;
}

export function buildListEditorial(list: ListDef, items: University[]): {
  paragraphs: string[];
  faqs: Array<{ q: string; a: string }>;
} {
  const stats = buildGroupStats(items);
  const top = items[0];
  const second = items[1];
  const regionsRepresented = new Set(items.map((u) => u.region_name));
  const typesRepresented = new Set(items.map((u) => typesMap.get(u.type_id)?.name ?? u.type_id));

  const paragraphs = [
    `${list.description} Across this Top 10 ranking, the average overall index score stands at ${stats.avgOverall}/100 (Research ${stats.avgResearch}, Teaching ${stats.avgTeaching}, Legacy ${stats.avgLegacy}, Affordability ${stats.avgAffordability}), with typical indicative international tuition averaging ${formatTuition(stats.avgTuition)}.`,
    `${top ? `${top.name} (${top.country_name}) ranks #1 at ${list.getMetric(top)}, ` : ''}${second ? `followed directly by ${second.name} (${second.country_name}) at ${list.getMetric(second)}. ` : ''}Together, these ten institutions represent ${regionsRepresented.size} global region${regionsRepresented.size === 1 ? '' : 's'} (${Array.from(regionsRepresented).join(', ')}) and ${typesRepresented.size} institutional model${typesRepresented.size === 1 ? '' : 's'}, educating roughly ${formatEnrollment(stats.totalStudents)} students and linking ${stats.totalNobels} affiliated Nobel laureates.`,
    `Single-metric rankings are best interpreted alongside personal priorities and regional funding models. Use the interactive Custom Ranking Builder on the homepage to rebalance Research, Teaching, Legacy, and Affordability weights in real time, or compare any two institutions head to head on the Comparer page. Note that tuition, endowment, and laureate counts are indicative reference figures compiled from publicly reported sources.`,
  ];

  const faqs = [
    {
      q: `Which university ranks #1 on ${list.title}?`,
      a: top
        ? `${top.name} in ${top.city}, ${top.country_name} leads this ranking at ${list.getMetric(top)}, carrying an overall weighted score of ${top.overall_score}/100 (${top.overall_tier}).`
        : 'This collection currently has no matching entries.',
    },
    {
      q: `How is the ${list.title} ranking calculated?`,
      a: `${list.description} Ordering draws strictly from the normalized School Index SQLite dataset (${dataset.counts.universities} profiled universities across ${dataset.counts.countries} countries).`,
    },
    {
      q: `Which institutional models appear in this Top 10?`,
      a: `This selection spans ${Array.from(typesRepresented).join(', ')}, including ${stats.publicCount} public and ${stats.privateCount} private universities.`,
    },
  ];

  return { paragraphs, faqs };
}

export const HOME_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'How is the Global Universities Index overall score calculated?',
    a: 'The default Balanced overall score weights four 1–100 pillars: 35% Research Output, 25% Teaching & Selectivity, 25% Nobel & Legacy, and 15% Affordability. In the interactive Custom Ranking Builder above, you can adjust all four sliders freely or switch presets to see how public European and Asian flagships surge when Affordability rises.',
  },
  {
    q: 'Are tuition, endowment, and Nobel laureate figures exact official numbers?',
    a: 'No—these figures are indicative reference estimates rounded from publicly available institutional reports, typical annual international tuition rates (USD), and standard historical affiliation summaries. Counting rules for Nobel affiliations (alumni vs. faculty vs. short-term fellows) and public-system endowments vary significantly worldwide; verify exact costs and admissions requirements with each university.',
  },
  {
    q: 'What does the Cost vs. Prestige scatter plot show?',
    a: 'It plots typical annual international tuition (USD) on the horizontal axis against a cost-excluded Prestige Score (45% Research, 30% Teaching, 25% Legacy) on the vertical axis. Institutions in the upper-left quadrant deliver elite global prestige at zero or very low tuition, whereas upper-right dots illustrate richly endowed private and Anglo-American flagships.',
  },
  {
    q: 'How are universities categorized across regions, types, and eras?',
    a: 'School Index normalizes all 100 institutions into 7 world regions, 5 institutional types (Public Research, Private Research, Institute of Technology, Collegiate Federation, Specialized & Medical), 5 founding eras (Medieval & Ancient through Post-1950), and 39 countries/territories—zero unused taxonomy entries.',
  },
];
