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

/** User-set importance per outcome, 0–100. 50 = neutral (base weight unchanged). */
export type Importance = Scores;
export const DEFAULT_IMPORTANCE: Importance = {
  cost: 50,
  inventory: 50,
  responsiveness: 50,
  complexity: 50,
};

/**
 * Weights. Base weights, with responsiveness mattering more when customers tolerate less waiting,
 * each multiplied by importance ÷ 50. If every importance is 0, the base weights are used.
 */
export function weights(i: Inputs, imp: Importance = DEFAULT_IMPORTANCE): Scores {
  const T = n(i.tolerance);
  const base: Scores = {
    cost: 0.3,
    inventory: 0.25,
    responsiveness: 0.15 + 0.3 * (1 - T),
    complexity: 0.15,
  };
  const m = (k: MetricId) => clamp(imp[k]) / 50;
  if (METRICS.every((k) => m(k) === 0)) return base;
  return {
    cost: base.cost * m("cost"),
    inventory: base.inventory * m("inventory"),
    responsiveness: base.responsiveness * m("responsiveness"),
    complexity: base.complexity * m("complexity"),
  };
}

export const METRICS: MetricId[] = ["cost", "inventory", "responsiveness", "complexity"];

/** Fit index 0–100: weighted average of (100 − pressure) and responsiveness. */
export function fitIndex(s: Scores, i: Inputs, imp: Importance = DEFAULT_IMPORTANCE): number {
  const w = weights(i, imp);
  const total = w.cost + w.inventory + w.responsiveness + w.complexity;
  const sum =
    w.cost * (100 - s.cost) +
    w.inventory * (100 - s.inventory) +
    w.responsiveness * s.responsiveness +
    w.complexity * (100 - s.complexity);
  return r(sum / total);
}

export const STRATEGIES: StrategyId[] = ["push", "pull", "hybrid"];

export function evaluate(i: Inputs, imp: Importance = DEFAULT_IMPORTANCE): StrategyResult[] {
  return STRATEGIES.map((id) => {
    const scores = scoreStrategy(id, i);
    return { id, scores, fit: fitIndex(scores, i, imp) };
  });
}

export function bestFit(i: Inputs, imp: Importance = DEFAULT_IMPORTANCE): StrategyResult {
  const res = evaluate(i, imp);
  return res.reduce((a, b) => (b.fit > a.fit ? b : a), res[0]!);
}

