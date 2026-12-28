import { Link } from 'react-router-dom';
import { CampusMap } from '../components/CampusMap';
import { CostPrestigePlot } from '../components/CostPrestigePlot';
import { CustomRankingBuilder } from '../components/CustomRankingBuilder';
import { FaqAccordion } from '../components/FaqAccordion';
import { UniversityCard } from '../components/UniversityCard';
import { dataset, formatTuitionShort, getGlobalAverages, LIST_DEFS } from '../data/db';
import { HOME_FAQS } from '../data/prose';

export function HomePage() {
  const featured = dataset.universities.slice(0, 9);
  const globalAvg = getGlobalAverages();
  const topResearch = [...dataset.universities]
    .sort((a, b) => b.research_score - a.research_score || a.rank - b.rank)
    .slice(0, 5);
  const topValue = dataset.universities
    .filter((u) => u.tuition_intl_usd <= 6500)
    .sort((a, b) => b.overall_score - a.overall_score || a.tuition_intl_usd - b.tuition_intl_usd)
    .slice(0, 5);

  return (
    <div className="container page-flow">
      <section className="hero-card">
        <p className="eyebrow">Global Higher Education Atlas &middot; 100 Institutions</p>
        <h1>Global Universities Index</h1>
        <p className="hero-lead">
          Explore 100 landmark universities, collegiate federations, institutes of technology, and specialized research
          centers across {dataset.counts.countries} countries and seven world regions. Re-weight all four index pillars
          live, inspect Cost vs. Prestige outliers, and navigate every campus on Natural Earth vector maps.
        </p>
        <div className="hero-actions">
          <Link to="/universities/" className="btn-primary">
            Browse All 100 Universities
          </Link>
          <Link to="/lists/" className="btn-secondary">
            Explore Top 10 Lists
          </Link>
          <Link to="/compare/" className="btn-secondary">
            Compare Two Universities
          </Link>
        </div>
        <dl className="hero-stats">
          <div>
            <dt>Universities</dt>
            <dd>{dataset.counts.universities}</dd>
          </div>
          <div>
            <dt>Countries</dt>
            <dd>{dataset.counts.countries}</dd>
          </div>
          <div>
            <dt>Public / Private</dt>
            <dd>{dataset.counts.publicCount}/{dataset.counts.privateCount}</dd>
          </div>
          <div>
            <dt>Nobel Links</dt>
            <dd>{globalAvg.nobels.toLocaleString('en-US')}</dd>
          </div>
          <div>
            <dt>Avg Overall</dt>
            <dd>{globalAvg.overall}/100</dd>
          </div>
        </dl>
      </section>

      <CustomRankingBuilder />

      <CostPrestigePlot />

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Interactive World Map</p>
            <h2>Global Campus Distribution</h2>
          </div>
          <p className="muted">
            Color-coded by world region. Select any campus marker to open its full academic profile.
          </p>
        </div>
        <CampusMap universities={dataset.universities} height={440} defaultZoom={false} />
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Flagship Institutions</p>
            <h2>Leading Global Universities</h2>
          </div>
          <Link to="/universities/">View full directory &rarr;</Link>
        </div>
        <div className="uni-grid">
          {featured.map((u) => (
            <UniversityCard key={u.id} university={u} />
          ))}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Research Power</p>
          <h2>Highest Research Output</h2>
          <ol className="rank-list">
            {topResearch.map((u) => (
              <li key={u.id}>
                <Link to={`/universities/${u.id}/`}>{u.name}</Link>
                <span className="mono cobalt-text">{u.research_score}/100</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/highest-research/">Open full Top 10 Research list &rarr;</Link>
          </p>
        </div>
        <div className="panel-card">
          <p className="eyebrow">High Value</p>
          <h2>Top Low-Tuition Flagships</h2>
          <ol className="rank-list">
            {topValue.map((u) => (
              <li key={u.id}>
                <Link to={`/universities/${u.id}/`}>{u.name}</Link>
                <span className="mono brass-text">{formatTuitionShort(u.tuition_intl_usd)}/yr</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/best-value-flagships/">Open full Best Value list &rarr;</Link>
          </p>
        </div>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Curated Rankings</p>
            <h2>Eight Top 10 University Lists</h2>
          </div>
          <Link to="/lists/">See all lists &rarr;</Link>
        </div>
        <div className="taxonomy-grid">
          {LIST_DEFS.map((list) => (
            <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
              <span className="eyebrow">{list.eyebrow}</span>
              <h3>{list.shortTitle}</h3>
              <p className="muted">{list.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Geography</p>
        <h2>Seven World Regions</h2>
        <div className="taxonomy-grid">
          {dataset.regions.map((r) => {
            const count = dataset.universities.filter((u) => u.region_id === r.id).length;
            return (
              <Link key={r.id} to={`/regions/${r.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} universities</span>
                <h3>{r.name}</h3>
                <p className="muted">{r.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Governance &amp; Structure</p>
          <h2>Browse By Institutional Type</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.types.map((t) => {
              const count = dataset.universities.filter((u) => u.type_id === t.id).length;
              return (
                <Link key={t.id} to={`/types/${t.id}/`} className="pill-tag link-pill">
                  {t.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Founding Era</p>
          <h2>Browse By Historical Era</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.eras.map((e) => {
              const count = dataset.universities.filter((u) => u.era_id === e.id).length;
              return (
                <Link key={e.id} to={`/eras/${e.id}/`} className="pill-tag link-pill">
                  {e.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Methodology &amp; Scope</p>
        <h2>Comparing Higher Education Across Funding Models &amp; Centuries</h2>
        <p>
          Traditional university league tables flatten radically different institutions into a single opaque number. A
          medieval collegiate federation like Oxford or Cambridge, a taxpayer-funded zero-tuition flagship like the
          University of São Paulo or UNAM, a federal polytechnic like ETH Zurich charging under $2,000 USD per year, and
          a privately endowed Ivy League powerhouse serve distinct missions under wholly different economic rules.
        </p>
        <p>
          Global Universities Index stores all 100 profiles inside a normalized SQLite database spanning{' '}
          {dataset.counts.countries} countries and territories. By surfacing Research Output, Teaching &amp; Selectivity,
          Nobel &amp; Legacy, and Affordability as separate interactive levers—alongside indicative international tuition
          and endowment figures clearly labeled as estimates—students, researchers, and families can test their own
          priorities transparently instead of inheriting a one-size-fits-all ranking.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
