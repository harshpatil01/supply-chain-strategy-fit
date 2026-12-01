import { describe, expect, it } from "vitest";
import { bestFit, evaluate, fitIndex, scoreStrategy, SCENARIOS, type Inputs } from "@/lib/model";

const base: Inputs = { predictability: 50, variety: 50, leadVariability: 50, commonality: 50, tolerance: 50 };
const scenario = (id: string) => SCENARIOS.find((s) => s.id === id)!.inputs;

describe("heuristic model", () => {
  it("keeps every score and fit within 0–100 at the extremes", () => {
    for (const v of [0, 100]) {
      const i: Inputs = { predictability: v, variety: v, leadVariability: v, commonality: v, tolerance: v };
      for (const r of evaluate(i)) {
        for (const s of Object.values(r.scores)) expect(s).toBeGreaterThanOrEqual(0), expect(s).toBeLessThanOrEqual(100);
        expect(r.fit).toBeGreaterThanOrEqual(0);
        expect(r.fit).toBeLessThanOrEqual(100);
      }
    }
  });

  it("push inventory exposure rises as demand predictability falls", () => {
    const hi = scoreStrategy("push", { ...base, predictability: 90 }).inventory;
    const lo = scoreStrategy("push", { ...base, predictability: 10 }).inventory;
    expect(lo).toBeGreaterThan(hi);
  });

  it("pull responsiveness falls as supplier lead-time variability rises", () => {
    const reliable = scoreStrategy("pull", { ...base, leadVariability: 10 }).responsiveness;
    const unreliable = scoreStrategy("pull", { ...base, leadVariability: 90 }).responsiveness;
    expect(unreliable).toBeLessThan(reliable);
  });

  it("hybrid inventory exposure falls as component commonality rises", () => {
    const low = scoreStrategy("hybrid", { ...base, commonality: 10 }).inventory;
    const high = scoreStrategy("hybrid", { ...base, commonality: 90 }).inventory;
    expect(high).toBeLessThan(low);
  });

  it("lower customer tolerance raises the weight of responsiveness in fit", () => {
    const s = { cost: 50, inventory: 50, responsiveness: 90, complexity: 50 };
    expect(fitIndex(s, { ...base, tolerance: 0 })).toBeGreaterThan(fitIndex(s, { ...base, tolerance: 100 }));
  });

  it("scenario presets favour the archetype each is designed to illustrate", () => {
    expect(bestFit(scenario("stable")).id).toBe("push");
    expect(bestFit(scenario("volatile")).id).toBe("pull");
    expect(bestFit(scenario("variety")).id).toBe("hybrid");
  });
});
