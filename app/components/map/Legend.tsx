"use client";

import type { ChoroplethMetric } from "@/lib/types";
import { legendFor } from "@/lib/color-scale";
import { CAH_DEFINITION, DISTANCE_DEFINITION, RECORD_DEFINITION } from "@/lib/methodology";

const descriptions = {
  density: ["Mapped adult cardiology records per area", RECORD_DEFINITION],
  distance: ["Miles to the nearest mapped cardiology record", DISTANCE_DEFINITION],
  "cah-20": [
    "CAHs ≥20 miles from the nearest mapped cardiology record",
    `Colors show facility counts in each area. ${CAH_DEFINITION}`,
  ],
} as const;

export function Legend({ metric }: { metric: ChoroplethMetric }) {
  const [title, definition] = descriptions[metric];
  return (
    <div className="rounded-md border border-[var(--color-grid)] bg-[var(--color-panel)] p-3 text-sm">
      <p className="mb-2 font-medium text-[var(--color-cool)]">{title}</p>
      <div className="flex flex-wrap gap-3">
        {legendFor(metric).map(({ color, label }) => (
          <div key={label} className="flex items-center gap-2">
            <span
              className="inline-block h-3.5 w-3.5 rounded-sm border border-[var(--color-grid-hi)]"
              style={{ background: color }}
              aria-hidden
            />
            <span>{label}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-[var(--color-cool)]/80">{definition}</p>
    </div>
  );
}
