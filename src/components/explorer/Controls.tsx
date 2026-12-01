import { INPUT_META, SCENARIOS, type Inputs } from "@/lib/model";
import { cn } from "@/lib/utils";

interface Props {
  inputs: Inputs;
  scenarioId: string | null;
  onChange: (key: keyof Inputs, value: number) => void;
  onScenario: (id: string) => void;
}

export function Controls({ inputs, scenarioId, onChange, onScenario }: Props) {
  return (
    <div className="rounded-xl border bg-card p-5 sm:p-6">
      <h3 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">1 · Pick a scenario</h3>
      <div className="mt-3 grid gap-2 sm:grid-cols-3" role="group" aria-label="Scenario presets">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={scenarioId === s.id}
            onClick={() => onScenario(s.id)}
            className={cn(
              "rounded-lg border px-3 py-2.5 text-left transition-colors",
              scenarioId === s.id ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-secondary",
            )}
          >
            <span className="block text-sm font-medium">{s.name}</span>
            <span className={cn("mt-0.5 block text-xs", scenarioId === s.id ? "opacity-80" : "text-muted-foreground")}>{s.blurb}</span>
          </button>
        ))}
      </div>

      <h3 className="mt-6 font-mono text-xs uppercase tracking-widest text-muted-foreground">2 · Adjust synthetic inputs</h3>
      <div className="mt-3 space-y-5">
        {INPUT_META.map((m) => {
          const id = `input-${m.key}`;
          return (
            <div key={m.key}>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={id} className="text-sm font-medium">{m.name}</label>
                <output htmlFor={id} className="font-mono text-sm tabular-nums">{inputs[m.key]}</output>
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
                className="mt-2 h-2 w-full cursor-pointer accent-accent"
              />
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>{m.low}</span>
                <span>{m.high}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
