import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { UniversityComparer } from '../components/UniversityComparer';
import { dataset, formatAcceptance, formatEndowment, formatTuitionShort, typesMap } from '../data/db';
import { HOME_FAQS } from '../data/prose';

export function ComparePage() {
  const benchmarks = [
    dataset.universities.find((u) => u.id === 'harvard-university'),
    dataset.universities.find((u) => u.id === 'eth-zurich'),
    dataset.universities.find((u) => u.id === 'university-of-oxford'),
    dataset.universities.find((u) => u.id === 'university-of-tokyo'),
    dataset.universities.find((u) => u.id === 'national-university-of-singapore'),
    dataset.universities.find((u) => u.id === 'university-of-sao-paulo'),
  ].filter((u): u is NonNullable<typeof u> => Boolean(u));

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Head-to-Head Benchmark Tool</p>
        <h1>Compare Global Universities</h1>
        <p className="hero-lead">
          Place any two universities from our 100-institution atlas side by side. Inspect 4-pillar scores, annual
          international tuition, endowment scale, acceptance rates, founding era, and Nobel laureate affiliations.
        </p>
      </header>

      <UniversityComparer />

      <section className="section-block">
        <h2>Representative Global Archetypes</h2>
        <ResponsiveTable
          caption="Reference benchmarks across institutional and funding models"
          headers={['University', 'Type', 'Overall', 'Research', 'Tuition', 'Accept.', 'Endowment']}
          rows={benchmarks.map((u) => ({
            key: u.id,
            header: <Link to={`/universities/${u.id}/`}>{u.name}</Link>,
            numericIndices: [2, 3, 4, 5, 6],
            cells: [
              typesMap.get(u.type_id)?.name ?? u.type_id,
              <span key="ov" className="mono cobalt-text">{u.overall_score}/100</span>,
              <span key="rs" className="mono">{u.research_score}/100</span>,
              <span key="tu" className="mono">{formatTuitionShort(u.tuition_intl_usd)}</span>,
              <span key="ac" className="mono">{formatAcceptance(u.acceptance_rate_pct)}</span>,
              <span key="en" className="mono">{formatEndowment(u.endowment_usd_b)}</span>,
            ],
          }))}
        />
      </section>

      <article className="editorial-card">
        <h2>Interpreting Cross-Border University Comparisons Fairly</h2>
        <p>
          Comparing Harvard University ($59k indicative sticker tuition, $53.2B endowment) with ETH Zurich ($1.75k
          indicative tuition, federal Swiss funding) or the University of São Paulo (zero standard tuition, state
          appropriations) reveals far more than raw rank order. Endowment totals reflect private philanthropic models
          dominant in the United States and select British colleges, whereas many top European, East Asian, and Latin
          American flagships draw multi-billion-dollar annual operating support straight from national treasuries.
        </p>
        <p>
          Similarly, acceptance rates vary across admissions architectures: national exam systems like India’s JEE
          Advanced or China’s Gaokao funnel millions of candidates through centralized tests, yielding sub-2% selectivity
          at IIT Bombay or Tsinghua, while continental European public universities often admit broadly first and apply
          rigorous progression exams after year one. Always pair quantitative scores with each university’s academic
          notes and official admissions policies.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
