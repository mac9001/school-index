import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  dataset,
  formatAcceptance,
  formatTuition,
  getPrestigeScore,
  REGION_COLORS,
} from '../data/db';
import type { University } from '../types';

const W = 820;
const H = 410;
const PAD = { top: 28, right: 28, bottom: 52, left: 60 };
const MAX_TUITION = 76000;
const MIN_PRESTIGE = 68;
const MAX_PRESTIGE = 100;

export function CostPrestigePlot() {
  const uid = useId();
  const [activeRegions, setActiveRegions] = useState<Set<string>>(
    () => new Set(dataset.regions.map((r) => r.id))
  );
  const [hovered, setHovered] = useState<University | null>(
    () => dataset.universities.find((u) => u.id === 'eth-zurich') ?? dataset.universities[0]
  );

  const toggleRegion = (id: string) => {
    setActiveRegions((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        if (next.size > 1) next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const resetAll = () => setActiveRegions(new Set(dataset.regions.map((r) => r.id)));

  const points = useMemo(() => {
    const plotW = W - PAD.left - PAD.right;
    const plotH = H - PAD.top - PAD.bottom;
    return dataset.universities
      .filter((u) => activeRegions.has(u.region_id))
      .map((u) => {
        const prestige = getPrestigeScore(u);
        const clampedP = Math.max(MIN_PRESTIGE, Math.min(MAX_PRESTIGE, prestige));
        const x = PAD.left + (Math.min(u.tuition_intl_usd, MAX_TUITION) / MAX_TUITION) * plotW;
        const y = PAD.top + ((MAX_PRESTIGE - clampedP) / (MAX_PRESTIGE - MIN_PRESTIGE)) * plotH;
        return { uni: u, prestige, x, y, color: REGION_COLORS[u.region_id] ?? '#60a5fa' };
      });
  }, [activeRegions]);

  const xTicks = [0, 15000, 30000, 45000, 60000, 75000];
  const yTicks = [70, 75, 80, 85, 90, 95, 100];
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  return (
    <section className="interactive-panel" aria-labelledby={`${uid}-heading`}>
      <div className="panel-head">
        <div>
          <p className="eyebrow">Cost vs. Prestige Analysis</p>
          <h2 id={`${uid}-heading`}>Annual International Tuition vs. Prestige Score</h2>
          <p className="muted">
            Prestige combines Research (45%), Teaching (30%), and Legacy (25%), excluding affordability so value outliers
            stand out cleanly in the upper-left quadrant. Click any dot to open its dossier.
          </p>
        </div>
        <button type="button" className="filter-pill" onClick={resetAll}>
          Show All Regions
        </button>
      </div>

      <div className="pill-rail" role="group" aria-label="Toggle regions on scatter plot">
        {dataset.regions.map((r) => {
          const on = activeRegions.has(r.id);
          const color = REGION_COLORS[r.id] ?? '#60a5fa';
          return (
            <button
              key={r.id}
              type="button"
              className={`filter-pill region-chip ${on ? 'active' : ''}`}
              aria-pressed={on}
              onClick={() => toggleRegion(r.id)}
            >
              <span className="region-swatch" style={{ backgroundColor: color }} aria-hidden="true" />
              {r.name}
            </button>
          );
        })}
      </div>

      <div className="scatter-layout">
        <div className="scatter-frame">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="scatter-svg"
            role="img"
            aria-label={`Scatter plot comparing annual international tuition USD against Prestige Score for ${points.length} universities`}
          >
            {/* Subtle quadrant highlights */}
            <rect
              x={PAD.left}
              y={PAD.top}
              width={plotW * 0.28}
              height={plotH * 0.52}
              fill="rgba(212, 168, 79, 0.06)"
            />
            <text x={PAD.left + 10} y={PAD.top + 18} className="plot-quad-label">
              Elite Value Zone (&lt;$20k, high prestige)
            </text>

            {/* Gridlines */}
            {xTicks.map((t) => {
              const tx = PAD.left + (t / MAX_TUITION) * plotW;
              return (
                <g key={`xt-${t}`}>
                  <line x1={tx} y1={PAD.top} x2={tx} y2={H - PAD.bottom} className="plot-grid" />
                  <text x={tx} y={H - PAD.bottom + 20} textAnchor="middle" className="plot-tick">
                    {t === 0 ? '$0' : `$${t / 1000}k`}
                  </text>
                </g>
              );
            })}
            {yTicks.map((p) => {
              const ty = PAD.top + ((MAX_PRESTIGE - p) / (MAX_PRESTIGE - MIN_PRESTIGE)) * plotH;
              return (
                <g key={`yt-${p}`}>
                  <line x1={PAD.left} y1={ty} x2={W - PAD.right} y2={ty} className="plot-grid" />
                  <text x={PAD.left - 10} y={ty + 4} textAnchor="end" className="plot-tick">
                    {p}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line x1={PAD.left} y1={H - PAD.bottom} x2={W - PAD.right} y2={H - PAD.bottom} className="plot-axis" />
            <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={H - PAD.bottom} className="plot-axis" />

            <text x={PAD.left + plotW / 2} y={H - 12} textAnchor="middle" className="plot-axis-title">
              Typical Annual International Tuition (USD, indicative)
            </text>
            <text
              x={18}
              y={PAD.top + plotH / 2}
              textAnchor="middle"
              transform={`rotate(-90 18 ${PAD.top + plotH / 2})`}
              className="plot-axis-title"
            >
              Prestige Score (R 45% · T 30% · L 25%)
            </text>

            {/* Points */}
            {points.map(({ uni, prestige, x, y, color }) => {
              const isSelected = hovered?.id === uni.id;
              return (
                <Link
                  key={uni.id}
                  to={`/universities/${uni.id}/`}
                  onMouseEnter={() => setHovered(uni)}
                  onFocus={() => setHovered(uni)}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 8.2 : 5.4}
                    fill={color}
                    fillOpacity={isSelected ? 1 : 0.84}
                    stroke={isSelected ? '#f1f5f9' : '#0a0f1a'}
                    strokeWidth={isSelected ? 2 : 1.1}
                    className="scatter-dot"
                  >
                    <title>{`${uni.name} (${uni.country_name}) — Tuition ${formatTuition(uni.tuition_intl_usd)} · Prestige ${prestige}/100`}</title>
                  </circle>
                </Link>
              );
            })}
          </svg>
        </div>

        <aside className="scatter-inspector" aria-live="polite">
          {hovered ? (
            <>
              <p className="eyebrow">Selected Campus</p>
              <h3>
                <Link to={`/universities/${hovered.id}/`}>{hovered.name}</Link>
              </h3>
              <p className="muted">
                {hovered.city}, {hovered.country_name} &middot; {hovered.region_name}
              </p>
              <dl className="inspector-metrics">
                <div>
                  <dt>Prestige Score</dt>
                  <dd className="mono cobalt-text">{getPrestigeScore(hovered)}/100</dd>
                </div>
                <div>
                  <dt>Intl Tuition</dt>
                  <dd className="mono brass-text">{formatTuition(hovered.tuition_intl_usd)}</dd>
                </div>
                <div>
                  <dt>Overall Index</dt>
                  <dd className="mono">{hovered.overall_score}/100</dd>
                </div>
                <div>
                  <dt>Accept. Rate</dt>
                  <dd className="mono">{formatAcceptance(hovered.acceptance_rate_pct)}</dd>
                </div>
              </dl>
              <p className="muted inspector-note">{hovered.summary}</p>
              <Link to={`/universities/${hovered.id}/`} className="btn-secondary">
                Open Full Profile &rarr;
              </Link>
            </>
          ) : (
            <p className="muted">Hover or tab to any plotted university to inspect tuition and prestige metrics.</p>
          )}
        </aside>
      </div>
    </section>
  );
}
