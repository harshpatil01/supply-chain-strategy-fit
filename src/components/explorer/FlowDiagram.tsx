import { Pause, Play } from "lucide-react";
import { STRATEGY_META, type StrategyId } from "@/lib/model";
import { cn } from "@/lib/utils";
import { STRATEGY_CLASS } from "./strategy-style";

const STAGES = ["Supplier", "Components", "Assembly / configuration", "Distribution", "Customer"];

/** Index of the stage where stock is held to forecast (decoupling point). */
const DECOUPLE: Record<StrategyId, number> = { push: 3, pull: 0, hybrid: 1 };

const CAPTION: Record<StrategyId, string> = {
  push: "A forecast drives production forward; finished goods wait in distribution until a customer buys.",
  pull: "A customer order travels upstream first; material moves only after the order is confirmed.",
  hybrid: "Common components are stocked to forecast; the customer order triggers late-stage configuration.",
};

interface Props {
  strategy: StrategyId;
  onStrategy: (s: StrategyId) => void;
  playing: boolean;
  onTogglePlay: () => void;
}

export function FlowDiagram({ strategy, onStrategy, playing, onTogglePlay }: Props) {
  const d = DECOUPLE[strategy];
  const c = STRATEGY_CLASS[strategy];
  // Forecast-driven segment: stages 0..d. Order-driven segment: d..4.
  const forecastPct = (d / 4) * 100;
  return (
    <div className="rounded-xl border bg-card p-5 sm:p-6">
      <div className="grid gap-3 sm:flex sm:items-center sm:justify-between">
        <div role="radiogroup" aria-label="Strategy shown in the flow" className="flex flex-wrap gap-2">
          {(Object.keys(STRATEGY_META) as StrategyId[]).map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={strategy === s}
              onClick={() => onStrategy(s)}
              className={cn(
                "rounded-full border px-3 py-1 text-sm transition-colors",
                strategy === s ? cn(STRATEGY_CLASS[s].bg, "border-transparent text-primary-foreground") : "hover:bg-secondary",
              )}
            >
              {STRATEGY_META[s].name}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onTogglePlay}
          aria-pressed={!playing}
          className="inline-flex items-center gap-1.5 justify-self-start rounded-md border px-3 py-1 text-sm hover:bg-secondary"
        >
          {playing ? <Pause className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
          {playing ? "Pause motion" : "Play motion"}
        </button>
      </div>

      <div className="mt-8 overflow-x-auto pb-2">
        <div className="relative min-w-[560px] px-6">
          {/* track */}
          <div className="absolute left-[10%] right-[10%] top-6 h-px bg-border" aria-hidden />
          <div
            className={cn("absolute top-[22px] h-[5px] rounded-full opacity-25", c.bg)}
            style={{ left: "10%", width: `${forecastPct * 0.8}%` }}
            aria-hidden
          />
          {/* moving cues */}
          <div className="absolute left-[10%] right-[10%] top-6" aria-hidden>
            {[0, 1, 2].map((k) => (
              <span
                key={`f${strategy}${k}`}
                className={cn("absolute -top-[5px] size-2.5 rounded-full", c.bg)}
                style={{
                  animation: `flow-forward 4s linear ${k * 1.33}s infinite`,
                  animationPlayState: playing ? "running" : "paused",
                }}
              />
            ))}
            {[0, 1].map((k) => (
              <span
                key={`b${strategy}${k}`}
                className="absolute -top-[4px] h-2 w-4 rounded-sm border-2 border-foreground/60 bg-card"
                style={{
                  animation: `flow-back ${strategy === "push" ? 6 : 3}s linear ${k * 1.5}s infinite`,
                  animationPlayState: playing ? "running" : "paused",
                  clipPath: strategy === "push" ? "inset(0 0 0 0)" : undefined,
                }}
              />
            ))}
          </div>
          <ol className="relative grid grid-cols-5">
            {STAGES.map((s, idx) => (
              <li key={s} className="flex flex-col items-center text-center">
                <span
                  className={cn(
                    "grid size-12 place-items-center rounded-full border-2 bg-card font-mono text-xs",
                    idx === d ? cn(c.border, c.text) : "border-border",
                  )}
                >
                  {idx === d ? "◆" : idx + 1}
                </span>
                <span className="mt-2 text-xs font-medium sm:text-sm">{s}</span>
                {idx === d && <span className={cn("mt-1 text-[11px]", c.text)}>Stock held here</span>}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">{CAPTION[strategy]}</p>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
        <li className="flex items-center gap-1.5"><span className={cn("size-2.5 rounded-full", c.bg)} aria-hidden /> Material flow</li>
        <li className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-sm border-2 border-foreground/60" aria-hidden /> Demand signal (order / sales data)</li>
        <li className="flex items-center gap-1.5"><span className={cn("h-[5px] w-4 rounded-full opacity-25", c.bg)} aria-hidden /> Forecast-driven stages</li>
      </ul>
      <p className="mt-3 text-[11px] text-muted-foreground">Illustrative schematic only — not a live or real-time feed.</p>
    </div>
  );
}
