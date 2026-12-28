import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { UniversityCard } from '../components/UniversityCard';
import {
  dataset,
  erasMap,
  formatAcceptance,
  formatEndowment,
  formatTuitionShort,
  typesMap,
} from '../data/db';
import { HOME_FAQS } from '../data/prose';

type SortKey = 'overall' | 'research' | 'nobels' | 'endowment' | 'tuition-low' | 'oldest' | 'selective' | 'name';

export function UniversitiesPage() {
  const uid = useId();
  const [query, setQuery] = useState('');
  const [regionId, setRegionId] = useState('all');
  const [typeId, setTypeId] = useState('all');
  const [eraId, setEraId] = useState('all');
  const [sector, setSector] = useState<'all' | 'public' | 'private'>('all');
  const [sortBy, setSortBy] = useState<SortKey>('overall');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = dataset.universities.filter((u) => {
      if (regionId !== 'all' && u.region_id !== regionId) return false;
      if (typeId !== 'all' && u.type_id !== typeId) return false;
      if (eraId !== 'all' && u.era_id !== eraId) return false;
      if (sector === 'public' && !u.is_public) return false;
      if (sector === 'private' && u.is_public) return false;
      if (q) {
        const hay = `${u.name} ${u.country_name} ${u.city} ${u.flagship_fields} ${u.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'research') return b.research_score - a.research_score || a.overall_rank - b.overall_rank;
      if (sortBy === 'nobels') return b.nobel_laureates - a.nobel_laureates || a.overall_rank - b.overall_rank;
      if (sortBy === 'endowment') return b.endowment_usd_b - a.endowment_usd_b || a.overall_rank - b.overall_rank;
      if (sortBy === 'tuition-low') return a.tuition_intl_usd - b.tuition_intl_usd || b.overall_score - a.overall_score;
      if (sortBy === 'oldest') return a.founded_year - b.founded_year || a.overall_rank - b.overall_rank;
      if (sortBy === 'selective') return a.acceptance_rate_pct - b.acceptance_rate_pct || b.research_score - a.research_score;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return a.overall_rank - b.overall_rank;
    });
  }, [query, regionId, typeId, eraId, sector, sortBy]);

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Complete Directory &middot; {dataset.counts.universities} Institutions</p>
        <h1>All Global Universities</h1>
        <p className="hero-lead">
          Search and filter all 100 landmark universities across {dataset.counts.countries} countries by world region,
          institutional model, founding era, or public/private charter—then switch cleanly between crest cards and a
          sortable responsive comparison table.
        </p>
      </header>

      <section className="filter-panel" aria-label="Filter universities">
        <div className="search-toolbar">
          <label htmlFor={`${uid}-q`} className="visually-hidden">
            Search universities
          </label>
          <input
            id={`${uid}-q`}
            type="search"
            className="search-input"
            placeholder="Search university, city, country, or flagship field..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <label htmlFor={`${uid}-sort`} className="visually-hidden">
            Sort universities
          </label>
          <select
            id={`${uid}-sort`}
            className="select-input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="overall">Sort: Overall Index Score</option>
            <option value="research">Sort: Highest Research</option>
            <option value="nobels">Sort: Most Nobel Laureates</option>
            <option value="endowment">Sort: Largest Endowment</option>
            <option value="tuition-low">Sort: Lowest Intl Tuition</option>
            <option value="oldest">Sort: Oldest Foundation</option>
            <option value="selective">Sort: Most Selective</option>
            <option value="name">Sort: A–Z Name</option>
          </select>

          <div className="mode-switcher" role="group" aria-label="View mode">
            <button
              type="button"
              className={`tab-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              Cards
            </button>
            <button
              type="button"
              className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              Table
            </button>
          </div>
        </div>

        <div className="filter-row">
          <select
            aria-label="Filter by region"
            className="select-input"
            value={regionId}
            onChange={(e) => setRegionId(e.target.value)}
          >
            <option value="all">All Regions (7)</option>
            {dataset.regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by institutional type"
            className="select-input"
            value={typeId}
            onChange={(e) => setTypeId(e.target.value)}
          >
            <option value="all">All Types (5)</option>
            {dataset.types.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by founding era"
            className="select-input"
            value={eraId}
            onChange={(e) => setEraId(e.target.value)}
          >
            <option value="all">All Eras (5)</option>
            {dataset.eras.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by public or private charter"
            className="select-input"
            value={sector}
            onChange={(e) => setSector(e.target.value as 'all' | 'public' | 'private')}
          >
            <option value="all">Public &amp; Private ({dataset.counts.universities})</option>
            <option value="public">Public Only ({dataset.counts.publicCount})</option>
            <option value="private">Private Only ({dataset.counts.privateCount})</option>
          </select>
        </div>

        <p className="results-meta">
          Showing <strong>{filtered.length}</strong> of {dataset.counts.universities} universities. Tuition, endowment,
          and laureate counts are indicative estimates.
        </p>
      </section>

      {viewMode === 'grid' ? (
        <section className="uni-grid" aria-label="Filtered universities grid">
          {filtered.map((u) => (
            <UniversityCard key={u.id} university={u} />
          ))}
        </section>
      ) : (
        <ResponsiveTable
          caption={`Filtered directory showing ${filtered.length} global universities`}
          headers={['University', 'Country', 'Type', 'Era', 'Overall', 'Research', 'Tuition', 'Accept.', 'Endowment']}
          rows={filtered.map((u) => ({
            key: u.id,
            header: <Link to={`/universities/${u.id}/`}>{u.name}</Link>,
            numericIndices: [4, 5, 6, 7, 8],
            cells: [
              <Link key="co" to={`/countries/${u.country_id}/`}>{u.country_name}</Link>,
              typesMap.get(u.type_id)?.name ?? u.type_id,
              erasMap.get(u.era_id)?.name ?? u.era_id,
              <span key="ov" className="mono cobalt-text">{u.overall_score}/100</span>,
              <span key="rs" className="mono">{u.research_score}/100</span>,
              <span key="tu" className="mono">{formatTuitionShort(u.tuition_intl_usd)}</span>,
              <span key="ac" className="mono">{formatAcceptance(u.acceptance_rate_pct)}</span>,
              <span key="en" className="mono">{formatEndowment(u.endowment_usd_b)}</span>,
            ],
          }))}
        />
      )}

      <article className="editorial-card">
        <h2>How to Explore the Global Universities Directory</h2>
        <p>
          Every institution in this directory links directly to normalized records for its founding era, governance
          charter, world region, institutional model, flagship disciplines, and indicative admissions and financial data.
          Sort by lowest international tuition to surface elite European, East Asian, and Latin American public flagships,
          or switch to Table view to scan endowment, research output, and acceptance rates side by side.
        </p>
        <p>
          Want personalized rankings? Visit the <Link to="/">Atlas homepage</Link> to experiment with the 4-slider
          Custom Ranking Builder and interactive Cost vs. Prestige scatter plot, or jump straight to the{' '}
          <Link to="/compare/">University Comparer</Link> to pit any two institutions directly against one another.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
