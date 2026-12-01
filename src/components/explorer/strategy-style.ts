import type { StrategyId } from "@/lib/model";

export const STRATEGY_CLASS: Record<StrategyId, { bg: string; text: string; border: string }> = {
  push: { bg: "bg-push", text: "text-push", border: "border-push" },
  pull: { bg: "bg-pull", text: "text-pull", border: "border-pull" },
  hybrid: { bg: "bg-hybrid", text: "text-hybrid", border: "border-hybrid" },
};
