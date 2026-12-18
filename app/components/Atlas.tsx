"use client";

import { useMemo } from "react";
import { parseAsBoolean, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { METRICS, type County, type CountyIndex } from "@/lib/types";
import { applyFilters, RUCC_OPTIONS, type FilterState } from "@/lib/filters";
import { ALL_STATE_ABBRS } from "@/lib/fips";
import { CountyMap } from "./map/CountyMap";
import { CountyPanel } from "./map/CountyPanel";
import { Legend } from "./map/Legend";
import { FilterBar } from "./filters/FilterBar";

interface Props {
  list: County[];
  index: CountyIndex;
}

const metricParser = parseAsStringLiteral(METRICS).withDefault("density");
const ruccParser = parseAsStringLiteral(RUCC_OPTIONS.map(([key]) => key));

export function Atlas({ list, index }: Props) {
  const analyticalFips = useMemo(() => list.map((county) => county.fips), [list]);
  const [q, setQ] = useQueryStates(
    {
      state: parseAsString,
      rural: parseAsBoolean.withDefault(false), // Compatibility with ?rural=true.
      rucc: ruccParser,
      cah: parseAsBoolean.withDefault(false),
      hpsa: parseAsBoolean.withDefault(false),
      metric: metricParser,
      fips: parseAsString,
    },
    { history: "replace", shallow: true }
  );

  const filters = useMemo<FilterState>(() => ({
    state: q.state && ALL_STATE_ABBRS.includes(q.state) ? q.state : null,
    rucc: q.rucc ?? (q.rural ? "nonmetro" : null),
    cahOnly: q.cah,
    hpsaOnly: q.hpsa,
    metric: q.metric,
    selected: q.fips && /^[0-9]{5}$/.test(q.fips) ? q.fips : null,
  }), [q]);

  const patch = (p: Partial<FilterState>) => {
    const next = { ...filters, ...p };
    const selected = next.selected ? index[next.selected] : null;
    setQ({
      state: next.state,
      rural: null,
      rucc: next.rucc,
      cah: next.cahOnly,
      hpsa: next.hpsaOnly,
      metric: next.metric,
      fips: selected && applyFilters([selected], next).length ? selected.fips : null,
    });
  };

  const visible = useMemo(() => applyFilters(list, filters), [list, filters]);
  const visibleIndex: CountyIndex = useMemo(
    () => Object.fromEntries(visible.map((c) => [c.fips, c])),
    [visible]
  );
  const selected = filters.selected ? visibleIndex[filters.selected] ?? null : null;

  return (
    <div className="flex flex-col gap-4">
      <FilterBar value={filters} onChange={patch} />
      <p role="status" className="text-sm text-[var(--color-cool)]/80">
        {visible.length === 0
          ? "No areas match. Change the state or filters to broaden the selection."
          : `${visible.length.toLocaleString("en-US")} of ${list.length.toLocaleString("en-US")} areas shown. Filters do not change the nationwide search for the nearest record.`}
      </p>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-3">
          <CountyMap
            counties={visibleIndex}
            metric={filters.metric}
            stateFilter={filters.state}
            selectedFips={selected?.fips ?? null}
            onSelect={(fips) => patch({ selected: fips })}
            analyticalFips={analyticalFips}
          />
          <Legend metric={filters.metric} />
        </div>
        <CountyPanel county={selected} onClose={() => patch({ selected: null })} />
      </div>
    </div>
  );
}
