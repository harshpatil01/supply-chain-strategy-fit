import { useState } from "react";
import {
  INPUT_META,
  stressCsv,
  STRATEGY_META,
  stressTest,
  type Inputs,
  type Importance,
} from "@/lib/model";
import { STRATEGY_CLASS } from "./strategy-style";

export function Stress({
  inputs,
  importance,
  change,
}: {
  inputs: Inputs;
  importance: Importance;
  change: (k: keyof Inputs, v: number) => void;
}) {
  const [axis, setAxis] = useState<keyof Inputs>("predictability");
  const field = INPUT_META.find((x) => x.key === axis)!;
  const rows = stressTest(inputs, importance, axis);
  const current = rows.find((row) => row.value === inputs[axis])!;
  const next = rows
    .filter((row) => row.leaders.every((id) => !current.leaders.includes(id)))
    .sort((a, b) => Math.abs(a.value - current.value) - Math.abs(b.value - current.value))[0];
  const name = (row: typeof current) =>
    row.leaders.map((id) => STRATEGY_META[id].short).join(" + ");
  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([stressCsv(inputs, importance, axis)], { type: "text/csv;charset=utf-8" }),
    );
    link.download = "synthetic-fit-" + axis + ".csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  return (
    <section
      aria-label="Strategy stress test"
      className="grid gap-7 lg:grid-cols-[1fr_1.2fr] items-center border-y border-foreground py-6"
    >
      <div className="min-w-0">
        <p className="marker-num">§ Stress test · Synthetic inputs</p>
        <label className="block my-4">
          <span className="sr-only">Assumption to test</span>
          <select
            className="w-full cursor-pointer border-b bg-background pb-2 text-base font-semibold"
            value={axis}
            onChange={(e) => setAxis(e.target.value as keyof Inputs)}
          >
            {INPUT_META.map((x) => (
              <option key={x.key} value={x.key}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <div aria-live="polite">
          <h2 className="font-display text-3xl">
            {name(current)} {current.leaders.length > 1 ? "tie" : "leads"} at {current.value}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {next
              ? "The closest tested value with a different leader is " +
                next.value +
                " (" +
                name(next) +
                ")."
              : "At each tested value, the highest score belongs to at least one of the current leaders."}{" "}
            Other inputs and your priorities stay fixed.
          </p>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-5 text-sm font-medium">
          {next && (
            <button
              className="bg-foreground text-background px-4 py-2 cursor-pointer"
              onClick={() => change(axis, next.value)}
            >
              Try {next.value} →
            </button>
          )}
          <button onClick={download} className="border-b cursor-pointer">
            Export 21 runs ↓ CSV
          </button>
        </div>
      </div>
      <div className="min-w-0">
        <div className="flex items-center justify-between text-xs font-mono">
          <span>FIT / 100</span>
          {current.routes.map((r) => (
            <strong key={r.id} className={STRATEGY_CLASS[r.id].text}>
              {STRATEGY_META[r.id].short} {r.fit}
            </strong>
          ))}
        </div>
        <svg
          viewBox="0 0 510 165"
          className="w-full mt-2"
          role="img"
          aria-label={
            "Fit scores by " +
            field.name +
            ". " +
            rows.map((r) => r.value + " " + name(r)).join(", ")
          }
        >
          {[0, 25, 50, 75, 100].map((y) => (
            <g key={y}>
              <text x="0" y={156 - y * 1.4} fontSize="12" fill="currentColor">
                {y}
              </text>
              <path d={"M32 " + (152 - y * 1.4) + "h468"} stroke="currentColor" opacity=".15" />
            </g>
          ))}
          <path
            d={"M" + (32 + 4.68 * current.value) + " 8v145"}
            stroke="currentColor"
            strokeDasharray="3 4"
          />
          {current.routes.map((route, i) => (
            <g key={route.id} className={STRATEGY_CLASS[route.id].text}>
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeDasharray={["none", "8 4", "3 3"][i]}
                points={rows
                  .map((row) => [32 + 4.68 * row.value, 152 - row.routes[i]!.fit * 1.4].join(","))
                  .join(" ")}
              />
              <circle
                cx={32 + 4.68 * current.value}
                cy={152 - route.fit * 1.4}
                r="5"
                stroke="var(--background)"
                strokeWidth="2"
                fill="currentColor"
              />
            </g>
          ))}
        </svg>
        <div style={{ marginLeft: "6.27%", marginRight: "1.96%" }}>
          <input
            aria-label={field.name + " stress test"}
            type="range"
            min="0"
            max="100"
            step="5"
            value={current.value}
            className="w-full cursor-pointer accent-accent"
            onChange={(e) => change(axis, Number(e.target.value))}
          />
          <div className="flex justify-between text-xs">
            <span>0 · {field.low}</span>
            <span>{field.high} · 100</span>
          </div>
        </div>
      </div>
    </section>
  );
}
