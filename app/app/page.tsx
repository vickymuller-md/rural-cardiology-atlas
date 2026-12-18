import { Suspense } from "react";
import Link from "next/link";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { Atlas } from "@/components/Atlas";
import { StatsBar } from "@/components/stats/StatsBar";
import { AtlasHeroMark } from "@/components/landing/Mark";
import { atlasReferences } from "@/lib/dataset-metadata";
import { loadAtlasData } from "@/lib/counties";
import { CAH_DEFINITION, DISTANCE_DEFINITION, PROVIDER_DEFINITION, RECORD_DEFINITION } from "@/lib/methodology";
import type { NationalSummary } from "@/lib/types";

export const dynamic = "force-static";

export default async function Home() {
  const { list, index, summary } = await loadAtlasData();

  return (
    <NuqsAdapter>
      <Hero summary={summary} />

      <section
        id="atlas"
        className="mx-auto flex max-w-[1400px] flex-col gap-6 px-6 pb-16"
      >
        <div>
          <h2 className="mb-3 font-[var(--font-display)] text-2xl">
            National estimates · Dataset v0.2.0
          </h2>
          <StatsBar summary={summary} />
          <p className="mt-3 text-sm leading-relaxed">
            These national estimates stay fixed when you filter the map. {CAH_DEFINITION}
          </p>
        </div>
        <Suspense
          fallback={
            <div className="h-[600px] rounded-lg border border-[var(--color-grid)] bg-[var(--color-panel)]" />
          }
        >
          <Atlas list={list} index={index} />
        </Suspense>

        <section className="rounded-lg border border-[var(--color-grid)] bg-[var(--color-panel)] p-5">
          <h2 className="font-[var(--font-display)] text-2xl">
            How often do county counts and hospital proximity differ?
          </h2>
          <p className="mt-2 max-w-4xl leading-relaxed">
            Of 1,052 Critical Access Hospitals in areas with no mapped record,
            199 (18.9%) were less than 20 miles from a record across a boundary.
            Of 320 hospitals in areas with a record, 56 (17.5%) were at least
            20 miles from the nearest one. These exploratory comparisons can
            guide local checks of referral options.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-[var(--color-signal-deep)]">
            <a className="underline" href={atlasReferences.software}>Software and analyses v0.3.0 on Zenodo</a>
            <a className="underline" href={atlasReferences.figure}>Hospital map (PDF)</a>
            <Link className="underline" href="/about#software">Downloads and verification</Link>
          </div>
        </section>

        <div className="rounded-lg border border-[var(--color-grid)] bg-[var(--color-terminal-deep)] p-5 text-sm leading-relaxed text-[var(--color-stone)]">
          <p className="mb-1 font-medium text-[var(--color-cool)]">
            How this map is built
          </p>
          <p>
            The Atlas counts {PROVIDER_DEFINITION}. {RECORD_DEFINITION} The Census
            geocoder provides address coordinates when possible. A same-state
            HUD-USPS ZIP match can supply a county reference point instead.
            {" "}{DISTANCE_DEFINITION} See the{" "}
            <Link
              href="/about"
              className="underline decoration-[var(--color-grid-hi)] hover:text-[var(--color-alert)]"
            >
              methodology
            </Link>
            .
          </p>
        </div>
      </section>
    </NuqsAdapter>
  );
}

function Hero({
  summary,
}: {
  summary: NationalSummary;
}) {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-[1200px] px-6 pb-20 pt-14 md:pb-28 md:pt-20">
        <div className="grid grid-cols-1 items-center gap-14 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--color-grid)] bg-[var(--color-panel)] px-3.5 py-1.5 font-[var(--font-editorial)] text-[12px] tracking-tight text-[var(--color-cool)]/80">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[var(--color-signal)]"
                aria-hidden
              />
              Version-pinned public dataset · {summary.county_count.toLocaleString("en-US")} counties and county equivalents
            </p>

            <h1 className="mt-7 text-[clamp(2.4rem,6vw,4.75rem)] font-[var(--font-editorial)] font-semibold leading-[1.04] tracking-[-0.025em] text-[var(--color-cool)]">
              How close are Critical Access Hospitals to{" "}
              <span className="font-[var(--font-display)] italic font-normal text-[var(--color-alert-deep)]">
                listed cardiology addresses?
              </span>
            </h1>

            <p className="mt-7 max-w-xl font-[var(--font-editorial)] text-[17px] leading-[1.65] text-[var(--color-cool)]/75 md:text-[18px]">
              Compare adult cardiology records with the distance from Critical
              Access Hospitals (CAHs) to the nearest mapped record. Explore all
              nine rural–urban categories, including areas near a metropolitan
              border. A planning resource from the author of the{" "}
              <a
                className="underline decoration-[var(--color-grid-hi)] hover:text-[var(--color-alert)]"
                href="https://heartlandprotocol.org"
                target="_blank"
                rel="noopener noreferrer"
              >
                HEARTLAND Protocol
              </a>
              .
            </p>

            <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <Link
                href="#atlas"
                className="group inline-flex items-center gap-3 rounded-full bg-[var(--color-cool)] px-7 py-4 font-[var(--font-editorial)] text-[15px] font-medium text-[var(--color-terminal)] transition-colors hover:bg-[var(--color-alert)] hover:text-[var(--color-cool)]"
              >
                Explore the map
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
              <Link
                href="/about"
                className="group inline-flex items-center gap-2 font-[var(--font-editorial)] text-[15px] font-medium text-[var(--color-cool)]/85 transition-colors hover:text-[var(--color-alert)]"
              >
                Read methodology
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </div>

            <p className="mt-12 max-w-md font-[var(--font-editorial)] text-[12.5px] leading-relaxed text-[var(--color-stone)]">
              In the June 8, 2026 NPPES snapshot,{" "}
              {summary.zero_provider_count.toLocaleString("en-US")} of{" "}
              {summary.county_count.toLocaleString("en-US")} counties and county
              equivalents in the 50 states and District of Columbia ({summary.zero_provider_pct.toFixed(1)}%)
              had zero mapped individual cardiology records. This finding alone
              cannot tell us whether residents can obtain care.
            </p>
          </div>

          <div className="md:col-span-5">
            <AtlasHeroMark className="mx-auto h-auto w-full max-w-[460px]" />
          </div>
        </div>
      </div>
    </section>
  );
}
