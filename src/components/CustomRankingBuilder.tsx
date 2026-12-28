import type { CSSProperties } from 'react';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { computeWeightedScore, dataset, formatTuitionShort, typesMap } from '../data/db';
import { ResponsiveTable } from './ResponsiveTable';

interface Weights {
  research: number;
  teaching: number;
  legacy: number;
  affordability: number;
}

const PRESETS: Array<{ id: string; label: string; weights: Weights }> = [
  { id: 'balanced', label: 'Balanced', weights: { research: 35, teaching: 25, legacy: 25, affordability: 15 } },
  { id: 'research', label: 'Research Powerhouse', weights: { research: 60, teaching: 20, legacy: 15, affordability: 5 } },
  { id: 'value', label: 'Best Value', weights: { research: 20, teaching: 20, legacy: 10, affordability: 50 } },
  { id: 'legacy', label: 'Legacy & Laureates', weights: { research: 20, teaching: 20, legacy: 55, affordability: 5 } },
];

export function CustomRankingBuilder() {
  const uid = useId();
  const [weights, setWeights] = useState<Weights>({
    research: 35,
    teaching: 25,
    legacy: 25,
    affordability: 15,
  });
  const [limit, setLimit] = useState<15 | 30 | 100>(15);

  const totalWeight = weights.research + weights.teaching + weights.legacy + weights.affordability;
  const pct = (v: number) => (totalWeight > 0 ? Math.round((v / totalWeight) * 100) : 25);

  const ranked = useMemo(() => {
    return dataset.universities
      .map((u) => ({
        uni: u,
        customScore: computeWeightedScore(u, weights),
      }))
      .sort((a, b) => b.customScore - a.customScore || a.uni.rank - b.uni.rank)
      .map((entry, idx) => ({
        ...entry,
        customRank: idx + 1,
        delta: entry.uni.overall_rank - (idx + 1),
      }));
  }, [weights]);

  const activePreset = PRESETS.find(
    (p) =>
      p.weights.research === weights.research &&
      p.weights.teaching === weights.teaching &&
      p.weights.legacy === weights.legacy &&
      p.weights.affordability === weights.affordability
  )?.id;

  const sliders: Array<{ key: keyof Weights; label: string; desc: string }> = [
    { key: 'research', label: 'Research Output', desc: 'Citations, labs, doctoral intensity' },
    { key: 'teaching', label: 'Teaching & Selectivity', desc: 'Faculty mentorship, selectivity' },
    { key: 'legacy', label: 'Nobel & Legacy', desc: 'Founding depth, laureate lineages' },
    { key: 'affordability', label: 'Affordability', desc: 'Low tuition & fellowship access' },
  ];

  const shownRows = ranked.slice(0, limit);

  return (
    <section className="interactive-panel" aria-labelledby={`${uid}-heading`}>
      <div className="panel-head">
        <div>
          <p className="eyebrow">Signature Interactive Tool</p>
          <h2 id={`${uid}-heading`}>Build Your Own University Ranking</h2>
          <p className="muted">
            Adjust all four weighting sliders to re-rank all 100 institutions live. Rank deltas compare each university’s
            new position against the default Balanced ranking (35 / 25 / 25 / 15).
          </p>
        </div>
        <div className="pill-rail" role="group" aria-label="Ranking weight presets">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`filter-pill ${activePreset === preset.id ? 'active' : ''}`}
              onClick={() => setWeights(preset.weights)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="slider-grid">
        {sliders.map((s) => {
          const val = weights[s.key];
          const sliderVars = {
            '--attr-min': 0,
            '--attr-max': 100,
            '--control-value': val,
          } as CSSProperties;

          return (
            <div key={s.key} className="slider-control">
              <div className="slider-label-row">
                <label htmlFor={`${uid}-${s.key}`}>{s.label}</label>
                <span className="mono slider-readout">
                  {val} <small className="muted">({pct(val)}%)</small>
                </span>
              </div>
              <input
                id={`${uid}-${s.key}`}
                type="range"
                className="styled-range"
                min={0}
                max={100}
                step={5}
                value={val}
                aria-valuetext={`${val} weight (${pct(val)} percent share)`}
                style={sliderVars}
                onChange={(e) =>
                  setWeights((prev) => ({
                    ...prev,
                    [s.key]: Number(e.target.value),
                  }))
                }
              />
              <span className="muted slider-hint">{s.desc}</span>
            </div>
          );
        })}
      </div>

      <div className="builder-toolbar">
        <span className="results-meta">
          {totalWeight === 0
            ? 'All sliders are at 0 — displaying default Balanced scores.'
            : `Showing top ${shownRows.length} of 100 · Effective split: R ${pct(weights.research)}% · T ${pct(weights.teaching)}% · L ${pct(weights.legacy)}% · A ${pct(weights.affordability)}%`}
        </span>
        <div className="mode-switcher" role="group" aria-label="Rows displayed">
          {([15, 30, 100] as const).map((n) => (
            <button
              key={n}
              type="button"
              className={`tab-btn ${limit === n ? 'active' : ''}`}
              onClick={() => setLimit(n)}
            >
              {n === 100 ? 'All 100' : `Top ${n}`}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveTable
        caption={`Custom weighted ranking showing top ${shownRows.length} global universities`}
        headers={['University', 'Rank', 'Delta', 'Score', 'Country', 'Type', 'Intl Tuition', 'Nobels']}
        rows={shownRows.map(({ uni, customScore, customRank, delta }) => ({
          key: uni.id,
          header: <Link to={`/universities/${uni.id}/`}>{uni.name}</Link>,
          numericIndices: [1, 2, 3, 6, 7],
          cells: [
            <span key="rk" className="mono">#{customRank}</span>,
            <span
              key="dl"
              className={`mono delta-pill ${delta > 0 ? 'delta-up' : delta < 0 ? 'delta-down' : 'delta-flat'}`}
            >
              {delta > 0 ? `▲ +${delta}` : delta < 0 ? `▼ ${delta}` : '—'}
            </span>,
            <span key="sc" className="mono cobalt-text">{customScore.toFixed(1)}</span>,
            <Link key="co" to={`/countries/${uni.country_id}/`}>{uni.country_name}</Link>,
            typesMap.get(uni.type_id)?.name ?? uni.type_id,
            <span key="tu" className="mono">{formatTuitionShort(uni.tuition_intl_usd)}</span>,
            <span key="nb" className="mono">{uni.nobel_laureates}</span>,
          ],
        }))}
      />
    </section>
  );
}
