import type { CSSProperties } from "react";
import { Pause, Play } from "lucide-react";
import { DECOUPLE, STAGES, STRATEGY_META, type StrategyId } from "@/lib/model";

/** Large annotated route illustration: supplier → customer, with the decoupling point moving per strategy. */
const X = [70, 285, 500, 715, 930];
const Y = 190;
const MOBILE_X = 48;
const MOBILE_ORDER_X = 16;
const MOBILE_Y = [48, 158, 268, 378, 488];
export { DECOUPLE };

const CAPTION: Record<StrategyId, string> = {
  push: "A forecast drives production forward; finished goods wait in distribution until a customer buys.",
  pull: "A customer order travels upstream first; material moves only after the order is confirmed.",
  hybrid: "Common components are stocked to forecast; the customer order triggers late-stage configuration.",
};

interface Props {
  strategy: StrategyId;
  playing: boolean;
  onTogglePlay: () => void;
  /** Optional decoupling stage override (0–4); defaults to the strategy's own. */
  decouple?: number;
}

type Lane = { from: number; to: number; y: number; kind: "forecast" | "order" | "fulfil"; dur: number; count: number };
type MobileLane = { from: number; to: number; x: number; kind: "forecast" | "order" | "fulfil"; dur: number; count: number };

function lanes(d: number): Lane[] {
  const out: Lane[] = [];
  if (d > 0) out.push({ from: X[0]!, to: X[d]!, y: Y, kind: "forecast", dur: 2 + d, count: 3 });
  out.push({ from: X[4]!, to: X[d]!, y: Y + 46, kind: "order", dur: 1.4 + (4 - d) * 0.7, count: 2 });
  out.push({ from: X[d]!, to: X[4]!, y: Y, kind: "fulfil", dur: 1.4 + (4 - d) * 0.7, count: 2 });
  return out;
}

function mobileLanes(d: number): MobileLane[] {
  const out: MobileLane[] = [];
  if (d > 0) out.push({ from: MOBILE_Y[0]!, to: MOBILE_Y[d]!, x: MOBILE_X, kind: "forecast", dur: 2 + d, count: 2 });
  out.push({ from: MOBILE_Y[4]!, to: MOBILE_Y[d]!, x: MOBILE_ORDER_X, kind: "order", dur: 1.4 + (4 - d) * 0.7, count: 2 });
  out.push({ from: MOBILE_Y[d]!, to: MOBILE_Y[4]!, x: MOBILE_X, kind: "fulfil", dur: 1.4 + (4 - d) * 0.7, count: 2 });
  return out;
}

