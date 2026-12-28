import { getTierSummary } from '../data/db';
import type { University } from '../types';

export function ScoreCard({ university }: { university: University }) {
  const tierClass = `tier-pill tier-${university.overall_tier.toLowerCase().replace(/\s+/g, '-')}`;
  const pillars = [
    {
      label: 'Research Output (35%)',
      value: university.research_score,
      note: 'Citation volume, lab funding, patents, and doctoral output.',
      cls: 'progress-blue',
    },
    {
      label: 'Teaching & Selectivity (25%)',
      value: university.teaching_score,
      note: 'Mentorship intensity, faculty ratio, and admissions selectivity.',
      cls: 'progress-blue',
    },
    {
      label: 'Nobel & Legacy (25%)',
      value: university.legacy_score,
      note: 'Historical longevity, global alumni reach, and laureate density.',
      cls: 'progress-brass',
    },
    {
      label: 'Affordability (15%)',
      value: university.affordability_score,
      note: 'Indicative annual international tuition and fellowship access.',
      cls: 'progress-brass',
    },
  ];

  return (
    <section className="score-card" aria-label="Four-pillar academic scorecard">
      <div className="score-head">
        <div>
          <p className="eyebrow">Weighted Index Scorecard</p>
          <h2>{university.name} Performance Profile</h2>
        </div>
        <div className="score-total-box">
          <div className="score-total">
            <strong>{university.overall_score}</strong>
            <span>/100</span>
          </div>
          <span className={tierClass}>{university.overall_tier}</span>
        </div>
      </div>

      <p className="muted score-tier-summary">{getTierSummary(university.overall_tier)}</p>

      <div className="score-meters">
        {pillars.map((p) => (
          <div key={p.label} className="meter-row">
            <div className="meter-label-line">
              <span>{p.label}</span>
              <span className="mono">{p.value}/100</span>
            </div>
            <progress className={`metric-progress ${p.cls}`} max={100} value={p.value}>
              {p.label}: {p.value} out of 100
            </progress>
            <p className="muted meter-note">{p.note}</p>
          </div>
        ))}
      </div>

      <div className="academic-briefing">
        <h3>Academic &amp; Research Distinction</h3>
        <p>{university.academic_note}</p>
      </div>
    </section>
  );
}
