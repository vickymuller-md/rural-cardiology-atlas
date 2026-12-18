import { readFile } from "node:fs/promises";
import path from "node:path";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { Atlas } from "@/components/Atlas";
import type { CountyIndex } from "@/lib/types";
import { CountyPanel } from "@/components/map/CountyPanel";
import { StatsBar } from "@/components/stats/StatsBar";
import {
  DATASET_LANDING_URL,
  atlasReferences,
  datasetStructuredData,
  softwareStructuredData,
} from "@/lib/dataset-metadata";
import {
  DISTANCE_DEFINITION,
  HPSA_LIMITATION,
  HPSA_SNAPSHOT_LABEL,
  PLACES_LABEL,
  PROVIDER_DEFINITION,
} from "@/lib/methodology";
import { makeCounty, makeSummary } from "./fixtures";

// Keep the URL/filter integration test independent of SVG layout and network access.
vi.mock("@/components/map/CountyMap", () => ({
  CountyMap: ({ counties }: { counties: CountyIndex }) => (
    <div data-testid="visible-areas">{Object.keys(counties).join(",")}</div>
  ),
}));

describe("Atlas map controls", () => {
  it("preserves older links, switches layers and clears a selection excluded by RUCC", async () => {
    const list = [
      makeCounty({ fips: "01991", county: "Adjacent area", rural: true, rucc_2023: 4 }),
      makeCounty({ fips: "01993", county: "Nonadjacent area", rural: true, rucc_2023: 9 }),
      makeCounty({ fips: "01995", county: "Metro area", rucc_2023: 1 }),
    ];
    const index = Object.fromEntries(list.map((area) => [area.fips, area]));
    let query = new URLSearchParams();
    render(
      <NuqsTestingAdapter
        searchParams="?rural=true&metric=density&fips=01991"
        hasMemory
        onUrlUpdate={({ searchParams }) => { query = searchParams; }}
      >
        <Atlas list={list} index={index} />
      </NuqsTestingAdapter>
    );
    expect(screen.getByTestId("visible-areas")).toHaveTextContent(/^01991,01993$/);
    expect(screen.getByRole("heading", { name: "Adjacent area" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Records" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "CAHs ≥20 mi" }));
    await waitFor(() => expect(query.get("metric")).toBe("cah-20"));
    expect(screen.getByText("No mapped CAH")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("RUCC 2023"), { target: { value: "9" } });
    await waitFor(() => expect(query.get("rucc")).toBe("9"));
    expect(query.has("fips")).toBe(false);
    expect(query.has("rural")).toBe(false);
    expect(screen.getByTestId("visible-areas")).toHaveTextContent(/^01993$/);
    expect(screen.queryByRole("heading", { name: "Adjacent area" })).toBeNull();
    fireEvent.click(screen.getByLabelText("Has a mapped CAH"));
    expect(await screen.findByText(/No areas match/)).toBeInTheDocument();
  });
});

describe("coverage exercise", () => {
  it("keeps the exercise separate from area selection and proximity", () => {
    const { rerender } = render(<CountyPanel county={null} onClose={() => undefined} />);
    expect(screen.getByRole("link", { name: "Check coverage by shift" })).toHaveAttribute("href", "/about#local-planning");
    for (const n of [0, 7]) {
      rerender(<CountyPanel county={makeCounty({ n_cardiologists: n })} onClose={() => undefined} />);
      expect(screen.getByText(/Keep local coverage unverified/)).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Plan a handoff exercise" })).toHaveAttribute("href", "/about#local-planning");
    }
  });
});

describe("controlled public labels", () => {
  it("renders authoritative summary percentages directly and uses a facility denominator", () => {
    render(<StatsBar summary={makeSummary()} />);
    expect(screen.getByText("Areas with zero mapped records")).toBeInTheDocument();
    expect(screen.getByText("of 3 (66.7%)")).toBeInTheDocument();
    expect(screen.getByText("66.7% among 3 evaluable in-scope CAHs")).toBeInTheDocument();
    expect(
      screen.getByText("all ages, ACS 2020–2024")
    ).toBeInTheDocument();
  });

  it("distinguishes facility counts, missing CAHs, and individual NPIs", () => {
    const { rerender } = render(
      <CountyPanel county={makeCounty({ n_cah: 2, n_cah_20plus_miles_to_nearest_cardiologist: 1 })}
        onClose={() => undefined} />
    );
    expect(screen.getByText("Mapped individual NPIs")).toBeInTheDocument();
    expect(screen.getByText(/Several records can share an address/)).toBeInTheDocument();
    expect(screen.getByText(/no clinical or regulatory significance/)).toBeInTheDocument();
    expect(screen.getByText("1 of 2")).toBeInTheDocument();
    rerender(<CountyPanel county={makeCounty()} onClose={() => undefined} />);
    const label = screen.getByText("CAHs ≥20 mi from nearest mapped record");
    expect(within(label.parentElement as HTMLElement).getByText("—")).toBeInTheDocument();
  });

  it("renders a null CHD prevalence as unavailable with the correct semantic label", () => {
    render(<CountyPanel county={makeCounty()} onClose={() => undefined} />);
    const label = screen.getByText("Adult CHD prevalence (age-adjusted %)");
    expect(within(label.parentElement as HTMLElement).getByText("—")).toBeInTheDocument();
    expect(screen.getByText(/not road distance or travel time/i)).toBeInTheDocument();
  });

  it("renders the actual Connecticut planning-region FIPS as an area without appending County", () => {
    render(
      <CountyPanel
        county={makeCounty({
          fips: "09110",
          state: "CT",
          county: "Capitol Planning Region",
        })}
        onClose={() => undefined}
      />
    );
    expect(screen.getByText("FIPS 09110")).toBeInTheDocument();
    expect(screen.getByText("Capitol Planning Region")).toBeInTheDocument();
    expect(screen.queryByText(/Capitol Planning Region County/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close area details" })).toBeInTheDocument();
  });

  it("contains no county-only label on the key UI and OG surfaces", async () => {
    const relativeFiles = [
      "app/layout.tsx",
      "app/page.tsx",
      "app/not-found.tsx",
      "app/county/[fips]/page.tsx",
      "components/stats/StatsBar.tsx",
      "components/map/CountyPanel.tsx",
      "components/map/Legend.tsx",
      "components/map/CountyMap.tsx",
      "lib/og-copy.ts",
    ];
    const forbidden = [
      /county-level/i,
      /county report/i,
      /counties with zero/i,
      /rural counties/i,
      /per county/i,
      /county not found/i,
      /click any county/i,
    ];
    const hits: string[] = [];
    for (const relative of relativeFiles) {
      const source = await readFile(path.join(process.cwd(), relative), "utf8");
      for (const pattern of forbidden) if (pattern.test(source)) hits.push(`${relative}: ${pattern}`);
    }
    expect(hits).toEqual([]);
  });

  it("freezes provider, distance, and PLACES claim language", () => {
    expect(PROVIDER_DEFINITION).toContain("active NPI record");
    expect(PROVIDER_DEFINITION).toContain("primary adult-cardiology taxonomy");
    expect(DISTANCE_DEFINITION).toContain("not road distance or travel time");
    expect(PLACES_LABEL).toContain("age-adjusted prevalence of coronary heart disease");
    expect(PLACES_LABEL).toContain("2023 (%)");
    expect(HPSA_SNAPSHOT_LABEL).toContain("daily HRSA");
    expect(HPSA_SNAPSHOT_LABEL).toContain("July 10, 2026");
    expect(HPSA_SNAPSHOT_LABEL).not.toMatch(/Q3|quarter/i);
    expect(HPSA_LIMITATION).toContain("not a cardiology shortage designation");
  });

  it("identifies the HRSA daily snapshot and forbids a Q3 detailed-file claim", async () => {
    const publicSources = await Promise.all(
      ["app/about/page.tsx", "lib/methodology.ts"].map((relative) =>
        readFile(path.join(process.cwd(), relative), "utf8")
      )
    );
    expect(publicSources.join("\n")).toContain("HPSA_SNAPSHOT_LABEL");
    expect(HPSA_SNAPSHOT_LABEL).toBe(
      "Official daily HRSA primary-care HPSA warehouse snapshot captured July 10, 2026"
    );
    expect(publicSources.join("\n")).not.toMatch(/Q3 FY2026|quarterly HRSA|Q3 detailed/i);
  });

  it("publishes a Google Dataset-compatible identity and downloadable release", () => {
    expect(datasetStructuredData["@context"]).toBe("https://schema.org");
    expect(datasetStructuredData["@type"]).toBe("Dataset");
    expect(datasetStructuredData.url).toBe(DATASET_LANDING_URL);
    expect(datasetStructuredData.description.length).toBeGreaterThanOrEqual(50);
    expect(datasetStructuredData.identifier).toContain(
      "https://doi.org/10.5281/zenodo.21323595"
    );
    expect(datasetStructuredData.identifier).toContain("RRID:SCR_028847");
    expect(datasetStructuredData.sameAs).toContain(
      "https://www.ruralhealthinfo.org/resources/28561"
    );
    expect(datasetStructuredData.creator.sameAs).toBe(
      "https://orcid.org/0009-0009-1099-5690"
    );
    expect(datasetStructuredData.distribution).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          "@type": "DataDownload",
          contentUrl: "https://atlas.heartlandprotocol.org/data/counties.json",
          encodingFormat: "application/json",
        }),
      ])
    );
  });

  it("keeps the software, frozen data, release series and original preprint distinct", () => {
    expect(softwareStructuredData.version).toBe("0.3.0");
    expect(softwareStructuredData.datePublished).toBe("2026-12-18");
    expect(softwareStructuredData.identifier).toBe("https://doi.org/10.5281/zenodo.25369928");
    expect(softwareStructuredData.isPartOf.identifier).toBe("https://doi.org/10.5281/zenodo.19634990");
    expect(softwareStructuredData.citation).toBe("https://doi.org/10.20944/preprints202611.2726.v1");
    expect(softwareStructuredData.isBasedOn["@id"]).toBe(datasetStructuredData["@id"]);
    expect(datasetStructuredData.version).toBe("0.2.0");
    expect(datasetStructuredData.datePublished).toBe("2026-07-12");
    expect(datasetStructuredData.sameAs).not.toContain(atlasReferences.software);
    expect(datasetStructuredData.sameAs).not.toContain(atlasReferences.concept);
    const files = "https://zenodo.org/records/25369928/files/";
    expect(atlasReferences.figure).toBe(files + "Figure_2_CAH_proximity.pdf?download=1");
    expect(atlasReferences.checks).toBe(files + "Atlas-v0.3.0-table-checks.zip?download=1");
    expect(atlasReferences.instructions).toBe(files + "START_HERE.txt?download=1");
  });

  it("wires the canonical dataset page and county pages into the sitemap", async () => {
    const [aboutSource, sitemapSource] = await Promise.all(
      ["app/about/page.tsx", "app/sitemap.ts"].map((relative) =>
        readFile(path.join(process.cwd(), relative), "utf8")
      )
    );
    expect(aboutSource).toContain('type="application/ld+json"');
    expect(aboutSource).toContain("datasetStructuredData");
    expect(aboutSource).toContain("softwareStructuredData");
    expect(sitemapSource).toContain("SOFTWARE_RELEASE_DATE");
    expect(sitemapSource).toContain("DATASET_LANDING_URL");
    expect(sitemapSource).toContain("/county/${county.fips}");
  });
});
