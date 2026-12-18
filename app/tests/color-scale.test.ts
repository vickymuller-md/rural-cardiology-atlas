import { describe, it, expect } from "vitest";
import { colorFor, legendFor } from "@/lib/color-scale";
import { makeCounty as county } from "./fixtures";

describe("color-scale — density metric", () => {
  it("returns the critical color for zero qualifying providers", () => {
    expect(colorFor(county({ n_cardiologists: 0 }), "density")).toContain("choro-0");
  });

  it("bins 1-2 cardiologists into the second bucket", () => {
    expect(colorFor(county({ n_cardiologists: 1 }), "density")).toContain("choro-1");
    expect(colorFor(county({ n_cardiologists: 2 }), "density")).toContain("choro-1");
  });

  it("bins 3-4 cardiologists into the middle bucket", () => {
    expect(colorFor(county({ n_cardiologists: 3 }), "density")).toContain("choro-2");
    expect(colorFor(county({ n_cardiologists: 4 }), "density")).toContain("choro-2");
  });

  it("bins 5+ into the signal color", () => {
    expect(colorFor(county({ n_cardiologists: 5 }), "density")).toContain("choro-4");
    expect(colorFor(county({ n_cardiologists: 50 }), "density")).toContain("choro-4");
  });
});

describe("color-scale — distance metric", () => {
  it("colors short distances green", () => {
    expect(colorFor(county({ miles_to_nearest_cardiologist: 5 }), "distance")).toContain("choro-4");
  });

  it("colors very long distances critical red", () => {
    expect(colorFor(county({ miles_to_nearest_cardiologist: 150 }), "distance")).toContain("choro-0");
  });

  it("returns the missing color when distance is null", () => {
    expect(
      colorFor(county({ miles_to_nearest_cardiologist: null }), "distance")
    ).toContain("grid");
  });
});

describe("CAH proximity layer", () => {
  it("uses precomputed facility counts, independently of area distance", () => {
    const colors = legendFor("cah-20").map((item) => item.color);
    expect(new Set(colors).size).toBe(4);
    expect(colorFor(county({ n_cah: 0 }), "cah-20")).toBe(colors[0]);
    expect(colorFor(county({ n_cah: 1, miles_to_nearest_cardiologist: 100 }), "cah-20")).toBe(colors[1]);
    for (const n of [1, 2, 3, 4]) {
      const area = county({
        n_cah: n,
        n_cah_20plus_miles_to_nearest_cardiologist: n,
        miles_to_nearest_cardiologist: 0,
      });
      expect(colorFor(area, "cah-20")).toBe(colors[n === 1 ? 2 : 3]);
    }
  });
});

describe("legendFor", () => {
  it("returns 4 buckets for density", () => {
    expect(legendFor("density")).toHaveLength(4);
  });

  it("returns 5 buckets for distance", () => {
    expect(legendFor("distance")).toHaveLength(5);
  });
});
