export type CrosslinkSite = 'leader' | 'landmark';
export type OverallTier = 'Global Apex' | 'World Leader' | 'Distinguished' | 'Global Contender';

export interface Region {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface UniversityType {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Era {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Country {
  id: string;
  name: string;
  iso2: string;
  region_id: string;
}

export interface UniversityCrosslink {
  target_site: CrosslinkSite;
  target_slug: string;
  target_name: string;
  relation_note: string;
}

export interface University {
  rank: number;
  id: string;
  name: string;
  country_id: string;
  country_name: string;
  country_iso2: string;
  region_id: string;
  region_name: string;
  city: string;
  type_id: string;
  era_id: string;
  founded_year: number;
  endowment_usd_b: number;
  tuition_intl_usd: number;
  acceptance_rate_pct: number;
  students_total: number;
  nobel_laureates: number;
  research_score: number;
  teaching_score: number;
  legacy_score: number;
  affordability_score: number;
  overall_score: number;
  overall_tier: OverallTier;
  is_public: boolean;
  flagship_fields: string;
  lat: number;
  lon: number;
  summary: string;
  academic_note: string;
  campus_note: string;
  wikipedia_slug: string;
  overall_rank: number;
  research_rank: number;
  age_rank: number;
  endowment_rank: number;
  nobel_rank: number;
  crosslinks: UniversityCrosslink[];
}

export interface UniversitiesDataset {
  generatedAt: string;
  counts: {
    universities: number;
    regions: number;
    types: number;
    eras: number;
    countries: number;
    publicCount: number;
    privateCount: number;
    crosslinks: number;
  };
  regions: Region[];
  types: UniversityType[];
  eras: Era[];
  countries: Country[];
  universities: University[];
}

export interface ListDef {
  id: string;
  title: string;
  shortTitle: string;
  eyebrow: string;
  description: string;
  metricLabel: string;
  getMetric: (u: University) => string;
  filterSort: (universities: University[]) => University[];
}
