import { useRef, type KeyboardEvent } from "react";
import { STRATEGIES, STRATEGY_META, type StrategyId, type StrategyResult } from "@/lib/model";
import { cn } from "@/lib/utils";
import { STRATEGY_CLASS } from "./strategy-style";

interface Props {
  results: StrategyResult[];
  bestId: StrategyId;
  selected: StrategyId;
  onSelect: (s: StrategyId) => void;
}

/** Route-selection rail: one radio group, arrow keys move between routes. */
export function RouteRail({ results, bestId, selected, onSelect }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + STRATEGIES.length) % STRATEGIES.length;
    onSelect(STRATEGIES[next]!);
    refs.current[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-label="Strategy route shown in the diagram" className="grid border-t-2 rule-strong md:grid-cols-3">
      {STRATEGIES.map((id, i) => {
        const r = results.find((x) => x.id === id)!;
        const on = selected === id;
        return (
          <button
            key={id}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onSelect(id)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              "group relative grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b px-1 py-4 text-left transition-colors md:border-b-0 md:px-4 md:first:pl-0",
              i > 0 && "md:border-l",
              on ? "bg-card" : "hover:bg-card/60",
            )}
          >
            <span aria-hidden className={cn("absolute inset-x-0 -top-[2px] h-1 transition-opacity", STRATEGY_CLASS[id].bg, on ? "opacity-100" : "opacity-0")} />
            <span className="min-w-0">
              <span className="marker-num">Route {String(i + 1).padStart(2, "0")}{id === bestId && " · highest heuristic fit"}</span>
              <span className="mt-1 block font-display text-2xl leading-tight">{STRATEGY_META[id].name}</span>
              <span className="mt-1 block text-sm text-muted-foreground">{STRATEGY_META[id].idea}</span>
            </span>
            <span className="shrink-0 text-right">
              <span className={cn("block font-display text-4xl font-light tabular-nums", on && STRATEGY_CLASS[id].text)}>{r.fit}</span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">fit index</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
