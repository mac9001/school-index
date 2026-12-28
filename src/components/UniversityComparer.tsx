import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  dataset,
  erasMap,
  formatAcceptance,
  formatEndowment,
  formatEnrollment,
  formatTuition,
  typesMap,
  universitiesMap,
} from '../data/db';

interface Props {
  initialLeftId?: string;
  initialRightId?: string;
}

export function UniversityComparer({
  initialLeftId = 'harvard-university',
  initialRightId = 'university-of-oxford',
}: Props) {
  const uid = useId();
  const [leftId, setLeftId] = useState(
    universitiesMap.has(initialLeftId) ? initialLeftId : dataset.universities[0].id
  );
  const [rightId, setRightId] = useState(
    universitiesMap.has(initialRightId) ? initialRightId : dataset.universities[1].id
  );

  const left = universitiesMap.get(leftId) ?? dataset.universities[0];
  const right = universitiesMap.get(rightId) ?? dataset.universities[1];

  const sorted = [...dataset.universities].sort((a, b) => a.name.localeCompare(b.name));
  const maxTuition = Math.max(left.tuition_intl_usd, right.tuition_intl_usd, 10000);
  const maxEndowment = Math.max(left.endowment_usd_b, right.endowment_usd_b, 2);

  const axes = [
    { key: 'research', label: 'Research Output', l: left.research_score, r: right.research_score },
    { key: 'teaching', label: 'Teaching & Selectivity', l: left.teaching_score, r: right.teaching_score },
    { key: 'legacy', label: 'Nobel & Legacy', l: left.legacy_score, r: right.legacy_score },
    { key: 'affordability', label: 'Affordability', l: left.affordability_score, r: right.affordability_score },
  ];

  const presets = [
    ['harvard-university', 'university-of-oxford', 'Harvard vs. Oxford'],
    ['massachusetts-institute-of-technology', 'eth-zurich', 'MIT vs. ETH Zurich'],
    ['university-of-tokyo', 'national-university-of-singapore', 'Tokyo vs. NUS'],
    ['tsinghua-university', 'stanford-university', 'Tsinghua vs. Stanford'],
    ['lmu-munich', 'columbia-university', 'LMU Munich vs. Columbia'],
  ];

  return (
    <div className="comparer-card">
      <div className="comparer-head">
        <div>
          <p className="eyebrow">Side-by-Side Analysis</p>
          <h2>University Comparer</h2>
          <p className="muted">
            Compare any two institutions across four pillar scores, indicative annual international tuition, acceptance
            rate, endowment size, Nobel laureate affiliations, and founding history.
          </p>
        </div>
        <div className="pill-rail" aria-label="Comparison presets">
          {presets.map(([a, b, label]) => (
            <button
              key={label}
              type="button"
              className={`filter-pill ${leftId === a && rightId === b ? 'active' : ''}`}
              onClick={() => {
                setLeftId(a);
                setRightId(b);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="comparer-pickers">
        <div className="picker-field">
          <label htmlFor={`${uid}-left`}>University A</label>
          <select
            id={`${uid}-left`}
            className="select-input"
            value={leftId}
            onChange={(e) => setLeftId(e.target.value)}
          >
            {sorted.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.country_name})
              </option>
            ))}
          </select>
        </div>
        <div className="picker-field">
          <label htmlFor={`${uid}-right`}>University B</label>
          <select
            id={`${uid}-right`}
            className="select-input"
            value={rightId}
            onChange={(e) => setRightId(e.target.value)}
          >
            {sorted.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.country_name})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="comparer-summary-grid">
        <article className="cmp-entity cmp-a">
          <div className="card-top">
            <span className="rank-badge">#{left.overall_rank}</span>
            <span className={`tier-pill tier-${left.overall_tier.toLowerCase().replace(/\s+/g, '-')}`}>
              {left.overall_tier}
            </span>
          </div>
          <h3>
            <Link to={`/universities/${left.id}/`}>{left.name}</Link>
          </h3>
          <p className="muted">
            {left.city}, {left.country_name}
          </p>
          <p className="cmp-big-score mono">{left.overall_score}/100</p>
          <dl className="cmp-specs">
            <div><dt>Type</dt><dd>{typesMap.get(left.type_id)?.name}</dd></div>
            <div><dt>Founded</dt><dd>{left.founded_year} CE</dd></div>
            <div><dt>Era</dt><dd>{erasMap.get(left.era_id)?.name}</dd></div>
            <div><dt>Intl Tuition</dt><dd className="mono">{formatTuition(left.tuition_intl_usd)}</dd></div>
            <div><dt>Acceptance</dt><dd className="mono">{formatAcceptance(left.acceptance_rate_pct)}</dd></div>
            <div><dt>Endowment</dt><dd className="mono">{formatEndowment(left.endowment_usd_b)}</dd></div>
            <div><dt>Nobels</dt><dd className="mono">{left.nobel_laureates}</dd></div>
            <div><dt>Students</dt><dd className="mono">{formatEnrollment(left.students_total)}</dd></div>
          </dl>
        </article>

        <article className="cmp-entity cmp-b">
          <div className="card-top">
            <span className="rank-badge rank-brass">#{right.overall_rank}</span>
            <span className={`tier-pill tier-${right.overall_tier.toLowerCase().replace(/\s+/g, '-')}`}>
              {right.overall_tier}
            </span>
          </div>
          <h3>
            <Link to={`/universities/${right.id}/`}>{right.name}</Link>
          </h3>
          <p className="muted">
            {right.city}, {right.country_name}
          </p>
          <p className="cmp-big-score mono brass-text">{right.overall_score}/100</p>
          <dl className="cmp-specs">
            <div><dt>Type</dt><dd>{typesMap.get(right.type_id)?.name}</dd></div>
            <div><dt>Founded</dt><dd>{right.founded_year} CE</dd></div>
            <div><dt>Era</dt><dd>{erasMap.get(right.era_id)?.name}</dd></div>
            <div><dt>Intl Tuition</dt><dd className="mono">{formatTuition(right.tuition_intl_usd)}</dd></div>
            <div><dt>Acceptance</dt><dd className="mono">{formatAcceptance(right.acceptance_rate_pct)}</dd></div>
            <div><dt>Endowment</dt><dd className="mono">{formatEndowment(right.endowment_usd_b)}</dd></div>
            <div><dt>Nobels</dt><dd className="mono">{right.nobel_laureates}</dd></div>
            <div><dt>Students</dt><dd className="mono">{formatEnrollment(right.students_total)}</dd></div>
          </dl>
        </article>
      </div>

      <section className="cmp-axes" aria-label="Four-axis pillar comparison">
        <h3>4-Pillar Score Comparison</h3>
        {axes.map((axis) => (
          <div key={axis.key} className="cmp-axis-row">
            <div className="cmp-axis-meta">
              <span className="mono cobalt-text">{axis.l}/100</span>
              <strong>{axis.label}</strong>
              <span className="mono brass-text">{axis.r}/100</span>
            </div>
            <div className="cmp-axis-bars">
              <progress className="metric-progress progress-blue" max={100} value={axis.l}>
                {left.name}: {axis.l} out of 100
              </progress>
              <progress className="metric-progress progress-brass" max={100} value={axis.r}>
                {right.name}: {axis.r} out of 100
              </progress>
            </div>
          </div>
        ))}
      </section>

      <section className="cmp-chart-grid" aria-label="Tuition and endowment visual comparison">
        <div className="cmp-chart-box">
          <h3>Annual International Tuition (USD)</h3>
          <svg
            viewBox="0 0 380 190"
            className="comparer-svg"
            role="img"
            aria-label={`Tuition comparison: ${left.name} ${formatTuition(left.tuition_intl_usd)} vs ${right.name} ${formatTuition(right.tuition_intl_usd)}`}
          >
            <line x1="36" y1="154" x2="352" y2="154" stroke="rgba(148,163,184,0.3)" strokeWidth="1" />
            {(() => {
              const lh = left.tuition_intl_usd === 0 ? 4 : Math.max(8, (left.tuition_intl_usd / maxTuition) * 120);
              const rh = right.tuition_intl_usd === 0 ? 4 : Math.max(8, (right.tuition_intl_usd / maxTuition) * 120);
              return (
                <>
                  <rect x="78" y={154 - lh} width="82" height={lh} rx="4" fill="#3b82f6" stroke="#60a5fa" strokeWidth="1.2" />
                  <text x="119" y={146 - lh} textAnchor="middle" className="cmp-val">{formatTuition(left.tuition_intl_usd)}</text>
                  <text x="119" y="176" textAnchor="middle" className="cmp-label">{left.name.slice(0, 18)}</text>

                  <rect x="220" y={154 - rh} width="82" height={rh} rx="4" fill="#9a752b" stroke="#d4a84f" strokeWidth="1.2" />
                  <text x="261" y={146 - rh} textAnchor="middle" className="cmp-val">{formatTuition(right.tuition_intl_usd)}</text>
                  <text x="261" y="176" textAnchor="middle" className="cmp-label">{right.name.slice(0, 18)}</text>
                </>
              );
            })()}
          </svg>
        </div>

        <div className="cmp-chart-box">
          <h3>Indicative Endowment (USD Billions)</h3>
          <svg
            viewBox="0 0 380 190"
            className="comparer-svg"
            role="img"
            aria-label={`Endowment comparison: ${left.name} ${formatEndowment(left.endowment_usd_b)} vs ${right.name} ${formatEndowment(right.endowment_usd_b)}`}
          >
            <line x1="36" y1="154" x2="352" y2="154" stroke="rgba(148,163,184,0.3)" strokeWidth="1" />
            {(() => {
              const lh = Math.max(6, (left.endowment_usd_b / maxEndowment) * 120);
              const rh = Math.max(6, (right.endowment_usd_b / maxEndowment) * 120);
              return (
                <>
                  <rect x="78" y={154 - lh} width="82" height={lh} rx="4" fill="#3b82f6" stroke="#60a5fa" strokeWidth="1.2" />
                  <text x="119" y={146 - lh} textAnchor="middle" className="cmp-val">{formatEndowment(left.endowment_usd_b)}</text>
                  <text x="119" y="176" textAnchor="middle" className="cmp-label">{left.name.slice(0, 18)}</text>

                  <rect x="220" y={154 - rh} width="82" height={rh} rx="4" fill="#9a752b" stroke="#d4a84f" strokeWidth="1.2" />
                  <text x="261" y={146 - rh} textAnchor="middle" className="cmp-val">{formatEndowment(right.endowment_usd_b)}</text>
                  <text x="261" y="176" textAnchor="middle" className="cmp-label">{right.name.slice(0, 18)}</text>
                </>
              );
            })()}
          </svg>
        </div>
      </section>
    </div>
  );
}
