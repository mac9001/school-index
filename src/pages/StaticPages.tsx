import { Link } from 'react-router-dom';
import { dataset } from '../data/db';

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL ?? 'maciej.ciupa@dinoindex.fun';

export function AboutPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Reference Charter &amp; Methodology</p>
        <h1>About Global Universities Index</h1>
        <p>
          Global Universities Index (School Index) is an open-data reference atlas profiling{' '}
          <strong>{dataset.counts.universities} landmark higher-education institutions</strong> across{' '}
          <strong>{dataset.counts.countries} countries and territories</strong> and seven global regions. Built as part
          of the <a href="https://mainindex.fun">mainindex.fun</a> reference network, it lets readers inspect, filter,
          and re-weight research universities transparently instead of relying on opaque single-number league tables.
        </p>

        <h2>Normalized SQLite Dataset Architecture</h2>
        <p>
          Every university record originates in normalized CSV seed tables under <code>db/seed/</code>, compiled into a
          foreign-key-enforced SQLite database via Node 22 <code>node:sqlite</code>. Records capture region, country,
          institutional model (Public Research, Private Research, Institute of Technology, Collegiate Federation,
          Specialized &amp; Medical), founding era, coordinates, flagship academic fields, narrative context, and four
          independent 1–100 pillar scores.
        </p>

        <h2>Indicative &amp; Approximate Figures Disclosure</h2>
        <p>
          Higher-education reporting standards differ sharply across nations and academic years. Consequently, several
          numeric attributes in this index represent <strong>approximate, indicative reference figures</strong> rather
          than audited annual accounting filings:
        </p>
        <ul>
          <li>
            <strong>International Tuition (USD/yr):</strong> Rounded indicative sticker tuition typical for full-time
            international degree students in recent cycles. Actual net cost varies significantly by faculty (medicine vs.
            humanities), bilateral treaties (such as EU/EEA rates), merit fellowships, and need-based aid.
          </li>
          <li>
            <strong>Endowment Estimates (USD Billions):</strong> Indicative published trust values where available;
            many public universities outside North America operate primarily on direct annual government appropriations
            rather than US-style invested endowments, which is why modest placeholder trust figures appear for several
            European, Asian, and Latin American state flagships.
          </li>
          <li>
            <strong>Nobel Laureate Affiliations:</strong> Estimated counts compiled from publicly available histories
            covering alumni, faculty, and long-term researchers; institutions apply differing affiliation windows and
            definitions.
          </li>
          <li>
            <strong>Acceptance Rates &amp; Enrollment:</strong> Typical indicative undergraduate or flagship entry
            selectivity and approximate total headcount across undergraduate, graduate, and doctoral divisions.
          </li>
        </ul>

        <h2>Weighted Scoring Formula</h2>
        <p>
          The default Balanced Overall Score combines four normalized 1–100 pillars: <strong>Research Output (35%)</strong>,{' '}
          <strong>Teaching &amp; Selectivity (25%)</strong>, <strong>Nobel &amp; Legacy (25%)</strong>, and{' '}
          <strong>Affordability (15%)</strong>. Our Cost vs. Prestige scatter plot deliberately computes a separate
          Prestige Score excluding affordability (45% Research, 30% Teaching, 25% Legacy) so readers can spot elite
          low-tuition flagships visually. All pillar scores are editorial comparative benchmarks designed to facilitate
          exploration—always confirm current tuition, admissions criteria, and visa rules directly with each
          university.
        </p>

        <h2>Mapping &amp; Companion Sites</h2>
        <p>
          Campus maps render client-side from public-domain Natural Earth 110m vector boundaries via{' '}
          <code>d3-geo</code> and <code>topojson-client</code>, linking to OpenStreetMap for detailed street views.
          Curated cross-links connect historic alumni and campus landmarks to Leader Index and Landmark Index.
          Found a correction or updated figure? Let us know via our <Link to="/contact/">Contact page</Link>.
        </p>
      </article>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Corrections &amp; Nominations</p>
        <h1>Contact Global Universities Index</h1>
        <p>
          We welcome updated tuition disclosures, endowment revisions, founding-year clarifications, acceptance-rate
          updates, broken cross-link reports, and nominations for notable universities across underrepresented regions.
        </p>
        <h2>How to Reach Us</h2>
        <ul>
          <li>
            Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
          <li>
            GitHub Issues:{' '}
            <a href="https://github.com/mac9001/school-index/issues" target="_blank" rel="noreferrer">
              mac9001/school-index
            </a>
          </li>
        </ul>
        <h2>What Helps Speed Up Updates</h2>
        <p>
          Because every university page builds automatically from our normalized CSV seeds in <code>db/seed/</code>, the
          fastest way to verify a correction is to cite the exact university URL or slug, the field to update (such as
          indicative international tuition, endowment, Nobel affiliation definition, enrollment, or founding date), and
          an official primary link such as a university factbook, bursar schedule, or annual financial report.
        </p>
        <h2>Editorial Scope &amp; Review Cadence</h2>
        <p>
          School Index currently catalogs 100 landmark degree-granting universities spanning research flagships,
          polytechnic institutes, collegiate federations, and specialized medical or scientific academies. We review
          submissions in batches across the <a href="https://mainindex.fun">mainindex.fun</a> network and prioritize
          verifiable corrections that improve global balance, institutional accuracy, and cross-border comparability.
        </p>
        <h2>Media, Cross-Links &amp; Nomination Criteria</h2>
        <p>
          When nominating an institution for future expansion batches, please include its official English name, city
          and country, founding year, primary institutional category, public or private charter, indicative annual
          international tuition in USD, approximate total enrollment, and a verified link to its official institutional
          profile. Institutions demonstrating sustained international research output, historical significance, or
          strong regional flagship standing receive priority consideration.
        </p>
        <p>
          If you notice a broken cross-link connecting an alumnus or campus landmark to Leader Index or Landmark Index,
          or wish to flag an outdated Wikipedia slug, include the exact School Index URL slug in your subject line so
          we can reproduce and patch the underlying CSV seed quickly. Reader emails are used solely to review dataset
          feedback and respond directly to your message; addresses are never sold, shared, or added to marketing lists.
          Review our <Link to="/privacy/">Privacy Policy</Link>, <Link to="/terms/">Terms of Use</Link>, or return to
          the <Link to="/universities/">complete directory</Link>.
        </p>
      </article>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Privacy Policy</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Global Universities Index is a static informational reference website operated as part of the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network. We do not provide user accounts, student login
          portals, comment sections, payment forms, or personal application submissions.
        </p>
        <h2>Hosting Infrastructure &amp; Log Files</h2>
        <p>
          Our prerendered HTML pages, styles, scripts, and vector assets are served through Cloudflare Workers static
          assets. Like standard web hosts, Cloudflare may process transient network metadata—such as IP addresses,
          requested URLs, browser user agents, and timestamps—strictly to deliver content reliably, defend against
          abusive traffic, and maintain service availability.
        </p>
        <h2>Analytics &amp; Advertising Integrations</h2>
        <p>
          When enabled on the production domain via build-time environment variables, this site may load Google Tag
          Manager, Google Analytics 4, and Google AdSense. Those third-party services may place cookies or read
          browser identifiers to evaluate aggregate traffic and serve contextual or personalized advertisements in
          accordance with Google’s privacy policies. You can disable or clear cookies anytime inside your browser
          settings or adjust ad preferences via Google account controls.
        </p>
        <h2>External Links &amp; Sibling Sites</h2>
        <p>
          University profiles contain outbound links to Wikipedia, OpenStreetMap, and companion reference sites inside
          the mainindex.fun network. Navigating to an external website subjects your visit to that site’s independent
          privacy policy and data practices.
        </p>
        <h2>Children’s Privacy &amp; Regional Rights</h2>
        <p>
          Because this site maintains no visitor accounts, uploads, or newsletter databases, it does not knowingly
          collect personal data from children or build persistent individual profiles. Visitors in the EEA, United
          Kingdom, California, or other jurisdictions may control third-party cookies directly through browser privacy
          controls or request removal of voluntary email correspondence sent to us.
        </p>
        <h2>Policy Updates &amp; Contact Information</h2>
        <p>
          We may update this Privacy Policy periodically whenever hosting infrastructure, build-time analytics
          integrations, or applicable privacy standards evolve, revising the date displayed at the top of this page.
          Your continued browsing of Global Universities Index after an update takes effect indicates acknowledgment of
          the current policy text. Any questions regarding privacy practices, analytics opt-outs, or removal of
          voluntary email correspondence may be directed to us via our <Link to="/contact/">Contact page</Link> or
          reviewed alongside our <Link to="/terms/">Terms of Use</Link>.
        </p>
      </article>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Terms of Use</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Welcome to Global Universities Index (School Index). By accessing or browsing this website, you agree to use
          its contents solely for lawful educational, research, and informational reference purposes.
        </p>
        <h2>Indicative Estimates &amp; No Admissions Advice</h2>
        <p>
          Annual international tuition, endowment sizes, acceptance rates, student headcounts, Nobel laureate counts,
          and 4-pillar scores are approximate comparative reference estimates synthesized from publicly available
          sources. Because higher-education fees, scholarship eligibility, and admission rules change every cycle and
          differ across faculties, nothing on this website constitutes official admissions counseling, financial advice,
          or guaranteed fee quotes. Always verify current requirements directly with the relevant university.
        </p>
        <h2>Intellectual Property &amp; Reuse</h2>
        <p>
          Website source code is licensed under the MIT License (Copyright © 2026 Maciej / mac9001). Natural Earth map
          boundaries used inside interactive campus maps are in the public domain, and underlying factual university
          histories draw upon public educational knowledge. You may link freely to any page and quote concise factual
          excerpts with attribution. Automated scraping that degrades hosting performance or misrepresents editorial
          index scores as official institutional rankings is prohibited.
        </p>
        <h2>External Links &amp; Third-Party Resources</h2>
        <p>
          University profiles link outward to Wikipedia articles, OpenStreetMap campus coordinates, and sibling
          educational indexes within the <a href="https://mainindex.fun">mainindex.fun</a> network. Those external
          resources operate independently, and we make no warranty regarding their uptime, editorial neutrality, or
          ongoing accuracy. Visiting any external site is governed solely by that provider’s own terms and policies.
        </p>
        <h2>Modifications &amp; Limitation of Liability</h2>
        <p>
          We reserve the right to update dataset records, scoring formulas, interactive visualization tools, and site
          policies as new public disclosures, institutional mergers, or verified corrections arrive. The site and all
          companion reference files are provided “as is” without warranties of any kind, whether express or implied,
          including accuracy, completeness, timeliness, or fitness for any academic, financial, visa, or immigration
          decision. In no event shall the maintainers be liable for direct or indirect damages resulting from reliance
          on indicative reference metrics published here. Send questions or correction notices via our{' '}
          <Link to="/contact/">Contact page</Link>, or inspect our <Link to="/about/">About page</Link> and{' '}
          <Link to="/privacy/">Privacy Policy</Link>.
        </p>
      </article>
    </div>
  );
}
