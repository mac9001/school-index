import { Link, useParams } from 'react-router-dom';
import { CampusMap } from '../components/CampusMap';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { ScoreCard } from '../components/ScoreCard';
import {
  dataset,
  erasMap,
  formatAcceptance,
  formatCoords,
  formatEndowment,
  formatEnrollment,
  formatTuition,
  formatTuitionShort,
  getCrosslinkSiteLabel,
  getCrosslinkUrl,
  getPrestigeScore,
  getUniversityStandings,
  regionsMap,
  typesMap,
  universitiesMap,
} from '../data/db';
import { buildUniversityEditorial, buildUniversityFaqs } from '../data/prose';
import { getUniversityMedia } from '../lib/media';

export function UniversityDetailPage() {
  const { id } = useParams();
  const uni = id ? universitiesMap.get(id) : undefined;

  if (!uni) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>University Not Found</h1>
          <p className="muted">We could not locate an institution matching “{id}” in the index.</p>
          <Link to="/universities/" className="btn-primary">
            Return to All Universities
          </Link>
        </div>
      </div>
    );
  }

  const region = regionsMap.get(uni.region_id);
  const type = typesMap.get(uni.type_id);
  const era = erasMap.get(uni.era_id);
  const standings = getUniversityStandings(uni);
  const editorial = buildUniversityEditorial(uni);
  const faqs = buildUniversityFaqs(uni);
  const media = getUniversityMedia(uni.id);
  const tierClass = `tier-pill tier-${uni.overall_tier.toLowerCase().replace(/\s+/g, '-')}`;

  const regionalPeers = dataset.universities.filter((u) => u.region_id === uni.region_id);
  const typePeers = dataset.universities
    .filter((u) => u.type_id === uni.type_id && u.id !== uni.id)
    .sort((a, b) => Math.abs(a.overall_score - uni.overall_score) - Math.abs(b.overall_score - uni.overall_score))
    .slice(0, 6);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">School Index</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/regions/${uni.region_id}/`}>{region?.name ?? uni.region_name}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/countries/${uni.country_id}/`}>{uni.country_name}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{uni.name}</span>
      </nav>

      <section className="detail-hero">
        <div className="detail-badge-panel">
          <span className="detail-rank">#{uni.overall_rank}</span>
          {media ? (
            <img src={media.image} alt={`${uni.name} campus view`} className="detail-media-img" loading="lazy" />
          ) : (
            <svg viewBox="0 0 64 64" width="68" height="68" aria-hidden="true">
              <path
                d="M12 10H52V31C52 44.5 42.8 52.2 32 56C21.2 52.2 12 44.5 12 31V10Z"
                fill="#0a0f1a"
                stroke="#d4a84f"
                strokeWidth="2.2"
              />
              <path d="M32 17L47 24.5L32 32L17 24.5L32 17Z" fill="#3b82f6" stroke="#60a5fa" strokeWidth="1.4" />
              <path d="M22 28.5V37.5C22 40.5 26.5 43 32 43C37.5 43 42 40.5 42 37.5V28.5L32 33.5L22 28.5Z" fill="#f1f5f9" />
              <path d="M47 24.5V35" stroke="#d4a84f" strokeWidth="2" strokeLinecap="round" />
              <circle cx="47" cy="36.5" r="2.2" fill="#d4a84f" />
            </svg>
          )}
          <span className={tierClass}>
            {uni.overall_tier} &middot; {uni.overall_score}/100
          </span>
          <span className="pill-tag brass-pill">{uni.is_public ? 'Public Charter' : 'Private Non-Profit'}</span>
        </div>

        <div className="detail-main">
          <p className="eyebrow">
            {uni.city}, {uni.country_name}
          </p>
          <h1>{uni.name}</h1>
          <div className="detail-pills">
            <Link to={`/types/${uni.type_id}/`} className="pill-tag link-pill">
              {type?.name ?? uni.type_id}
            </Link>
            <Link to={`/eras/${uni.era_id}/`} className="pill-tag link-pill">
              {era?.name ?? uni.era_id}
            </Link>
            <Link to={`/regions/${uni.region_id}/`} className="pill-tag link-pill">
              {region?.name ?? uni.region_name}
            </Link>
          </div>
          <p className="detail-lead">{uni.summary}</p>
          <dl className="spec-grid">
            <div>
              <dt>Founded</dt>
              <dd className="mono">{uni.founded_year} CE</dd>
            </div>
            <div>
              <dt>Intl Tuition (est.)</dt>
              <dd className="mono">{formatTuition(uni.tuition_intl_usd)}</dd>
            </div>
            <div>
              <dt>Acceptance Rate (est.)</dt>
              <dd className="mono">{formatAcceptance(uni.acceptance_rate_pct)}</dd>
            </div>
            <div>
              <dt>Endowment (est.)</dt>
              <dd className="mono">{formatEndowment(uni.endowment_usd_b)}</dd>
            </div>
            <div>
              <dt>Enrollment (est.)</dt>
              <dd className="mono">{formatEnrollment(uni.students_total)}</dd>
            </div>
            <div>
              <dt>Nobel Laureates (est.)</dt>
              <dd className="mono">{uni.nobel_laureates}</dd>
            </div>
            <div>
              <dt>Coordinates</dt>
              <dd className="mono">{formatCoords(uni.lat, uni.lon)}</dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>
                <a
                  href={`https://en.wikipedia.org/wiki/${uni.wikipedia_slug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Wikipedia &nearr;
                </a>
              </dd>
            </div>
          </dl>
          <p className="muted" style={{ margin: 0, fontSize: '0.88rem' }}>
            <strong>Flagship Fields:</strong> {uni.flagship_fields}
          </p>
        </div>
      </section>

      <section className="standings-grid" aria-label="Global rankings standings">
        <Link to="/" className="standing-tile">
          <span>Overall Rank</span>
          <strong>#{standings.overallRank}</strong>
          <small>of {dataset.counts.universities} universities</small>
        </Link>
        <Link to="/lists/highest-research/" className="standing-tile">
          <span>Research Rank</span>
          <strong>#{standings.researchRank}</strong>
          <small>{uni.research_score}/100 output</small>
        </Link>
        <Link to="/lists/most-nobel-laureates/" className="standing-tile">
          <span>Nobel Rank</span>
          <strong>#{standings.nobelRank}</strong>
          <small>{uni.nobel_laureates} affiliated</small>
        </Link>
        <Link to="/lists/largest-endowments/" className="standing-tile">
          <span>Endowment Rank</span>
          <strong>#{standings.endowmentRank}</strong>
          <small>{formatEndowment(uni.endowment_usd_b)} est.</small>
        </Link>
        <Link to="/lists/oldest-universities/" className="standing-tile">
          <span>Foundation Rank</span>
          <strong>#{standings.ageRank}</strong>
          <small>est. {uni.founded_year} CE</small>
        </Link>
        <Link to={`/regions/${uni.region_id}/`} className="standing-tile">
          <span>Regional Rank</span>
          <strong>
            #{standings.regionRank}/{standings.regionTotal}
          </strong>
          <small>{region?.name}</small>
        </Link>
      </section>

      <ScoreCard university={uni} />

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Geographic Setting</p>
            <h2>Campus Location &amp; Regional Peers</h2>
          </div>
          <Link to="/compare/">Compare with another university &rarr;</Link>
        </div>
        <CampusMap universities={regionalPeers} focusUniversity={uni} defaultZoom showLocalityStrip />
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Institutional &amp; Campus Dossier</p>
        <h2>Academics, Campus Architecture &amp; Global Standing</h2>
        <p>{uni.campus_note}</p>
        <p>{editorial.comparativeAnalysis}</p>
        <h3>{editorial.labels.type} Model</h3>
        <p>{editorial.typeGuide.overview}</p>
        <p>{editorial.typeGuide.strengths}</p>
        <p>{editorial.typeGuide.tradeoffs}</p>
        <h3>{editorial.labels.era} Founding Context</h3>
        <p>{editorial.eraGuide}</p>
        <h3>Regional Context: {editorial.labels.region}</h3>
        <p>{editorial.regionGuide.overview}</p>
        <p>{editorial.regionGuide.funding}</p>
        <p>{editorial.regionGuide.trajectory}</p>
        <p className="methodology-callout">{editorial.methodologyCaveat}</p>
      </article>

      {typePeers.length > 0 && (
        <section className="section-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">Comparative Peers</p>
              <h2>Other {type?.name ?? uni.type_id} Institutions</h2>
            </div>
            <Link to={`/types/${uni.type_id}/`}>View all in type &rarr;</Link>
          </div>
          <ResponsiveTable
            caption={`Peer comparison of ${type?.name ?? uni.type_id} institutions`}
            headers={['University', 'Country', 'Overall', 'Prestige', 'Research', 'Tuition', 'Accept.']}
            rows={typePeers.map((p) => ({
              key: p.id,
              header: <Link to={`/universities/${p.id}/`}>{p.name}</Link>,
              numericIndices: [2, 3, 4, 5, 6],
              cells: [
                <Link key="co" to={`/countries/${p.country_id}/`}>{p.country_name}</Link>,
                <span key="ov" className="mono cobalt-text">{p.overall_score}/100</span>,
                <span key="pr" className="mono">{getPrestigeScore(p)}/100</span>,
                <span key="rs" className="mono">{p.research_score}/100</span>,
                <span key="tu" className="mono">{formatTuitionShort(p.tuition_intl_usd)}</span>,
                <span key="ac" className="mono">{formatAcceptance(p.acceptance_rate_pct)}</span>,
              ],
            }))}
          />
        </section>
      )}

      {uni.crosslinks.length > 0 && (
        <section className="section-block">
          <p className="eyebrow">Network Connections</p>
          <h2>Related Entries Across mainindex.fun</h2>
          <div className="cross-grid">
            {uni.crosslinks.map((x) => (
              <a
                key={`${x.target_site}-${x.target_slug}`}
                href={getCrosslinkUrl(x.target_site, x.target_slug)}
                target="_blank"
                rel="noreferrer"
                className="cross-card"
              >
                <span className="pill-tag">{getCrosslinkSiteLabel(x.target_site)}</span>
                <h3>{x.target_name} &nearr;</h3>
                <p className="muted">{x.relation_note}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      <FaqAccordion heading={`${uni.name} — Frequently Asked Questions`} items={faqs} />
    </div>
  );
}
