import { Link } from 'react-router-dom';
import { formatAcceptance, formatTuitionShort, typesMap } from '../data/db';
import { getUniversityMedia } from '../lib/media';
import type { University } from '../types';

interface Props {
  university: University;
  showMetricBadge?: string;
}

export function UniversityCard({ university, showMetricBadge }: Props) {
  const type = typesMap.get(university.type_id);
  const tierClass = `tier-pill tier-${university.overall_tier.toLowerCase().replace(/\s+/g, '-')}`;
  const media = getUniversityMedia(university.id);

  return (
    <Link to={`/universities/${university.id}/`} className="uni-card">
      {media && (
        <div className="uni-card-media">
          <img src={media.image640} alt={`${university.name} campus`} loading="lazy" />
        </div>
      )}
      <div className="card-top">
        <span className="rank-badge">#{university.overall_rank}</span>
        <span className={tierClass}>
          {showMetricBadge ?? `${university.overall_tier} · ${university.overall_score}`}
        </span>
      </div>
      <div className="card-body">
        <h3 className="card-title">{university.name}</h3>
        <p className="card-location">
          {university.city} &middot; {university.country_name}
        </p>
        <p className="card-subtitle">
          {type?.name ?? university.type_id} &middot; Est. {university.founded_year}
        </p>
      </div>
      <dl className="card-metrics">
        <div>
          <dt>Research</dt>
          <dd>{university.research_score}/100</dd>
        </div>
        <div>
          <dt>Intl Tuition</dt>
          <dd>{formatTuitionShort(university.tuition_intl_usd)}</dd>
        </div>
        <div>
          <dt>Accept.</dt>
          <dd>{formatAcceptance(university.acceptance_rate_pct)}</dd>
        </div>
      </dl>
    </Link>
  );
}