export const SCENARIOS: { id: string; name: string; blurb: string; inputs: Inputs }[] = [
  {
    id: "stable",
    name: "Stable demand",
    blurb: "Predictable volumes, a narrow range and reliable suppliers.",
    inputs: {
      predictability: 85,
      variety: 20,
      leadVariability: 20,
      commonality: 45,
      tolerance: 25,
    },
  },
  {
    id: "volatile",
    name: "Volatile demand",
    blurb: "Hard-to-forecast demand; customers will wait a little for the right unit.",
    inputs: {
      predictability: 20,
      variety: 40,
      leadVariability: 30,
      commonality: 40,
      tolerance: 75,
    },
  },
  {
    id: "variety",
    name: "High-variety mix",
    blurb: "Many configurations built from a shared component platform.",
    inputs: {
      predictability: 45,
      variety: 90,
      leadVariability: 40,
      commonality: 85,
      tolerance: 40,
    },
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

export const METRIC_META: Record<
  MetricId,
  { name: string; better: "lower" | "higher"; drivers: string }
> = {
  cost: {
    name: "Cost pressure",
    better: "lower",
    drivers:
      "Forecast error × variety (push), supplier variability and expediting (pull), low commonality (hybrid).",
  },
  inventory: {
    name: "Inventory exposure",
    better: "lower",
    drivers:
      "Low predictability and variety inflate finished stock (push); low commonality inflates component stock (hybrid).",
  },
  responsiveness: {
    name: "Responsiveness",
    better: "higher",
    drivers:
      "Stock on hand (push), supplier lead-time variability (pull), commonality enabling fast configuration (hybrid).",
  },
  complexity: {
    name: "Operating complexity",
    better: "lower",
    drivers:
      "Variety (all), lead-time variability (push, pull), two-stage coordination and low commonality (hybrid).",
  },
};

export const INPUT_META: { key: keyof Inputs; name: string; low: string; high: string }[] = [
  { key: "predictability", name: "Demand predictability", low: "Erratic", high: "Steady" },
  { key: "variety", name: "Product variety", low: "Few SKUs", high: "Many configs" },
  {
    key: "leadVariability",
    name: "Supplier lead-time variability",
    low: "Reliable",
    high: "Unreliable",
  },
  {
    key: "commonality",
    name: "Component commonality",
    low: "Unique parts",
    high: "Shared platform",
  },
  {
    key: "tolerance",
    name: "Customer lead-time tolerance",
    low: "Wants it now",
    high: "Will wait",
  },
];

/** Plain-language reasons for the current best fit. */
export function explainFit(i: Inputs, imp: Importance = DEFAULT_IMPORTANCE): string[] {
  const best = bestFit(i, imp).id;
  const out: string[] = [];
  if (best === "push") {
    if (i.predictability >= 60)
      out.push(
        "Demand is predictable, so forecast error — and the stock it strands — stays small.",
      );
    if (i.variety <= 40) out.push("Low variety keeps the finished-goods range manageable.");
    if (i.tolerance <= 40) out.push("Customers expect fast delivery, which rewards stock on hand.");
  } else if (best === "pull") {
    if (i.predictability < 50)
      out.push("Demand is hard to predict, so building ahead risks stranded stock.");
    if (i.tolerance >= 55)
      out.push("Customers tolerate waiting, so building to order costs little goodwill.");
    if (i.leadVariability <= 40)
      out.push("Suppliers are fairly reliable, keeping order-to-delivery time in check.");
  } else {
    if (i.commonality >= 60)
      out.push(
        "High commonality lets a small pool of shared components serve many configurations.",
      );
    if (i.variety >= 60)
      out.push("High variety makes stocking every finished configuration expensive.");
    if (i.leadVariability >= 35)
      out.push("Buffering components absorbs supplier lead-time variability before configuration.");
  }
  if (out.length === 0)
    out.push(
      "No single input dominates; the strategies score closely, so small changes can flip the result.",
    );
  return out;
}

/** Score keys that the inputs move (tolerance only changes the responsiveness weight). */
export const SCORE_INPUTS: (keyof Inputs)[] = [
  "predictability",
  "variety",
  "leadVariability",
  "commonality",
];

/**
 * Sensitivity: change in each score when one input moves from 0 to 100,
 * holding the other inputs at their current values (captures the V·(1−C) interaction).
 */
export function sensitivity(id: StrategyId, i: Inputs): Record<keyof Inputs, Scores> {
  const out = {} as Record<keyof Inputs, Scores>;
  for (const k of [...SCORE_INPUTS, "tolerance"] as (keyof Inputs)[]) {
    const hi = scoreStrategy(id, { ...i, [k]: 100 });
    const lo = scoreStrategy(id, { ...i, [k]: 0 });
    out[k] = {
      cost: hi.cost - lo.cost,
      inventory: hi.inventory - lo.inventory,
      responsiveness: hi.responsiveness - lo.responsiveness,
      complexity: hi.complexity - lo.complexity,
    };
  }
  return out;
}

/* ---------- Decoupling point ---------- */

export const STAGES = [
  "Supplier",
  "Components",
  "Configuration",
  "Distribution",
  "Customer",
] as const;
/** Stage index where stock is held to forecast for each archetype. */
export const DECOUPLE: Record<StrategyId, number> = { push: 3, pull: 0, hybrid: 1 };

/** Archetype whose stock position is closest to a decoupling stage: 0 → pull, 1–2 → hybrid, 3–4 → push. */
export function archetypeAt(d: number): StrategyId {
  return d <= 0 ? "pull" : d <= 2 ? "hybrid" : "push";
}

export interface DecouplingInsight {
  stage: number;
  archetype: StrategyId;
  /** Stages built to forecast, before the stock point. */
  forecastStages: number;
  /** Stages run after a customer order arrives. */
  orderStages: number;
  stockForm: "upstream" | "midstream" | "downstream";
  /** Relative customer wait, 0–100: 5 + (4 − d)·(15 + 10L). */
  leadTime: number;
  /** Inventory exposure of the nearest archetype. */
  inventory: number;
  responsiveness: number;
}

export function decouplingInsight(d: number, i: Inputs): DecouplingInsight {
  const stage = Math.round(clamp(d, 0, 4));
  const archetype = archetypeAt(stage);
  const s = scoreStrategy(archetype, i);
  return {
    stage,
    archetype,
    forecastStages: stage,
    orderStages: 4 - stage,
    stockForm: stage <= 1 ? "upstream" : stage === 2 ? "midstream" : "downstream",
    leadTime: r(5 + (4 - stage) * (15 + 10 * n(i.leadVariability))),
    inventory: s.inventory,
    responsiveness: s.responsiveness,
  };
}

/* ---------- Key takeaway ---------- */

const DESCRIPTOR: Record<keyof Inputs, [string, string]> = {
  predictability: ["erratic demand", "predictable demand"],
  variety: ["a narrow product range", "high product variety"],
  leadVariability: ["reliable suppliers", "unreliable supplier lead times"],
  commonality: ["few shared parts", "high component commonality"],
  tolerance: ["impatient customers", "customers willing to wait"],
};

/** One-sentence takeaway: the two most extreme inputs, the winner, its margin and the main reason. */
export function keyTakeaway(i: Inputs, imp: Importance = DEFAULT_IMPORTANCE): string {
  const res = [...evaluate(i, imp)].sort((a, b) => b.fit - a.fit);
  const [top, second] = [res[0]!, res[1]!];
  const keys = (Object.keys(DESCRIPTOR) as (keyof Inputs)[])
    .filter((k) => Math.abs(i[k] - 50) >= 15)
    .sort((a, b) => Math.abs(i[b] - 50) - Math.abs(i[a] - 50))
    .slice(0, 2);
  const lead = keys.length
    ? `With ${keys.map((k) => DESCRIPTOR[k][i[k] > 50 ? 1 : 0]).join(" and ")}`
    : "With balanced inputs";
  const reason = explainFit(i, imp)[0]!;
  const why = reason.charAt(0).toLowerCase() + reason.slice(1).replace(/\.$/, "");
  const margin = top.fit - second.fit;
  const gap =
    margin <= 2
      ? `only narrowly ahead of ${STRATEGY_META[second.id].short.toLowerCase()}, ${top.fit} vs ${second.fit}`
      : `${top.fit} vs ${second.fit} for ${STRATEGY_META[second.id].short.toLowerCase()}`;
  return `${lead}, ${STRATEGY_META[top.id].name.toLowerCase()} scores best (${gap}) because ${why}.`;
}

// Match the five-point increments available in the scenario controls.
export function stressTest(inputs: Inputs, importance: Importance, axis: keyof Inputs) {
  return Array.from({ length: 21 }, (_, index) => {
    const value = index * 5;
    const routes = evaluate({ ...inputs, [axis]: value }, importance);
    const highest = Math.max(...routes.map((route) => route.fit));
    const leaders = routes.filter((route) => route.fit === highest).map((route) => route.id);
    return { value, routes, leaders };
  });
}

export function stressCsv(inputs: Inputs, importance: Importance, axis: keyof Inputs) {
  const rows = stressTest(inputs, importance, axis);
  const data = [
    [
      ...INPUT_META.map((x) => x.key),
      ...METRICS.map((m) => m + "Importance"),
      ...STRATEGIES,
      "Leaders",
    ],
    ...rows.map((row) => [
      ...INPUT_META.map((x) => (x.key === axis ? row.value : inputs[x.key])),
      ...METRICS.map((m) => importance[m]),
      ...row.routes.map((x) => x.fit),
      row.leaders.map((id) => STRATEGY_META[id].short).join(" + "),
    ]),
  ];
  return data.map((row) => row.join(",")).join("\r\n");
}
