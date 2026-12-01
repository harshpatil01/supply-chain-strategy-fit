import { METRIC_META, STRATEGY_META, type MetricId, type StrategyResult } from "@/lib/model";
import { cn } from "@/lib/utils";
import { STRATEGY_CLASS } from "./strategy-style";

const METRICS: MetricId[] = ["cost", "inventory", "responsiveness", "complexity"];

export function StrategyCards({ results, bestId }: { results: StrategyResult[]; bestId: string }) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {results.map((r) => {
        const c = STRATEGY_CLASS[r.id];
        const best = r.id === bestId;
        return (
          <article
            key={r.id}
            className={cn("relative rounded-xl border bg-card p-5 transition-shadow", best && cn("border-2 shadow-lg", c.border))}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className={cn("font-mono text-[11px] uppercase tracking-widest", c.text)}>{STRATEGY_META[r.id].short}</span>
                <h4 className="font-display text-lg leading-tight">{STRATEGY_META[r.id].name}</h4>
              </div>
              <div className="shrink-0 text-right">
                <span className="font-display text-3xl tabular-nums">{r.fit}</span>
                <span className="block text-[11px] text-muted-foreground">fit index</span>
              </div>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{STRATEGY_META[r.id].idea}</p>
            {best && (
              <span className={cn("mt-3 inline-block rounded-full px-2.5 py-0.5 text-xs text-primary-foreground", c.bg)}>
                Highest heuristic fit
              </span>
            )}
          </article>
        );
      })}
    </div>
  );
}

export function MetricBars({ results }: { results: StrategyResult[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {METRICS.map((m) => (
        <figure key={m} className="rounded-xl border bg-card p-5">
          <figcaption className="flex items-baseline justify-between gap-2">
            <span className="font-medium">{METRIC_META[m].name}</span>
            <span className="font-mono text-[11px] text-muted-foreground">{METRIC_META[m].better} is better</span>
          </figcaption>
          <dl className="mt-3 space-y-2">
            {results.map((r) => (
              <div key={r.id} className="grid grid-cols-[4rem_minmax(0,1fr)_2rem] items-center gap-2">
                <dt className="text-xs text-muted-foreground">{STRATEGY_META[r.id].short}</dt>
                <div className="h-2.5 rounded-full bg-muted" aria-hidden>
                  <div
                    className={cn("h-full rounded-full transition-[width] duration-500 ease-out", STRATEGY_CLASS[r.id].bg)}
                    style={{ width: `${r.scores[m]}%` }}
                  />
                </div>
                <dd className="text-right font-mono text-xs tabular-nums">{r.scores[m]}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-muted-foreground"><span className="font-medium text-foreground">Driven by:</span> {METRIC_META[m].drivers}</p>
        </figure>
      ))}
    </div>
  );
}
