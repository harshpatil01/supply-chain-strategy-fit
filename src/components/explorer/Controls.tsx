import { INPUT_META, SCENARIOS, type Inputs } from "@/lib/model";
import { cn } from "@/lib/utils";

interface Props {
  inputs: Inputs;
  scenarioId: string | null;
  onChange: (key: keyof Inputs, value: number) => void;
  onScenario: (id: string) => void;
}

/** "Decision parameters" instrument panel: scenario presets plus five synthetic gauges. */
export function Controls({ inputs, scenarioId, onChange, onScenario }: Props) {
  return (
    <div className="border-2 border-foreground bg-card">
      <div className="flex items-baseline justify-between border-b-2 border-foreground px-4 py-2">
        <h3 className="font-mono text-xs uppercase tracking-widest">Decision parameters</h3>
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">synthetic · 0–100</span>
      </div>
      <div className="px-4 py-4">
        <p className="marker-num">P.1 Load a scenario</p>
        <div className="mt-2 grid border-t sm:grid-cols-3" role="group" aria-label="Scenario presets">
          {SCENARIOS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={scenarioId === s.id}
              onClick={() => onScenario(s.id)}
              className={cn(
                "border-b px-2 py-2.5 text-left transition-colors sm:border-b-0",
                i > 0 && "sm:border-l",
                scenarioId === s.id ? "bg-foreground text-background" : "hover:bg-secondary",
              )}
            >
              <span className="block text-sm font-medium">{s.name}</span>
              <span className={cn("mt-0.5 block text-xs", scenarioId === s.id ? "opacity-80" : "text-muted-foreground")}>{s.blurb}</span>
            </button>
          ))}
        </div>

        <p className="marker-num mt-6">P.2 Adjust the gauges</p>
        <div className="mt-2 divide-y border-t">
          {INPUT_META.map((m, i) => {
            const id = `input-${m.key}`;
            return (
              <div key={m.key} className="py-3">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
                  <label htmlFor={id} className="min-w-0 text-sm">
                    <span className="mr-2 font-mono text-[11px] text-muted-foreground">{String.fromCharCode(97 + i)}</span>
                    {m.name}
                  </label>
                  <output htmlFor={id} className="font-display text-2xl font-light tabular-nums">{inputs[m.key]}</output>
                </div>
                <input
                  id={id}
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={inputs[m.key]}
                  aria-valuetext={`${inputs[m.key]} of 100`}
                  onChange={(e) => onChange(m.key, Number(e.target.value))}
                  className="mt-1 h-2 w-full cursor-pointer accent-accent"
                />
                <div className="flex justify-between font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  <span>{m.low}</span>
                  <span>{m.high}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
