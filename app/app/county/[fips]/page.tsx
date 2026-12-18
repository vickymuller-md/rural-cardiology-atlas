import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { loadCounties } from "@/lib/counties";
import { STATE_ABBR_TO_NAME } from "@/lib/fips";
import { ruccLabel } from "@/lib/filters";
import {
  CAH_DEFINITION, DISTANCE_DEFINITION, NPPES_SNAPSHOT_LABEL,
  PLACES_LABEL, RECORD_DEFINITION,
} from "@/lib/methodology";
import { areaPageMetadata } from "@/lib/og-copy";

interface Params {
  fips: string;
}

export async function generateStaticParams() {
  const { list } = await loadCounties();
  return list.map((c) => ({ fips: c.fips }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { fips } = await params;
  const { index } = await loadCounties();
  const c = index[fips];
  if (!c) return { title: "Area not found" };
  return areaPageMetadata(c);
}

export default async function CountyPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { fips } = await params;
  const { index } = await loadCounties();
  const c = index[fips];
  if (!c) notFound();

  const stateName = STATE_ABBR_TO_NAME[c.state] ?? c.state;

  return (
    <article className="mx-auto mt-10 flex max-w-3xl flex-col gap-6 px-5 pb-10 print:mt-0 print:px-0">
      <header>
        <p className="text-xs uppercase tracking-[0.25em] text-[var(--color-stone)]">
          Area report · FIPS {c.fips}
        </p>
        <h1 className="mt-1 font-[var(--font-display)] text-4xl">{c.county}</h1>
        <p className="text-lg text-[var(--color-stone)]">{stateName}</p>
      </header>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 print:grid-cols-3">
        <Tile label="Mapped individual NPIs" value={`${c.n_cardiologists}`} emphasize={c.n_cardiologists === 0} />
        <Tile
          label="Area to nearest mapped record (mi)"
          value={
            c.miles_to_nearest_cardiologist != null
              ? `${c.miles_to_nearest_cardiologist.toFixed(1)}`
              : "—"
          }
          emphasize={(c.miles_to_nearest_cardiologist ?? 0) >= 50}
        />
        <Tile
          label="Population"
          value={c.population != null ? c.population.toLocaleString("en-US") : "—"}
        />
        <Tile label="Hospitals" value={`${c.n_hospitals}`} />
        <Tile label="Critical Access Hospitals" value={`${c.n_cah}`} emphasize={c.n_cah > 0} />
        <Tile
          label="CAHs ≥20 mi from nearest mapped record"
          value={c.n_cah ? `${c.n_cah_20plus_miles_to_nearest_cardiologist} of ${c.n_cah}` : "—"}
          emphasize={c.n_cah_20plus_miles_to_nearest_cardiologist > 0}
        />
        <Tile
          label="Primary-care HPSA record"
          value={c.hpsa_primary_care ? "Yes" : "No"}
          emphasize={c.hpsa_primary_care}
        />
        <Tile
          label="Adult CHD prevalence (age-adjusted %)"
          value={
            c.chd_age_adjusted_prevalence_pct != null
              ? c.chd_age_adjusted_prevalence_pct.toFixed(1)
              : "—"
          }
        />
        <Tile
          label="RUCC 2023"
          value={ruccLabel(c.rucc_2023)}
        />
        <Tile
          label="Median HH income"
          value={c.median_hh_income != null ? `$${c.median_hh_income.toLocaleString("en-US")}` : "—"}
        />
      </section>

      <section className="rounded-lg border border-[var(--color-grid)] bg-[var(--color-panel)] p-5 text-sm leading-relaxed">
        <p className="font-medium text-[var(--color-cool)]">Context</p>
        <p className="mt-2">
          The {NPPES_SNAPSHOT_LABEL} includes individuals with a qualifying
          primary adult cardiology specialty. {RECORD_DEFINITION}{" "}
          {c.n_cardiologists === 0 && "A zero count does not exclude local care."}
        </p>
        <p className="mt-2">
          {DISTANCE_DEFINITION} {CAH_DEFINITION} Some records use a county
          point as a proxy. A zero distance does not confirm an on-site practice.
        </p>
        <p className="mt-2">
          {PLACES_LABEL}. These area-level measures do not
          establish service availability, appointment access, or patient-level outcomes.
        </p>
      </section>

      <section className="break-inside-avoid rounded-lg border border-[var(--color-grid)] p-5 text-sm leading-relaxed">
        <h2 className="text-base font-semibold">What still needs local confirmation?</h2>
        <p className="mt-2">For a fictional referral, identify the task, shift and backup.
          A mapped record cannot establish site capacity or assign a resource tier.</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Which service explicitly accepted the task and during what hours?</li>
          <li>Who arranges the next visit if that service only offers advice?</li>
          <li>How will the local team acknowledge the plan during an outage?</li>
        </ul>
        <a className="mt-3 inline-block underline" href="/about#local-planning">Review the local planning steps</a>
      </section>

      <footer className="text-xs text-[var(--color-stone)] no-print">
        See{" "}
        <a className="underline" href="/about">
          data sources and methodology
        </a>
        .
      </footer>
    </article>
  );
}

function Tile({
  label,
  value,
  emphasize,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[var(--color-grid)] bg-[var(--color-panel)] p-3">
      <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-stone)]">
        {label}
      </p>
      <p
        className={
          "mt-1 font-[var(--font-display)] text-xl leading-tight sm:text-2xl print:text-lg " +
          (emphasize ? "text-[var(--color-alert-deep)]" : "text-[var(--color-cool)]")
        }
      >
        {value}
      </p>
    </div>
  );
}
