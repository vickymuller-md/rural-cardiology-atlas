"use client";

import Link from "next/link";
import { X } from "lucide-react";
import type { County } from "@/lib/types";
import { ruccLabel } from "@/lib/filters";
import { CAH_DEFINITION, DISTANCE_DEFINITION, RECORD_DEFINITION } from "@/lib/methodology";
import { STATE_ABBR_TO_NAME } from "@/lib/fips";

interface Props {
  county: County | null;
  onClose: () => void;
}

export function CountyPanel({ county, onClose }: Props) {
  if (!county) {
    return (
      <aside className="rounded-lg border border-[var(--color-grid)] bg-[var(--color-panel)] p-4 text-sm text-[var(--color-stone)]">
        <p className="font-medium text-[var(--color-cool)]">Read the map</p>
        <p className="mt-2">
          Select a shaded county or county equivalent for details. Compare
          record counts with the CAH layer to see where a hospital may be far
          from a listed practice even when its area has a record.
        </p>
        <p className="mt-3">
          The nearest record can lie across a county or state line. An area
          with zero records may still have visiting or telehealth services.
        </p>
        <Link className="mt-3 inline-block underline" href="/about">
          Definitions and limits
        </Link>
        <p className="mt-3">Planning a referral? <Link className="underline" href="/about#local-planning">Check coverage by shift</Link> with the team.</p>
      </aside>
    );
  }

  const stateName = STATE_ABBR_TO_NAME[county.state] ?? county.state;
  const rows: Array<{ label: string; value: string; warn?: boolean }> = [
    {
      label: "Population",
      value: county.population != null ? formatInt(county.population) : "—",
    },
    {
      label: "Mapped individual NPIs",
      value: `${county.n_cardiologists}`,
      warn: county.n_cardiologists === 0,
    },
    {
      label: "Area to nearest mapped record",
      value:
        county.miles_to_nearest_cardiologist != null
          ? `${formatNum(county.miles_to_nearest_cardiologist)} mi`
          : "—",
      warn:
        (county.miles_to_nearest_cardiologist ?? 0) >= 50 &&
        county.n_cardiologists === 0,
    },
    { label: "Hospitals", value: `${county.n_hospitals}` },
    {
      label: "Critical Access Hospitals",
      value: `${county.n_cah}`,
      warn: county.n_cah > 0,
    },
    {
      label: "CAHs ≥20 mi from nearest mapped record",
      value: county.n_cah ? `${county.n_cah_20plus_miles_to_nearest_cardiologist} of ${county.n_cah}` : "—",
      warn: county.n_cah_20plus_miles_to_nearest_cardiologist > 0,
    },
    {
      label: "Primary-care HPSA record",
      value: county.hpsa_primary_care ? "Yes" : "No",
      warn: county.hpsa_primary_care,
    },
    {
      label: "Adult CHD prevalence (age-adjusted %)",
      value:
        county.chd_age_adjusted_prevalence_pct != null
          ? `${formatNum(county.chd_age_adjusted_prevalence_pct)}%`
          : "—",
    },
    {
      label: "RUCC 2023",
      value: ruccLabel(county.rucc_2023),
    },
  ];

  return (
    <aside className="flex flex-col gap-4 rounded-lg border border-[var(--color-grid)] bg-[var(--color-panel)] p-5">
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--color-stone)]">
            FIPS {county.fips}
          </p>
          <h2 className="font-[var(--font-display)] text-2xl leading-tight">
            {county.county}
          </h2>
          <p className="text-sm text-[var(--color-stone)]">{stateName}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close area details"
          className="rounded p-1 text-[var(--color-stone)] transition hover:bg-[var(--color-panel-hi)]"
        >
          <X size={18} />
        </button>
      </header>

      <dl className="grid grid-cols-1 gap-2 text-sm">
        {rows.map(({ label, value, warn }) => (
          <div
            key={label}
            className="flex items-baseline justify-between gap-4 border-b border-dashed border-[var(--color-grid)] pb-1.5"
          >
            <dt className="text-[var(--color-stone)]">{label}</dt>
            <dd
              className={
                warn
                  ? "text-right font-semibold text-[var(--color-alert-deep)]"
                  : "text-right font-medium text-[var(--color-cool)]"
              }
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <p className="text-xs leading-relaxed text-[var(--color-stone)]">
        {RECORD_DEFINITION} {DISTANCE_DEFINITION} {county.n_cah > 0 && CAH_DEFINITION}
      </p>

      <p className="text-sm leading-relaxed">
        Keep local coverage unverified until the service confirms it.
        {" "}<Link className="underline" href="/about#local-planning">Plan a handoff exercise</Link>
      </p>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link
          href={`/county/${county.fips}`}
          className="rounded-md bg-[var(--color-signal-deep)] px-3 py-1.5 text-white transition hover:bg-[var(--color-signal)]"
        >
          Open full report
        </Link>
        <a
          href={`https://heartlandprotocol.org`}
          className="rounded-md border border-[var(--color-grid)] px-3 py-1.5 transition hover:bg-[var(--color-panel-hi)]"
          target="_blank"
          rel="noopener noreferrer"
        >
          HEARTLAND Protocol ↗
        </a>
      </div>
    </aside>
  );
}

function formatInt(n: number): string {
  return n.toLocaleString("en-US");
}

function formatNum(n: number): string {
  return n.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
