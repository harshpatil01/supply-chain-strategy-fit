import { METRIC_META, STRATEGY_META, type MetricId, type StrategyId, type StrategyResult } from "@/lib/model";
import { cn } from "@/lib/utils";
import { STRATEGY_CLASS } from "./strategy-style";

const METRICS: MetricId[] = ["cost", "inventory", "responsiveness", "complexity"];

/** Strategy profile: one 0–100 scale per metric, three route markers on each. */
export function StrategyProfile({ results, selected }: { results: StrategyResult[]; selected: StrategyId }) {
  return (
    <div className="border-t-2 rule-strong">
      {METRICS.map((m, mi) => (
        <figure key={m} className="grid gap-3 border-b py-5 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] md:gap-8">
          <figcaption className="min-w-0">
            <span className="marker-num">{String.fromCharCode(65 + mi)}</span>
            <span className="mt-1 block font-display text-xl leading-tight">{METRIC_META[m].name}</span>
            <span className="font-mono text-[11px] text-muted-foreground">{METRIC_META[m].better} is better</span>
          </figcaption>
          <div className="min-w-0">
            <div className="relative h-10" aria-hidden>
              <div className="absolute inset-x-0 top-1/2 h-px bg-foreground" />
              {[0, 25, 50, 75, 100].map((t) => (
                <span key={t} className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-foreground" style={{ left: `${t}%` }} />
              ))}
              {results.map((r) => (
                <span
                  key={r.id}
                  className={cn(
                    "absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background transition-[left] duration-500 ease-out",
                    STRATEGY_CLASS[r.id].bg,
                    r.id === selected ? "z-10 size-5" : "size-3 opacity-70",
                  )}
                  style={{ left: `${r.scores[m]}%` }}
                />
              ))}
            </div>
            <div className="flex justify-between font-mono text-[10px] text-muted-foreground" aria-hidden><span>0</span><span>50</span><span>100</span></div>
            <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm">
              {results.map((r) => (
                <div key={r.id} className={cn("flex items-baseline gap-2", r.id === selected ? "font-medium" : "text-muted-foreground")}>
                  <dt className="flex items-center gap-1.5"><span className={cn("size-2 rounded-full", STRATEGY_CLASS[r.id].bg)} aria-hidden />{STRATEGY_META[r.id].short}</dt>
                  <dd className="font-mono tabular-nums">{r.scores[m]}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-xs text-muted-foreground"><span className="text-foreground">Driven by:</span> {METRIC_META[m].drivers}</p>
          </div>
        </figure>
      ))}
    </div>
  );
}