export function FlowDiagram({ strategy, playing, onTogglePlay, decouple }: Props) {
  const d = decouple ?? DECOUPLE[strategy];
  const xd = X[d]!;
  const mobileYd = MOBILE_Y[d]!;
  const routeLabel = `Illustrative route diagram for ${STRATEGY_META[strategy].name}: stock is held at ${STAGES[d]}.`;
  return (
    <figure className="border-y-2 rule-strong py-5" aria-labelledby="route-cap">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="marker-num">Fig. 1 — Route: {STRATEGY_META[strategy].name}</p>
        <button
          type="button"
          onClick={onTogglePlay}
          aria-pressed={!playing}
          className="inline-flex items-center gap-1.5 border-b border-foreground pb-0.5 font-mono text-xs uppercase tracking-wider hover:text-accent"
        >
          {playing ? <Pause className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
          {playing ? "Pause motion" : "Play motion"}
        </button>
      </div>

      <div className="mt-3 hidden sm:block">
        <svg
          viewBox="0 55 1000 270"
          className="block w-full"
          role="img"
          aria-label={routeLabel}
        >
          {/* zone bands */}
          {d > 0 && (
            <g>
              <line x1={X[0]} x2={xd} y1={92} y2={92} className="stroke-foreground" strokeWidth={1} />
              <text x={X[0]} y={82} className="fill-foreground font-mono" fontSize={13} letterSpacing={2}>FORECAST-DRIVEN · PUSH</text>
            </g>
          )}
          {d < 4 && (
            <g>
              <line x1={xd} x2={X[4]} y1={92} y2={92} className="stroke-accent" strokeWidth={3} />
              <text x={X[4]} y={82} textAnchor="end" className="fill-accent font-mono" fontSize={13} letterSpacing={2}>ORDER-DRIVEN · PULL</text>
            </g>
          )}

          {/* main route + order return lane */}
          <line x1={X[0]} x2={X[4]} y1={Y} y2={Y} className="stroke-foreground" strokeWidth={2} />
          <line x1={xd} x2={X[4]} y1={Y + 46} y2={Y + 46} className="stroke-muted-foreground" strokeWidth={1} strokeDasharray="4 6" />
          <text x={X[4]} y={Y + 72} textAnchor="end" className="fill-muted-foreground font-mono" fontSize={12}>← order signal travels upstream to the decoupling point</text>

          {/* decoupling marker */}
          <g transform={`translate(${xd} 0)`}>
            <line x1={0} x2={0} y1={100} y2={Y - 30} className="stroke-accent" strokeWidth={1.5} />
            <rect x={-15} y={Y - 15} width={30} height={30} transform={`rotate(45 0 ${Y})`} className="fill-accent" />
            <text x={d === 4 ? -10 : 10} y={122} textAnchor={d === 4 ? "end" : "start"} className="fill-foreground" fontSize={15} fontStyle="italic" fontFamily="Fraunces, Georgia, serif">
              Decoupling point — stock held here
            </text>
          </g>

          {/* nodes */}
          {STAGES.map((s, i) => (
            <g key={s}>
              {i !== d && <circle cx={X[i]} cy={Y} r={11} className="fill-background stroke-foreground" strokeWidth={2} />}
              <text x={X[i]} y={Y - 34} textAnchor="middle" className="fill-muted-foreground font-mono" fontSize={12}>{String(i + 1).padStart(2, "0")}</text>
              <text x={X[i]} y={Y + 110} textAnchor="middle" className="fill-foreground font-display" fontSize={20}>{s}</text>
            </g>
          ))}

          {/* markers */}
          {lanes(d).map((l, li) =>
            Array.from({ length: l.count }, (_, k) => {
              const style: CSSProperties = playing
                ? ({ "--from": `${l.from}px`, "--to": `${l.to}px`, animation: `travel ${l.dur}s linear ${(k * l.dur) / l.count}s infinite both` } as CSSProperties)
                : { transform: `translateX(${l.from + ((l.to - l.from) * (k + 1)) / (l.count + 1)}px)` };
              return (
                <g key={`${strategy}-${d}-${li}-${k}`} style={style}>
                  {l.kind === "order" ? (
                    <rect x={-8} y={l.y - 5} width={16} height={10} className="fill-background stroke-foreground" strokeWidth={2} />
                  ) : (
                    <circle cx={0} cy={l.y} r={6} className={l.kind === "forecast" ? "fill-foreground" : "fill-accent"} />
                  )}
                </g>
              );
            }),
          )}
        </svg>
      </div>

      {/* Compact phone route: the same five stages and flows, stacked without sideways scrolling. */}
      <svg
        viewBox="0 0 340 550"
        className="mt-4 block h-auto w-full sm:hidden"
        role="img"
        aria-label={`${routeLabel} All five stages are shown vertically.`}
      >
        {d > 0 && (
          <text x={330} y={20} textAnchor="end" className="fill-foreground font-mono" fontSize={11} letterSpacing={1}>FORECAST-DRIVEN · PUSH</text>
        )}
        {d < 4 && (
          <text x={330} y={532} textAnchor="end" className="fill-accent font-mono" fontSize={11} letterSpacing={1}>ORDER-DRIVEN · PULL</text>
        )}
        <text x={MOBILE_ORDER_X} y={532} className="fill-muted-foreground font-mono" fontSize={10}>↑ ORDER SIGNAL</text>

        {d > 0 && <line x1={MOBILE_X} x2={MOBILE_X} y1={MOBILE_Y[0]} y2={mobileYd} className="stroke-foreground" strokeWidth={2} />}
        <line x1={MOBILE_X} x2={MOBILE_X} y1={mobileYd} y2={MOBILE_Y[4]} className="stroke-accent" strokeWidth={3} />
        <line x1={MOBILE_ORDER_X} x2={MOBILE_ORDER_X} y1={mobileYd} y2={MOBILE_Y[4]} className="stroke-muted-foreground" strokeWidth={1} strokeDasharray="4 6" />

        {STAGES.map((s, i) => (
          <g key={s}>
            {i !== d && <circle cx={MOBILE_X} cy={MOBILE_Y[i]} r={9} className="fill-background stroke-foreground" strokeWidth={2} />}
            <text x={82} y={MOBILE_Y[i]! - 17} className="fill-muted-foreground font-mono" fontSize={10}>{String(i + 1).padStart(2, "0")}</text>
            <text x={82} y={MOBILE_Y[i]! + 6} className="fill-foreground font-display" fontSize={19}>{s}</text>
          </g>
        ))}
        <g transform={`translate(${MOBILE_X} ${mobileYd})`}>
          <rect x={-11} y={-11} width={22} height={22} transform="rotate(45)" className="fill-accent" />
        </g>
        <text x={82} y={mobileYd + 30} className="fill-foreground" fontSize={13} fontStyle="italic" fontFamily="Fraunces, Georgia, serif">Decoupling point — stock held here</text>

        {mobileLanes(d).map((l, li) =>
          Array.from({ length: l.count }, (_, k) => {
            const style: CSSProperties = playing
              ? ({ "--from": `${l.from}px`, "--to": `${l.to}px`, animation: `travel-y ${l.dur}s linear ${(k * l.dur) / l.count}s infinite both` } as CSSProperties)
              : { transform: `translateY(${l.from + ((l.to - l.from) * (k + 1)) / (l.count + 1)}px)` };
            return (
              <g key={`mobile-${strategy}-${d}-${li}-${k}`} style={style}>
                {l.kind === "order" ? (
                  <rect x={l.x - 6} y={-4} width={12} height={8} className="fill-background stroke-foreground" strokeWidth={2} />
                ) : (
                  <circle cx={l.x} cy={0} r={5} className={l.kind === "forecast" ? "fill-foreground" : "fill-accent"} />
                )}
              </g>
            );
          }),
        )}
      </svg>

      <figcaption id="route-cap" className="mt-4 grid gap-3 text-sm md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
        <span className="max-w-2xl">{d === DECOUPLE[strategy] ? CAPTION[strategy] : `Custom stock point at ${STAGES[d]}: stages up to here run to forecast, the rest run after a customer order.`}</span>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-foreground" aria-hidden /> Material to forecast</li>
          <li className="flex items-center gap-1.5"><span className="h-2 w-4 border-2 border-foreground" aria-hidden /> Customer order</li>
          <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-accent" aria-hidden /> Material to order</li>
        </ul>
      </figcaption>
      <p className="mt-2 font-mono text-[11px] text-muted-foreground">Illustrative motion — responds to your choices, not a live feed.</p>
    </figure>
  );
}
