import type { Metadata } from "next";
import { EmbedSnippet } from "@/components/export/EmbedSnippet";
import { loadAtlasData } from "@/lib/counties";
import {
  atlasReferences,
  datasetStructuredData,
  softwareStructuredData,
} from "@/lib/dataset-metadata";
import {
  DISTANCE_DEFINITION,
  RECORD_DEFINITION,
  HPSA_LIMITATION,
  HPSA_SNAPSHOT_LABEL,
  PLACES_LABEL,
  PROVIDER_DEFINITION,
} from "@/lib/methodology";

export const metadata: Metadata = {
  title: "Methodology",
  description:
    "Atlas v0.3.0 software and analyses, frozen v0.2.0 data, hospital proximity map, verification files, methods and citations.",
};

export default async function AboutPage() {
  const { summary } = await loadAtlasData();
  const structuredData = JSON.stringify([datasetStructuredData, softwareStructuredData]).replace(
    /</g,
    "\\u003c"
  );

  return (
    <div className="mx-auto mt-10 flex max-w-3xl flex-col gap-8 px-6 pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />
      <header>
        <p className="text-xs uppercase tracking-[0.25em] text-[var(--color-stone)]">
          Methodology · Data sources · Limitations
        </p>
        <h1 className="mt-1 font-[var(--font-display)] text-4xl">About this atlas</h1>
      </header>

      <section className="space-y-4 leading-relaxed [&_h2]:mt-8 [&_h2]:font-[var(--font-display)] [&_h2]:text-2xl [&_a]:underline [&_a]:break-words [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mb-3">
        <h2 id="software">Software and analyses · v0.3.0</h2>
        <p>
          The <a href={atlasReferences.software}>December 18, 2026 Zenodo release</a>{" "}
          compares hospital proximity with the presence of a listed cardiology
          record in the same county. It adds all nine rural–urban categories
          and rates per 100,000 adults. The underlying{" "}
          <a href={atlasReferences.dataset}>v0.2.0 map data</a> remain unchanged.
        </p>
        <ul>
          <li>
            <a href={atlasReferences.figure}>Figure 2 · Hospital map (PDF)</a>{" "}
            shows individual hospital origins. The interactive map groups
            hospitals by area.
          </li>
          <li>
            <a href={atlasReferences.checks}>Table checks (ZIP)</a> includes
            the files needed to verify the aggregate tables independently.
          </li>
          <li>
            For the complete software, data, analyses and both figures, follow{" "}
            <a href={atlasReferences.instructions}>START_HERE.txt</a> to combine
            the five ZIP parts in order and check the archive before extraction.
          </li>
        </ul>
        <h2 id="dataset">What the Atlas measures</h2>
        <p>
          The Rural Cardiology Desert Atlas presents area-level public data for
          the 3,144 counties and county equivalents in the 50 states and District
          of Columbia. It is a companion to the{" "}
          <a
            href="https://doi.org/10.5281/zenodo.19101219"
            target="_blank"
            rel="noopener noreferrer"
          >
            HEARTLAND Protocol v3.3
          </a>
          . It contains no patient-level data.
        </p>
        <p>
          The Atlas describes one dimension of access, geographic proximity.
          County counts show where adult cardiology records map. Hospital
          distances show how close those records are to Critical Access Hospitals
          (CAHs), including across county and state lines. A nearby practice may
          have a waiting list or be outside a patient’s insurance network.
          Neither measure captures affordability, transportation or referral
          acceptance.
        </p>
        <p>
          A <strong>zero-record area</strong> is a county or county equivalent
          to which no qualifying individual National Provider Identifier (NPI)
          was assigned. In dataset v0.2.0,{" "}
          <strong>
            {summary.zero_provider_count.toLocaleString("en-US")} of{" "}
            {summary.county_count.toLocaleString("en-US")} counties and county
            equivalents ({summary.zero_provider_pct.toFixed(1)}%)
          </strong>{" "}
          had zero mapped records in the June 8, 2026 snapshot of the National
          Plan and Provider Enumeration System (NPPES). Local services may still exist.
        </p>

        <h2>Provider selection and location assignment</h2>
        <p>
          The Atlas counts {PROVIDER_DEFINITION}. {RECORD_DEFINITION} We checked
          deactivation and reactivation dates through June 8, 2026 and required
          one primary specialty flag for an individual (Entity Type 1). The five
          eligible codes cover cardiovascular disease (207RC0000X), interventional
          cardiology (207RI0011X), clinical cardiac electrophysiology (207RC0001X),
          advanced heart failure and transplant cardiology (207RA0001X), and
          adult congenital heart disease (207RA0002X).
        </p>
        <p>
          Using the primary specialty consistently identifies clinicians who
          list cardiology as their principal field. This rule omits individuals
          who list it only as a secondary specialty. To assign each NPI to one
          area, we used the Business Practice Location in the{" "}
          <a href="https://download.cms.gov/nppes/NPI_Files.html">NPPES main file</a>.
          The separate Practice Location Reference File lists additional sites.
          Excluding these can miss outreach clinics, especially in rural communities.
        </p>
        <p>
          Street-capable addresses are submitted to the Census Batch Geocoder
          using fixed benchmark 8 (<code>Public_AR_ACS2025</code>) and vintage 825
          (<code>ACS2025_ACS2025</code>). Valid matches supply both county and
          coordinates. Direct-ineligible, tied, unmatched, or invalid matches with
          a syntactically valid ZIP receive one HUD-USPS fallback attempt using the
          unique highest same-state <code>BUS_RATIO</code> from the pinned 2025 Q4
          release. This ZIP-based proxy places the record at a Census county
          internal point. Unresolved records contribute to neither counts nor
          distances. No method equates postal ZIP5 with a Census ZCTA.
        </p>
        <p>
          {DISTANCE_DEFINITION} That point is a geographic reference, independent
          of where people live. A distance of zero may reflect a shared proxy
          point or rounding. It cannot verify a practice at the origin.
        </p>

        <h2>Hospitals and Critical Access Hospitals</h2>
        <p>
          We mapped facilities independently from the April 28, 2026{" "}
          <a href="https://data.cms.gov/provider-data/dataset/xubh-q36u">
            CMS Hospital General Information
          </a>{" "}
          file. A CAH must have a numeric six-digit CMS Certification Number
          and the hospital type <code>CRITICAL ACCESS HOSPITALS</code> after
          normalization. Each mapped CAH contributes one facility, even if
          multiple facilities share a coordinate.
        </p>
        <p>
          For each CAH we measured great-circle miles from its assigned point
          to the nearest qualifying NPI coordinate nationwide. This origin can
          differ from the area reference point. We used a fixed, round 20-mile
          distance to compare assignment methods on the same scale. It has no
          established clinical or regulatory meaning. We applied the threshold
          before rounding. In this release,{" "}
          <strong>{summary.cah_gte_20_miles.toLocaleString("en-US")}</strong> of{" "}
          <strong>{summary.cah_evaluable.toLocaleString("en-US")}</strong> evaluable
          CAHs ({summary.cah_gte_20_pct_evaluable.toFixed(1)}%) were at least
          20 miles away. We excluded {summary.cah_unmatched.toLocaleString("en-US")} of{" "}
          {summary.cah_total_in_scope.toLocaleString("en-US")} in-scope CAHs
          because their locations could not be assigned.
        </p>
        <p>
          The <a href="/?metric=cah-20#atlas">CAH map</a> counts facilities meeting
          the threshold in each area. A zero means all mapped CAHs there were
          closer than 20 miles. The map separately marks areas with no mapped
          CAH. The national percentage uses facilities as its denominator.
        </p>

        <h2>Comparing areas</h2>
        <p>
          The{" "}
          <a href="https://www.ers.usda.gov/data-products/rural-urban-continuum-codes/documentation">
            USDA 2023 Rural–Urban Continuum Codes (RUCC)
          </a>{" "}
          classify metropolitan counties (1–3) by the population of the whole
          metro area. Codes 4–9 classify nonmetropolitan counties by their urban
          population and ties to a metro area. Codes 4, 6 and 8 require a shared
          border and at least 2% of employed residents commuting to central
          metro counties. Codes 5, 7 and 9 do not meet both conditions.
          The data field <code>rural</code> indicates RUCC 4–9. A CAH can also
          be in a metropolitan county.
        </p>
        <p>
          The map filters by individual RUCC code, metropolitan status or adjacency.
          Filters affect which areas appear. All estimates use the same national
          set of eligible destinations. A referral network could use the map
          to identify areas for local review of clinic schedules, referral
          criteria and routes on either side of a border.
        </p>

        <h2>Data years and geographic alignment</h2>
        <p>
          We linked area measures by five-digit FIPS code to the Census 2025
          county universe. Matching geography preserves the original dates of
          each source. The estimates describe different periods and cannot
          establish a time trend.
        </p>
        <ul>
          <li>
            {PLACES_LABEL}. Source-suppressed and
            unavailable area values remain null and are never imputed.
          </li>
          <li>
            The 2020–2024 American Community Survey (ACS) provided county
            population (B01003) and median household income (B19013).
          </li>
          <li>
            {HPSA_SNAPSHOT_LABEL}. Included
            normalized statuses are <code>DESIGNATED</code> and{" "}
            <code>PROPOSED FOR WITHDRAWAL</code>. {HPSA_LIMITATION}
          </li>
          <li>
            The Census 2025 county Gazetteer defines
            the analytical universe and county internal points. Locally vendored
            1:5,000,000 Census cartographic boundaries render the map only and do
            not assign entities or calculate distance.
          </li>
        </ul>

        <h2>Versioning and reproducibility</h2>
        <p>
          The application verifies the{" "}
          <a href="/data/counties.json">area data</a> and{" "}
          <a href="/data/summary.json">national summary</a> against a{" "}
          <a href="/data/release-manifest.json">release manifest</a>.
          The national nonmetro median uses unrounded distances. Public area
          distances are rounded to one decimal place. The software can change
          independently of the frozen v0.2.0 dataset.
        </p>
        <p>
          The April 2026 v0.1.0 Atlas result is superseded because its taxonomy,
          NPI-status, address-geocoding, ZIP-to-county fallback, and metric-label
          rules differed from the documented v0.2.0 method.
        </p>

        <h2>Limitations</h2>
        <ul>
          <li>
            NPPES is provider-reported administrative data. An active NPI is not
            proof of current practice, employment, availability, licensure,
            credentialing, full-time status, or acceptance of patients.
          </li>
          <li>
            The main-file Business Practice Location address may be administrative,
            stale, or different from service locations. It is not described as a
            verified primary service site. Additional locations, telehealth, locum
            tenens, schedules, and cross-county service patterns are not measured.
          </li>
          <li>
            Census matching can misassign a county. HUD-USPS fallback can misassign
            an individual provider or facility, omits PO-box-only and some other
            ZIPs, and may contain rounded ratios.
          </li>
          <li>
            Fallback coordinates are county internal points and are coarser than
            direct matched addresses. Great-circle county-internal-point distances
            suppress within-county variation and are {"not road distance or travel time"}.
            They do not measure appointment access or establish which facility is
            closest.
          </li>
          <li>
            CMS registration and hospital type do not establish current cardiology
            capability, operating status on the review date, or service availability.
          </li>
          <li>
            PLACES estimates describe adult coronary heart disease prevalence.
            They cannot establish mortality, incidence, heart failure prevalence
            or individual risk. ACS estimates carry sampling uncertainty.
          </li>
          <li>
            The 50-state/DC analysis excludes Puerto Rico and all other US territories.
          </li>
        </ul>

        <h2 id="local-planning" className="scroll-mt-28">From the map to a local coverage check</h2>
        <p>
          Pick a fictional clinic and a shift. Use the map to ask where a referral
          might need a backup. RUCC describes an area. A mapped address cannot
          assign a resource tier, show whether a service accepts referrals or supply
          the individual distance input to a risk score. Keep the cultures, languages
          and decision rights of the community in view during planning.
        </p>
        <ol>
          <li><strong>Identify the task.</strong> Ask who can review a request during that shift, when a response is due and who covers an absence.</li>
          <li><strong>Verify each function.</strong> Mark demonstrated local coverage L, a partner’s explicit acceptance P, a known gap G or an unverified function U. Start with U even when a record is nearby.</li>
          <li><strong>Rehearse the return.</strong> If advice is accepted but follow-up is still pending, record a local owner, backup and next check. A message receipt alone does not transfer responsibility.</li>
        </ol>
        <p>
          <a href="https://heartlandprotocol.org/implementation#resources" rel="noreferrer">Get the eight-function worksheet</a>
          {" "}or{" "}<a href="https://app.heartlandprotocol.org/guide#implementation-readiness" rel="noreferrer">rehearse a missed handoff</a>.
          Toolkit v3.5.0-rc.1 is a review candidate for synthetic exercises only. The Atlas sends no area or filter selections to these tools.
        </p>

        <h2 id="citation-and-license">Citation and license</h2>
        <p>
          Muller Ferreira V. <em>Rural Cardiology Desert Atlas</em>. Software
          and analyses, v0.3.0. Zenodo, December 18, 2026.{" "}
          <a href={atlasReferences.software}>doi:10.5281/zenodo.25369928</a>.
        </p>
        <p>
          For the frozen data, cite{" "}
          <a href={atlasReferences.dataset}>v0.2.0, doi:10.5281/zenodo.21323595</a>.
          The <a href={atlasReferences.concept}>concept DOI</a> covers all versions.
          The <a href={atlasReferences.preprint}>original preprint (v1)</a>{" "}
          describes the earlier analysis.
        </p>
        <p>
          The August 2026 source snapshot is preserved as{" "}
          <a
            href="https://archive.softwareheritage.org/swh:1:snp:27b71be623c7da033c43dbe246029467075a1b4b/"
            target="_blank"
            rel="noopener noreferrer"
          >
            swh:1:snp:27b71be623c7da033c43dbe246029467075a1b4b
          </a>
          .
        </p>
        <p>
          Atlas source code is MIT licensed. Upstream data and derived assets retain
          their source-specific terms and attribution requirements.
        </p>

        <h2>Author</h2>
        <p>
          Vicky Muller Ferreira, MD. ORCID{" "}
          <a
            href="https://orcid.org/0009-0009-1099-5690"
            target="_blank"
            rel="noopener noreferrer"
          >
            0009-0009-1099-5690
          </a>
          .
        </p>
      </section>

      <EmbedSnippet />
    </div>
  );
}
