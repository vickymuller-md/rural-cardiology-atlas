"use client";

import { RUCC_OPTIONS, type FilterState } from "@/lib/filters";
import { ALL_STATE_ABBRS, STATE_ABBR_TO_NAME } from "@/lib/fips";

interface Props {
  value: FilterState;
  onChange: (patch: Partial<FilterState>) => void;
}

export function FilterBar({ value, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[var(--color-grid)] bg-[var(--color-panel)] px-4 py-3 text-sm">
      <div className="flex items-center gap-2">
        <label htmlFor="state" className="text-[var(--color-stone)]">
          State
        </label>
        <select
          id="state"
          value={value.state ?? ""}
          onChange={(e) => onChange({ state: e.target.value || null })}
          className="rounded-md border border-[var(--color-grid)] bg-white px-2 py-1.5 text-[var(--color-cool)]"
        >
          <option value="">All 50 + DC</option>
          {ALL_STATE_ABBRS.map((abbr) => (
            <option key={abbr} value={abbr}>
              {STATE_ABBR_TO_NAME[abbr] ?? abbr}
            </option>
          ))}
        </select>
      </div>

      <div className="flex min-w-0 items-center gap-2">
        <label htmlFor="rucc" className="shrink-0">RUCC 2023</label>
        <select
          id="rucc"
          value={value.rucc ?? ""}
          onChange={(e) => onChange({
            rucc: RUCC_OPTIONS.find(([key]) => key === e.target.value)?.[0] ?? null,
          })}
          className="min-w-0 rounded-md border border-[var(--color-grid)] bg-white px-2 py-1.5 text-[var(--color-cool)]"
        >
          <option value="">All codes</option>
          {RUCC_OPTIONS.map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>
      <Toggle
        label="Has a mapped CAH"
        checked={value.cahOnly}
        onChange={(v) => onChange({ cahOnly: v })}
      />
      <Toggle
        label="Primary-care HPSA"
        checked={value.hpsaOnly}
        onChange={(v) => onChange({ hpsaOnly: v })}
      />

      <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
        <span className="text-[var(--color-stone)]">Color by</span>
        <div className="flex rounded-md border border-[var(--color-grid)]">
          <MetricButton
            active={value.metric === "density"}
            onClick={() => onChange({ metric: "density" })}
          >
            Records
          </MetricButton>
          <MetricButton
            active={value.metric === "distance"}
            onClick={() => onChange({ metric: "distance" })}
          >
            Area miles
          </MetricButton>
          <MetricButton
            active={value.metric === "cah-20"}
            onClick={() => onChange({ metric: "cah-20" })}
          >
            CAHs ≥20 mi
          </MetricButton>
        </div>
      </div>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-[var(--color-grid-hi)] text-[var(--color-signal-deep)] focus:ring-[var(--color-signal)]"
      />
      <span className="select-none">{label}</span>
    </label>
  );
}

function MetricButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={
        "px-2 py-1.5 text-xs transition sm:px-3 sm:text-sm " +
        (active
          ? "bg-[var(--color-signal-deep)] text-white"
          : "bg-white text-[var(--color-cool)] hover:bg-[var(--color-panel-hi)]")
      }
    >
      {children}
    </button>
  );
}
