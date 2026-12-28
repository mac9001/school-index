import { Link, useParams } from 'react-router-dom';
import { CampusMap } from '../components/CampusMap';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { UniversityCard } from '../components/UniversityCard';
import {
  countriesMap,
  dataset,
  erasMap,
  formatAcceptance,
  formatEndowment,
  formatTuitionShort,
  regionsMap,
  typesMap,
} from '../data/db';
import { buildGroupEditorial, buildGroupFaqs, buildGroupStats } from '../data/prose';

export type GroupKind = 'region' | 'type' | 'era' | 'country';

export function GroupPage({ kind }: { kind: GroupKind }) {
  const { id } = useParams();

  let title = '';
  let eyebrow = '';
  let description = '';
  let items = dataset.universities;
  let peers: Array<{ id: string; name: string; href: string }> = [];
  let parentRegion: { id: string; name: string } | undefined;

  if (kind === 'region') {
    const r = id ? regionsMap.get(id) : undefined;
    if (!r) return <NotFound label="region" id={id} />;
    title = r.name;
    eyebrow = 'Regional Higher Education Profile';
    description = r.description;
    items = dataset.universities.filter((u) => u.region_id === r.id);
    peers = dataset.regions
      .filter((x) => x.id !== r.id)
      .map((x) => ({ id: x.id, name: x.name, href: `/regions/${x.id}/` }));
  } else if (kind === 'type') {
    const t = id ? typesMap.get(id) : undefined;
    if (!t) return <NotFound label="institutional type" id={id} />;
    title = t.name;
    eyebrow = 'Institutional Type';
    description = t.description;
    items = dataset.universities.filter((u) => u.type_id === t.id);
    peers = dataset.types
      .filter((x) => x.id !== t.id)
      .map((x) => ({ id: x.id, name: x.name, href: `/types/${x.id}/` }));
  } else if (kind === 'era') {
    const e = id ? erasMap.get(id) : undefined;
    if (!e) return <NotFound label="founding era" id={id} />;
    title = e.name;
    eyebrow = 'Founding Era';
    description = e.description;
    items = dataset.universities.filter((u) => u.era_id === e.id);
    peers = dataset.eras
      .filter((x) => x.id !== e.id)
      .map((x) => ({ id: x.id, name: x.name, href: `/eras/${x.id}/` }));
  } else {
    const c = id ? countriesMap.get(id) : undefined;
    if (!c) return <NotFound label="country" id={id} />;
    title = c.name;
    parentRegion = regionsMap.get(c.region_id);
    eyebrow = `Country Profile · ${parentRegion?.name ?? c.region_id}`;
    description = `Profiled research universities, polytechnics, and historic institutions in ${c.name} with indicative tuition, acceptance rates, endowments, and global rankings.`;
    items = dataset.universities.filter((u) => u.country_id === c.id);
    peers = dataset.countries
      .filter((x) => x.region_id === c.region_id && x.id !== c.id)
      .map((x) => ({ id: x.id, name: x.name, href: `/countries/${x.id}/` }));
  }

  const sortedItems = [...items].sort((a, b) => b.overall_score - a.overall_score || a.rank - b.rank);
  const stats = buildGroupStats(sortedItems);
  const paragraphs = buildGroupEditorial(kind, id ?? '', title, sortedItems);
  const faqs = buildGroupFaqs(kind, title, sortedItems);
  const mapUnis =
    kind === 'country' && parentRegion
      ? dataset.universities.filter((u) => u.region_id === parentRegion.id)
      : sortedItems;

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">School Index</Link>
        <span aria-hidden="true">/</span>
        {parentRegion ? (
          <>
            <Link to={`/regions/${parentRegion.id}/`}>{parentRegion.name}</Link>
            <span aria-hidden="true">/</span>
          </>
        ) : (
          <>
            <Link to="/universities/">Universities</Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span aria-current="page">{title}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title} Universities</h1>
        <p className="hero-lead">{description}</p>
        <dl className="hero-stats">
          <div>
            <dt>Institutions</dt>
            <dd>{stats.count}</dd>
          </div>
          <div>
            <dt>Avg Overall</dt>
            <dd>{stats.avgOverall}/100</dd>
          </div>
          <div>
            <dt>Avg Research</dt>
            <dd>{stats.avgResearch}/100</dd>
          </div>
          <div>
            <dt>Avg Intl Tuition</dt>
            <dd>{formatTuitionShort(stats.avgTuition)}</dd>
          </div>
          <div>
            <dt>Nobel Links</dt>
            <dd>{stats.totalNobels}</dd>
          </div>
        </dl>
      </header>

      <section className="section-block">
        <CampusMap
          universities={mapUnis}
          focusUniversity={kind === 'country' && sortedItems.length === 1 ? sortedItems[0] : undefined}
          defaultZoom
          height={380}
        />
      </section>

      <section className="uni-grid">
        {sortedItems.map((u) => (
          <UniversityCard key={u.id} university={u} />
        ))}
      </section>

      <ResponsiveTable
        caption={`${title} universities ranked by overall School Index score`}
        headers={['University', 'Country', 'Type', 'Founded', 'Overall', 'Research', 'Tuition', 'Accept.', 'Endowment']}
        rows={sortedItems.map((u) => ({
          key: u.id,
          header: <Link to={`/universities/${u.id}/`}>{u.name}</Link>,
          numericIndices: [3, 4, 5, 6, 7, 8],
          cells: [
            <Link key="co" to={`/countries/${u.country_id}/`}>{u.country_name}</Link>,
            typesMap.get(u.type_id)?.name ?? u.type_id,
            <span key="yr" className="mono">{u.founded_year}</span>,
            <span key="ov" className="mono cobalt-text">{u.overall_score}/100</span>,
            <span key="rs" className="mono">{u.research_score}/100</span>,
            <span key="tu" className="mono">{formatTuitionShort(u.tuition_intl_usd)}</span>,
            <span key="ac" className="mono">{formatAcceptance(u.acceptance_rate_pct)}</span>,
            <span key="en" className="mono">{formatEndowment(u.endowment_usd_b)}</span>,
          ],
        }))}
      />

      <article className="editorial-card">
        <h2>Academic &amp; Funding Overview</h2>
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={faqs} />

      {peers.length > 0 && (
        <section className="section-block">
          <h2>Explore Related {kind === 'country' ? 'Countries in Region' : 'Categories'}</h2>
          <div className="pill-rail">
            {peers.map((p) => (
              <Link key={p.id} to={p.href} className="pill-tag link-pill">
                {p.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function NotFound({ label, id }: { label: string; id?: string }) {
  return (
    <div className="container page-flow">
      <div className="not-found">
        <h1>Category Not Found</h1>
        <p className="muted">No {label} matched “{id}” in School Index.</p>
        <Link to="/universities/" className="btn-primary">
          Browse All Universities
        </Link>
      </div>
    </div>
  );
}
