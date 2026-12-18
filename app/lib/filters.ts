import type { ChoroplethMetric, County } from "./types";

// USDA ERS 2023 Rural-Urban Continuum Codes. Adjacency combines border and
// commuting criteria. The size bands refer to different populations by group.
export const RUCC_OPTIONS = [
  ["metro", "Metro (1–3)"],
  ["nonmetro", "Nonmetro (4–9)"],
  ["adjacent", "Nonmetro, adjacent (4, 6, 8)"],
  ["nonadjacent", "Nonmetro, nonadjacent (5, 7, 9)"],
  ["1", "1 · Metro area ≥1 million"],
  ["2", "2 · Metro area 250,000–999,999"],
  ["3", "3 · Metro area <250,000"],
  ["4", "4 · Urban ≥20,000, adjacent"],
  ["5", "5 · Urban ≥20,000, nonadjacent"],
  ["6", "6 · Urban 5,000–19,999, adjacent"],
  ["7", "7 · Urban 5,000–19,999, nonadjacent"],
  ["8", "8 · Urban <5,000, adjacent"],
  ["9", "9 · Urban <5,000, nonadjacent"],
] as const;

export type RuccFilter = (typeof RUCC_OPTIONS)[number][0];

export interface FilterState {
  state: string | null;
  rucc: RuccFilter | null;
  cahOnly: boolean;
  hpsaOnly: boolean;
  metric: ChoroplethMetric;
  selected: string | null;
}

export const DEFAULT_FILTERS: FilterState = {
  state: null,
  rucc: null,
  cahOnly: false,
  hpsaOnly: false,
  metric: "density",
  selected: null,
};

export function ruccLabel(code: number): string {
  if (code <= 3) return `${code} · Metro`;
  return `${code} · Nonmetro, ${code % 2 === 0 ? "adjacent" : "nonadjacent"}`;
}

function matchesRucc(code: number, filter: RuccFilter | null): boolean {
  switch (filter) {
    case null: return true;
    case "metro": return code <= 3;
    case "nonmetro": return code >= 4;
    case "adjacent": return [4, 6, 8].includes(code);
    case "nonadjacent": return [5, 7, 9].includes(code);
    default: return code === Number(filter);
  }
}

export function applyFilters(list: County[], f: FilterState): County[] {
  return list.filter((c) => {
    if (f.state && c.state !== f.state) return false;
    if (!matchesRucc(c.rucc_2023, f.rucc)) return false;
    if (f.cahOnly && c.n_cah === 0) return false;
    if (f.hpsaOnly && !c.hpsa_primary_care) return false;
    return true;
  });
}
