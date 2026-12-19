import { describe, expect, it } from "vitest";
import {
  stressCsv,
  stressTest,
  bestFit,
  decouplingInsight,
  DEFAULT_IMPORTANCE,
  evaluate,
  fitIndex,
  keyTakeaway,
  scoreStrategy,
  sensitivity,
  SCENARIOS,
  type Inputs,
} from "@/lib/model";

const base: Inputs = {
  predictability: 50,
  variety: 50,
  leadVariability: 50,
  commonality: 50,
  tolerance: 50,
};
const scenario = (id: string) => SCENARIOS.find((s) => s.id === id)!.inputs;

describe("heuristic model", () => {
  it("keeps every score and fit within 0–100 at the extremes", () => {
    for (const v of [0, 100]) {
      const i: Inputs = {
        predictability: v,
        variety: v,
        leadVariability: v,
        commonality: v,
        tolerance: v,
      };
      for (const r of evaluate(i)) {
        for (const s of Object.values(r.scores)) {
          expect(s).toBeGreaterThanOrEqual(0);
          expect(s).toBeLessThanOrEqual(100);
        }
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
    expect(fitIndex(s, { ...base, tolerance: 0 })).toBeGreaterThan(
      fitIndex(s, { ...base, tolerance: 100 }),
    );
  });

  it("scenario presets favour the archetype each is designed to illustrate", () => {
    expect(bestFit(scenario("stable")).id).toBe("push");
    expect(bestFit(scenario("volatile")).id).toBe("pull");
    expect(bestFit(scenario("variety")).id).toBe("hybrid");
  });

  it("neutral importance leaves the fit unchanged; zeroing other outcomes ranks on that outcome alone", () => {
    const s = { cost: 40, inventory: 30, responsiveness: 70, complexity: 50 };
    expect(fitIndex(s, base, DEFAULT_IMPORTANCE)).toBe(fitIndex(s, base));
    const only = { cost: 0, inventory: 0, responsiveness: 100, complexity: 0 };
    const top = bestFit(base, only);
    const maxResp = Math.max(...evaluate(base).map((r) => r.scores.responsiveness));
    expect(top.scores.responsiveness).toBe(maxResp);
  });

  it("sensitivity reports the formula slope, e.g. push inventory −40 per unit of predictability", () => {
    expect(sensitivity("push", base).predictability.inventory).toBe(-40);
    expect(sensitivity("pull", base).leadVariability.responsiveness).toBe(-40);
  });

  it("moving the decoupling point downstream shortens customer lead time", () => {
    expect(decouplingInsight(0, base).leadTime).toBe(85); // 5 + 4·(15 + 5)
    expect(decouplingInsight(4, base).leadTime).toBe(5);
    expect(decouplingInsight(1, base).archetype).toBe("hybrid");
  });

  it("key takeaway names the current best route", () => {
    expect(keyTakeaway(scenario("variety"))).toMatch(/hybrid postponement scores best/);
  });
});

describe("Strategy stress test", () => {
  it("shows a tie and a change of leader under stable demand", () => {
    const rows = stressTest(scenario("stable"), DEFAULT_IMPORTANCE, "predictability");
    expect(rows).toHaveLength(21);
    expect(rows[17]?.leaders).toEqual(["push"]);
    expect(rows[14]?.leaders).toEqual(["push", "pull"]);
    expect(rows[13]?.leaders).toEqual(["pull"]);
  });
  it("preserves priorities and the other inputs at both endpoints", () => {
    const importance = { ...DEFAULT_IMPORTANCE, cost: 0 };
    const rows = stressTest(base, importance, "variety");
    for (const value of [0, 100]) {
      expect(rows[value / 5]?.routes).toEqual(evaluate({ ...base, variety: value }, importance));
    }
    expect(base.variety).toBe(50);
  });
});

it("exports 21 scenarios including the stable demand crossover", () => {
  const lines = stressCsv(scenario("stable"), DEFAULT_IMPORTANCE, "predictability").split("\r\n");
  expect(lines).toHaveLength(22);
  expect(lines[14]).toMatch(/^65,.*Pull$/);
  expect(lines[15]).toMatch(/^70,.*,64,64,54,Push \+ Pull$/);
});
