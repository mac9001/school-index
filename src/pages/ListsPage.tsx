import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { UniversityCard } from '../components/UniversityCard';
import {
  dataset,
  erasMap,
  formatAcceptance,
  formatTuitionShort,
  LIST_DEFS,
  listsMap,
  typesMap,
} from '../data/db';
import { buildListEditorial, HOME_FAQS } from '../data/prose';

export function ListsPage() {
  const { id } = useParams();

  if (!id) {
    return (
      <div className="container page-flow">
        <header className="group-header">
          <p className="eyebrow">Curated Rankings &middot; 10 Collections</p>
          <h1>Top 10 Global University Lists</h1>
          <p className="hero-lead">
            Explore ten thematic Top 10 rankings computed straight from the normalized School Index SQLite dataset—from
            scientific research leaders, US Public and US Private flagships, and Nobel lineages to ultra-selective STEM
            institutes and low-tuition universities.
          </p>
        </header>

        <section className="taxonomy-grid">
          {LIST_DEFS.map((list) => {
            const top = list.filterSort(dataset.universities)[0];
            return (
              <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
                <span className="eyebrow">{list.eyebrow}</span>
                <h2>{list.title}</h2>
                <p className="muted">{list.description}</p>
                {top && (
                  <p className="tile-leader">
                    #1: <strong>{top.name}</strong> ({list.getMetric(top)})
                  </p>
                )}
              </Link>
            );
          })}
        </section>

        <article className="editorial-card">
          <h2>Why Measure Global Universities Across Ten Lenses?</h2>
          <p>
            Higher-education excellence takes sharply different shapes depending on what a scholar values most.
            Research Output isolates citation scale and laboratory firepower; Nobel Laureates captures deep historical
            scientific impact; Oldest Surviving Universities traces nearly twelve centuries of continuous scholarship;
            our dedicated US Public and US Private Top 10 lists compare America’s state flagships against heavily
            endowed private peers; and Best Value Low-Tuition Flagships spotlights institutions delivering top-tier
            prestige without six-figure tuition bills.
          </p>
          <p>
            Browse any collection above to review ranked cards, a sortable comparison table, statistical context, and
            curated methodology notes—or head to the <Link to="/">homepage Custom Ranking Builder</Link> to dial in
            your own pillar weights.
          </p>
        </article>

        <FaqAccordion items={HOME_FAQS} />
      </div>
    );
  }

  const list = listsMap.get(id);
  if (!list) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>List Not Found</h1>
          <p className="muted">We could not find a curated ranking called “{id}”.</p>
          <Link to="/lists/" className="btn-primary">
            View All Top 10 Lists
          </Link>
        </div>
      </div>
    );
  }

  const items = list.filterSort(dataset.universities);
  const editorial = buildListEditorial(list, items);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">School Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/lists/">Top 10 Lists</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{list.shortTitle}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{list.eyebrow}</p>
        <h1>{list.title}</h1>
        <p className="hero-lead">{list.description}</p>
      </header>

      <section className="uni-grid">
        {items.map((u, idx) => (
          <UniversityCard
            key={u.id}
            university={u}
            showMetricBadge={`#${idx + 1} · ${list.getMetric(u)}`}
          />
        ))}
      </section>

      <ResponsiveTable
        caption={`${list.title} — ranked metric breakdown`}
        headers={['University', 'Country', 'Type', 'Era', list.metricLabel, 'Overall', 'Tuition', 'Accept.']}
        rows={items.map((u) => ({
          key: u.id,
          header: <Link to={`/universities/${u.id}/`}>{u.name}</Link>,
          numericIndices: [4, 5, 6, 7],
          cells: [
            <Link key="co" to={`/countries/${u.country_id}/`}>{u.country_name}</Link>,
            typesMap.get(u.type_id)?.name ?? u.type_id,
            erasMap.get(u.era_id)?.name ?? u.era_id,
            <span key="mt" className="mono brass-text">{list.getMetric(u)}</span>,
            <span key="ov" className="mono cobalt-text">{u.overall_score}/100</span>,
            <span key="tu" className="mono">{formatTuitionShort(u.tuition_intl_usd)}</span>,
            <span key="ac" className="mono">{formatAcceptance(u.acceptance_rate_pct)}</span>,
          ],
        }))}
      />

      <article className="editorial-card">
        <h2>Analysis &amp; Institutional Context</h2>
        {editorial.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={editorial.faqs} />

      <section className="section-block">
        <h2>Explore Other Top 10 Lists</h2>
        <div className="pill-rail">
          {LIST_DEFS.filter((l) => l.id !== list.id).map((l) => (
            <Link key={l.id} to={`/lists/${l.id}/`} className="pill-tag link-pill">
              {l.shortTitle}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
