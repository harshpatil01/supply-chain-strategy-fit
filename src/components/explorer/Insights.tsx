import { INPUT_META, METRICS, METRIC_META, STAGES, STRATEGIES, STRATEGY_META, decouplingInsight, sensitivity, weights, type Importance, type Inputs, type MetricId, type StrategyId, type StrategyResult } from "@/lib/model";
import { cn } from "@/lib/utils";
import { STRATEGY_CLASS } from "./strategy-style";

const SHORT: Record<MetricId, string> = { cost: "Cost", inventory: "Inventory", responsiveness: "Respons.", complexity: "Complexity" };
const sign = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${Math.abs(v)}` : "0");

/** Input → outcome matrix: score change when one input moves 0 → 100, at current settings. */
export function SensitivityTable({ inputs, strategy, onStrategy }: { inputs: Inputs; strategy: StrategyId; onStrategy: (s: StrategyId) => void }) {
  const sens = sensitivity(strategy, inputs);
  return (
    <div className="min-w-0">
      <div role="group" aria-label="Strategy shown in the input table" className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs uppercase tracking-wider">
        {STRATEGIES.map((id) => (
          <button key={id} type="button" aria-pressed={strategy === id} onClick={() => onStrategy(id)}
            className={cn("border-b-2 pb-0.5", strategy === id ? cn("border-current", STRATEGY_CLASS[id].text) : "border-transparent text-muted-foreground hover:text-foreground")}>
            {STRATEGY_META[id].short}
          </button>
        ))}
      </div>
      <div className="mt-3 overflow-x-auto border-y-2 rule-strong">
        <table className="w-full min-w-[20rem] text-left text-sm">
          <caption className="sr-only">How each input moves each score for {STRATEGY_META[strategy].name}</caption>
          <thead className="border-b font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            <tr><th className="py-2 pr-2 font-normal">Input 0 → 100</th>{METRICS.map((m) => <th key={m} className="px-1 py-2 text-right font-normal">{SHORT[m]}</th>)}</tr>
          </thead>
          <tbody className="font-mono text-xs tabular-nums">
            {INPUT_META.map((meta) => (
              <tr key={meta.key} className="border-b last:border-b-0">
                <th className="py-2 pr-2 font-sans text-sm font-normal">{meta.name}</th>
                {meta.key === "tolerance" ? (
                  <td colSpan={4} className="px-1 py-2 text-right text-muted-foreground">changes the responsiveness weight only</td>
                ) : METRICS.map((m) => {
                  const v = sens[meta.key][m];
                  const good = METRIC_META[m].better === "higher" ? v > 0 : v < 0;
                  return <td key={m} className={cn("px-1 py-2 text-right", v === 0 ? "text-muted-foreground" : good ? "font-medium" : "text-accent")}>{sign(v)}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Points each score moves when that input goes from 0 to 100, others held at current values. <span className="text-accent">Orange</span> = worse for that outcome.</p>
    </div>
  );
}

/** Outcome importance sliders plus the re-ranked fit. */
export function ImportancePanel({ inputs, importance, onChange, onReset, results }: {
  inputs: Inputs; importance: Importance; onChange: (k: MetricId, v: number) => void; onReset: () => void; results: StrategyResult[];
}) {
  const w = weights(inputs, importance);
  const total = METRICS.reduce((a, m) => a + w[m], 0);
  const ranked = [...results].sort((a, b) => b.fit - a.fit);
  return (
    <div className="min-w-0 border-2 border-foreground bg-card">
      <div className="flex items-baseline justify-between border-b-2 border-foreground px-4 py-2">
        <h3 className="font-mono text-xs uppercase tracking-widest">Outcome importance</h3>
        <button type="button" onClick={onReset} className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground hover:text-accent">Reset</button>
      </div>
      <div className="divide-y px-4">
        {METRICS.map((m) => {
          const id = `imp-${m}`;
          return (
            <div key={m} className="py-3">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
                <label htmlFor={id} className="min-w-0 text-sm">{METRIC_META[m].name}</label>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">{importance[m]} · weight {Math.round((w[m] / total) * 100)}%</span>
              </div>
              <input id={id} type="range" min={0} max={100} step={10} value={importance[m]} aria-valuetext={`${importance[m]} of 100`}
                onChange={(e) => onChange(m, Number(e.target.value))} className="mt-1 h-2 w-full cursor-pointer accent-accent" />
            </div>
          );
        })}
      </div>
      <ol className="border-t-2 border-foreground px-4 py-3 text-sm" aria-live="polite" aria-label="Fit ranking">
        {ranked.map((r, i) => (
          <li key={r.id} className={cn("grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-baseline gap-2", i > 0 && "text-muted-foreground")}>
            <span className="font-mono text-xs">{i + 1}.</span>
            <span className={cn("min-w-0", i === 0 && "font-medium")}>{STRATEGY_META[r.id].name}{i === 0 && " — best fit"}</span>
            <span className="font-mono tabular-nums">{r.fit}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const FORM: Record<string, string> = {
  upstream: "Upstream — raw material or generic components",
  midstream: "Midstream — configured modules",
  downstream: "Downstream — finished goods near customers",
};

/** Decoupling-point stepper with what changes, from the existing scores. */
export function DecouplingPanel({ inputs, stage, onStage }: { inputs: Inputs; stage: number; onStage: (d: number) => void }) {
  const x = decouplingInsight(stage, inputs);
  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        <label htmlFor="decouple" className="text-sm">Stock (decoupling) point: <strong className="font-display text-lg font-medium">{STAGES[x.stage]}</strong></label>
        <input id="decouple" type="range" min={0} max={4} step={1} value={x.stage} aria-valuetext={STAGES[x.stage]}
          onChange={(e) => onStage(Number(e.target.value))} className="mt-2 h-2 w-full cursor-pointer accent-accent" />
        <div className="grid grid-cols-5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground sm:text-[10px]" aria-hidden>
          {STAGES.map((s, i) => <span key={s} className={cn("min-w-0 truncate", i === 4 ? "text-right" : i > 0 && "text-center", i === x.stage && "text-accent")}>{s}</span>)}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Closest archetype: <span className={STRATEGY_CLASS[x.archetype].text}>{STRATEGY_META[x.archetype].name}</span>. Fig. 1 moves with the slider.
        </p>
      </div>
      <dl className="min-w-0 divide-y border-y-2 rule-strong text-sm">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2"><dt>Where stock sits</dt><dd className="text-right">{FORM[x.stockForm]}</dd></div>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2"><dt>Stages built to forecast / to order</dt><dd className="font-mono tabular-nums">{x.forecastStages} / {x.orderStages}</dd></div>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2"><dt>Expected customer lead time <span className="text-muted-foreground">(0–100, lower = faster)</span></dt><dd className="font-mono tabular-nums">{x.leadTime}</dd></div>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2"><dt>Inventory exposure</dt><dd className="font-mono tabular-nums">{x.inventory}</dd></div>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2"><dt>Responsiveness</dt><dd className="font-mono tabular-nums">{x.responsiveness}</dd></div>
      </dl>
    </div>
  );
}
