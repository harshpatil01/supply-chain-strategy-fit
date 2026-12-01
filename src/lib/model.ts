/**
 * Supply Chain Strategy Fit Explorer — transparent heuristic model.
 * Educational only: every coefficient below is an illustrative assumption,
 * not an optimiser, forecast or calibrated real-world estimate.
 * All inputs are 0–100 sliders; all scores are clamped to 0–100.
 */

export type StrategyId = "push" | "pull" | "hybrid";
export type MetricId = "cost" | "inventory" | "responsiveness" | "complexity";

export interface Inputs {
  predictability: number; // demand predictability
  variety: number; // product variety
  leadVariability: number; // supplier lead-time variability
  commonality: number; // component commonality
  tolerance: number; // customer lead-time tolerance
}

export type Scores = Record<MetricId, number>;

export interface StrategyResult {
  id: StrategyId;
  scores: Scores;
  fit: number;
}

export const clamp = (v: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
const n = (v: number) => clamp(v) / 100;
const r = (v: number) => Math.round(clamp(v));

/** Raw heuristic scores. cost, inventory, complexity: higher = more pressure. responsiveness: higher = better. */
export function scoreStrategy(id: StrategyId, i: Inputs): Scores {
  const P = n(i.predictability);
  const V = n(i.variety);
  const L = n(i.leadVariability);
  const C = n(i.commonality);
  switch (id) {
    case "push":
      return {
        cost: r(25 + 35 * (1 - P) + 25 * V),
        inventory: r(30 + 40 * (1 - P) + 20 * V + 10 * L),
        responsiveness: r(90 - 35 * (1 - P) - 20 * V),
        complexity: r(30 + 25 * V + 10 * L),
      };
    case "pull":
      return {
        cost: r(35 + 30 * L + 15 * V),
        inventory: r(15 + 10 * L),
        responsiveness: r(70 - 40 * L - 10 * V),
        complexity: r(35 + 25 * L + 15 * V),
      };
    case "hybrid":
      return {
        cost: r(40 + 20 * (1 - C) + 15 * V * (1 - C) + 10 * L),
        inventory: r(20 + 25 * (1 - C) + 15 * (1 - P)),
        responsiveness: r(55 + 25 * C - 20 * L),
        complexity: r(45 + 20 * (1 - C) + 10 * V),
      };
  }
}

/** Weights. Responsiveness matters more when customers tolerate less waiting. */
export function weights(i: Inputs): Scores {
  const T = n(i.tolerance);
  return { cost: 0.3, inventory: 0.25, responsiveness: 0.15 + 0.3 * (1 - T), complexity: 0.15 };
}

/** Fit index 0–100: weighted average of (100 − pressure) and responsiveness. */
export function fitIndex(s: Scores, i: Inputs): number {
  const w = weights(i);
  const total = w.cost + w.inventory + w.responsiveness + w.complexity;
  const sum =
    w.cost * (100 - s.cost) +
    w.inventory * (100 - s.inventory) +
    w.responsiveness * s.responsiveness +
    w.complexity * (100 - s.complexity);
  return r(sum / total);
}

export const STRATEGIES: StrategyId[] = ["push", "pull", "hybrid"];

export function evaluate(i: Inputs): StrategyResult[] {
  return STRATEGIES.map((id) => {
    const scores = scoreStrategy(id, i);
    return { id, scores, fit: fitIndex(scores, i) };
  });
}

export function bestFit(i: Inputs): StrategyResult {
  const res = evaluate(i);
  return res.reduce((a, b) => (b.fit > a.fit ? b : a), res[0]!);
}

export const SCENARIOS: { id: string; name: string; blurb: string; inputs: Inputs }[] = [
  {
    id: "stable",
    name: "Stable demand",
    blurb: "Predictable volumes, a narrow range and reliable suppliers.",
    inputs: { predictability: 85, variety: 20, leadVariability: 20, commonality: 45, tolerance: 25 },
  },
  {
    id: "volatile",
    name: "Volatile demand",
    blurb: "Hard-to-forecast demand; customers will wait a little for the right unit.",
    inputs: { predictability: 20, variety: 40, leadVariability: 30, commonality: 40, tolerance: 75 },
  },
  {
    id: "variety",
    name: "High-variety mix",
    blurb: "Many configurations built from a shared component platform.",
    inputs: { predictability: 45, variety: 90, leadVariability: 40, commonality: 85, tolerance: 40 },
  },
];

export const STRATEGY_META: Record<StrategyId, { name: string; short: string; idea: string }> = {
  push: {
    name: "Forecast-led push",
    short: "Push",
    idea: "Build finished goods to a forecast and hold them near customers.",
  },
  pull: {
    name: "Order-led pull",
    short: "Pull",
    idea: "Wait for a confirmed order, then source, build and ship.",
  },
  hybrid: {
    name: "Hybrid postponement",
    short: "Hybrid",
    idea: "Stock common components to forecast; configure late, to order.",
  },
};

export const METRIC_META: Record<MetricId, { name: string; better: "lower" | "higher"; drivers: string }> = {
  cost: { name: "Cost pressure", better: "lower", drivers: "Forecast error × variety (push), supplier variability and expediting (pull), low commonality (hybrid)." },
  inventory: { name: "Inventory exposure", better: "lower", drivers: "Low predictability and variety inflate finished stock (push); low commonality inflates component stock (hybrid)." },
  responsiveness: { name: "Responsiveness", better: "higher", drivers: "Stock on hand (push), supplier lead-time variability (pull), commonality enabling fast configuration (hybrid)." },
  complexity: { name: "Operating complexity", better: "lower", drivers: "Variety (all), lead-time variability (push, pull), two-stage coordination and low commonality (hybrid)." },
};

export const INPUT_META: { key: keyof Inputs; name: string; low: string; high: string }[] = [
  { key: "predictability", name: "Demand predictability", low: "Erratic", high: "Steady" },
  { key: "variety", name: "Product variety", low: "Few SKUs", high: "Many configs" },
  { key: "leadVariability", name: "Supplier lead-time variability", low: "Reliable", high: "Unreliable" },
  { key: "commonality", name: "Component commonality", low: "Unique parts", high: "Shared platform" },
  { key: "tolerance", name: "Customer lead-time tolerance", low: "Wants it now", high: "Will wait" },
];

/** Plain-language reasons for the current best fit. */
export function explainFit(i: Inputs): string[] {
  const best = bestFit(i).id;
  const out: string[] = [];
  if (best === "push") {
    if (i.predictability >= 60) out.push("Demand is predictable, so forecast error — and the stock it strands — stays small.");
    if (i.variety <= 40) out.push("Low variety keeps the finished-goods range manageable.");
    if (i.tolerance <= 40) out.push("Customers expect fast delivery, which rewards stock on hand.");
  } else if (best === "pull") {
    if (i.predictability < 50) out.push("Demand is hard to predict, so building ahead risks stranded stock.");
    if (i.tolerance >= 55) out.push("Customers tolerate waiting, so building to order costs little goodwill.");
    if (i.leadVariability <= 40) out.push("Suppliers are fairly reliable, keeping order-to-delivery time in check.");
  } else {
    if (i.commonality >= 60) out.push("High commonality lets a small pool of shared components serve many configurations.");
    if (i.variety >= 60) out.push("High variety makes stocking every finished configuration expensive.");
    if (i.leadVariability >= 35) out.push("Buffering components absorbs supplier lead-time variability before configuration.");
  }
  if (out.length === 0) out.push("No single input dominates; the strategies score closely, so small changes can flip the result.");
  return out;
}
