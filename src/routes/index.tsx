import { Stress } from "@/components/explorer/Stress";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Controls } from "@/components/explorer/Controls";
import { FlowDiagram } from "@/components/explorer/FlowDiagram";
import { StrategyProfile } from "@/components/explorer/Comparison";
import { RouteRail } from "@/components/explorer/RouteRail";
import { STRATEGY_CLASS } from "@/components/explorer/strategy-style";
import { DecouplingPanel, ImportancePanel, SensitivityTable } from "@/components/explorer/Insights";
import {
  DECOUPLE,
  DEFAULT_IMPORTANCE,
  SCENARIOS,
  STRATEGY_META,
  bestFit,
  evaluate,
  explainFit,
  keyTakeaway,
  type Importance,
  type Inputs,
  type StrategyId,
} from "@/lib/model";

const SITE_URL = "https://supply-chain-strategy-fit.lovable.app";
const TITLE = "Supply Chain Strategy Fit · Push, Pull & Hybrid Strategy Analysis";
const DESC =
  "University project (SRH University), collaborative coursework on the TCL Multimedia case, 2023–2024; independently rebuilt as an interactive demo in 2026. The company modelled here is fictional and no case data is used. Push/pull/hybrid strategy-fit simulator made with Lovable and AI assistance.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { name: "twitter:title", content: "Supply Chain Strategy Fit" },
      { property: "og:title", content: "Supply Chain Strategy Fit" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: SITE_URL },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: SITE_URL }],
  }),
  component: Index,
});

const OPTIONS = [
  "Supplier investment / backward integration",
  "Vertical integration and ecosystem building",
  "A “dual+” direction: intelligence + Internet, products + services",
  "Push–pull planning",
];

const SKILLS = [
  "Corporate ↔ supply-chain strategy alignment",
  "Push / pull & postponement trade-offs",
  "Transparent scenario modelling",
  "Interactive data communication",
];

const METHOD_ORDER: StrategyId[] = ["push", "pull", "hybrid"];
const METHOD_ROWS: { metric: string; values: Record<StrategyId, string> }[] = [
  {
    metric: "Cost pressure ↓",
    values: { push: "25+35(1−P)+25V", pull: "35+30L+15V", hybrid: "40+20(1−C)+15V(1−C)+10L" },
  },
  {
    metric: "Inventory exposure ↓",
    values: { push: "30+40(1−P)+20V+10L", pull: "15+10L", hybrid: "20+25(1−C)+15(1−P)" },
  },
  {
    metric: "Responsiveness ↑",
    values: { push: "90−35(1−P)−20V", pull: "70−40L−10V", hybrid: "55+25C−20L" },
  },
  {
    metric: "Complexity ↓",
    values: { push: "30+25V+10L", pull: "35+25L+15V", hybrid: "45+20(1−C)+10V" },
  },
];

function Marker({ n, children }: { n: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline gap-4 border-t-2 rule-strong pt-3">
      <span className="marker-num">§ {n}</span>
      <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        {children}
      </span>
    </div>
  );
}

function Index() {
  const first = SCENARIOS[0]!;
  const [inputs, setInputs] = useState<Inputs>(first.inputs);
  const [scenarioId, setScenarioId] = useState<string | null>(first.id);
  const [flowStrategy, setFlowStrategy] = useState<StrategyId | null>(null);
  const [playing, setPlaying] = useState(true);
  const [importance, setImportance] = useState<Importance>(DEFAULT_IMPORTANCE);
  const [decouple, setDecouple] = useState<number | null>(null);
  const [tableStrategy, setTableStrategy] = useState<StrategyId | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  const results = useMemo(() => evaluate(inputs, importance), [inputs, importance]);
  const best = useMemo(() => bestFit(inputs, importance), [inputs, importance]);
  const reasons = useMemo(() => explainFit(inputs, importance), [inputs, importance]);
  const takeaway = useMemo(() => keyTakeaway(inputs, importance), [inputs, importance]);
  const shown = flowStrategy ?? best.id;
  const stage = decouple ?? DECOUPLE[shown];
  const selectRoute = (s: StrategyId) => {
    setFlowStrategy(s);
    setDecouple(null);
  };

  return (
    <div className="min-h-screen">
      <header className="mx-auto max-w-6xl px-5">
        <div className="flex items-center justify-between gap-4 border-b py-3">
          <span className="min-w-0 font-mono text-[11px] uppercase tracking-[0.2em]">
            Supply Chain Strategy Fit <span className="text-muted-foreground">/ No. 2026</span>
          </span>
          <nav
            aria-label="Sections"
            className="hidden gap-5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground sm:flex"
          >
            <a href="#explore" className="hover:text-foreground">
              Simulator
            </a>
            <a href="#method" className="hover:text-foreground">
              Method
            </a>
            <a href="#limitations" className="hover:text-foreground">
              Limitations
            </a>
            <a href="#coursework" className="hover:text-foreground">
              Coursework mapping
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-5 pt-8 pb-10">
          <div className="grid gap-5 md:grid-cols-[1.65fr_1fr] items-end pb-7">
            <h1 className="font-display text-5xl font-light tracking-tight sm:text-6xl lg:text-7xl">
              Build ahead or <em className="text-accent">wait for orders?</em>
            </h1>
            <div>
              <p>
                Move one assumption to see when a fictional TV maker should build to forecast, wait
                for orders or finish assembly later.
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                University Project (SRH University) · 2023–2024 · Interactive rebuild in 2026 ·
                Illustrative scores
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pb-5">
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                aria-pressed={scenarioId === s.id}
                className="cursor-pointer border px-3 py-2 text-sm aria-pressed:bg-foreground aria-pressed:text-background"
                onClick={() => {
                  setInputs(s.inputs);
                  setScenarioId(s.id);
                  setFlowStrategy(null);
                  setDecouple(null);
                }}
              >
                {s.name}
              </button>
            ))}
            <a
              className="self-center text-sm underline underline-offset-4 sm:ml-auto"
              href="#explore"
            >
              Edit all inputs ↓
            </a>
          </div>
          <Stress
            inputs={inputs}
            importance={importance}
            change={(key, value) => {
              setInputs((prev) => ({ ...prev, [key]: value }));
              setScenarioId(null);
              setFlowStrategy(null);
              setDecouple(null);
            }}
          />
          <div className="mt-8">
            <FlowDiagram
              strategy={shown}
              decouple={stage}
              playing={playing}
              onTogglePlay={() => setPlaying((p) => !p)}
            />
          </div>
        </section>

        {/* Explorer */}
        <section id="explore" className="scroll-mt-4">
          <div className="mx-auto max-w-6xl px-5 pb-14">
            <Marker n="01">Choose a route</Marker>
            <h2 className="mt-4 font-display text-4xl font-light sm:text-5xl">Try a scenario</h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Select a route to reroute the markers in Fig. 1 (arrow keys work too). It defaults to
              the current best fit.
            </p>
            <div className="mt-6" aria-live="polite">
              <RouteRail
                results={results}
                bestId={best.id}
                selected={shown}
                onSelect={selectRoute}
              />
            </div>
            <p
              className="mt-6 border-l-4 border-accent pl-4 font-display text-xl leading-snug sm:text-2xl"
              aria-live="polite"
            >
              <span className="mb-1 block font-mono text-[11px] uppercase not-italic tracking-widest text-accent">
                Key takeaway
              </span>
              {takeaway}
            </p>

            <div className="mt-14">
              <Marker n="02">Decision parameters</Marker>
            </div>
            <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
              <Controls
                inputs={inputs}
                scenarioId={scenarioId}
                onChange={(k, v) => {
                  setInputs((p) => ({ ...p, [k]: v }));
                  setScenarioId(null);
                }}
                onScenario={(id) => {
                  const s = SCENARIOS.find((x) => x.id === id);
                  if (s) {
                    setInputs(s.inputs);
                    setScenarioId(id);
                  }
                }}
              />
              <div className="min-w-0">
                <p className="marker-num">Annotation</p>
                <h3 className="mt-2 font-display text-3xl font-light leading-tight">
                  Why{" "}
                  <span className={STRATEGY_CLASS[best.id].text}>
                    {STRATEGY_META[best.id].name}
                  </span>{" "}
                  currently fits best
                </h3>
                <ol className="mt-5 space-y-3">
                  {reasons.map((r, i) => (
                    <li
                      key={r}
                      className="grid grid-cols-[2rem_minmax(0,1fr)] border-t pt-3 text-base"
                    >
                      <span className="font-mono text-xs text-accent">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-5 text-xs text-muted-foreground">
                  Close scores mean the trade-off is genuinely balanced.
                </p>
                <div className="mt-8 border-t pt-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    How to explore
                  </p>
                  <ol className="mt-2 space-y-1 text-sm">
                    <li>
                      <span className="font-mono text-accent">a.</span> Pick <em>Stable</em>,{" "}
                      <em>Volatile</em> or <em>High-variety</em> to load a preset.
                    </li>
                    <li>
                      <span className="font-mono text-accent">b.</span> Move a gauge and watch the
                      four scores and the fit index re-rank live.
                    </li>
                    <li>
                      <span className="font-mono text-accent">c.</span> Switch routes above to see
                      where stock sits in Fig. 1.
                    </li>
                  </ol>
                </div>
              </div>
            </div>

            <div className="mt-14">
              <Marker n="03">Strategy profile</Marker>
            </div>
            <h3 className="mt-4 font-display text-3xl font-light">Live comparison</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Each scale runs 0–100; the larger marker is the route selected in § 01.
            </p>
            <div className="mt-5">
              <StrategyProfile results={results} selected={shown} />
            </div>

            <div className="mt-14">
              <Marker n="04">What drives the fit</Marker>
            </div>
            <h3 className="mt-4 font-display text-3xl font-light">
              Inputs, outcomes and your priorities
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              The table shows how each input moves each score for one route. Re-weight the four
              outcomes to see which route fits your priorities.
            </p>
            <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
              <SensitivityTable
                inputs={inputs}
                strategy={tableStrategy ?? shown}
                onStrategy={setTableStrategy}
              />
              <ImportancePanel
                inputs={inputs}
                importance={importance}
                results={results}
                onChange={(k, v) => setImportance((p) => ({ ...p, [k]: v }))}
                onReset={() => setImportance(DEFAULT_IMPORTANCE)}
              />
            </div>

            <div className="mt-14">
              <Marker n="05">Decoupling point</Marker>
            </div>
            <h3 className="mt-4 font-display text-3xl font-light">Move the stock point</h3>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Where stock waits decides what is built ahead and how long a customer waits. Choosing
              a route above resets it.
            </p>
            <div className="mt-6">
              <DecouplingPanel inputs={inputs} stage={stage} onStage={setDecouple} />
            </div>
          </div>
        </section>

        {/* Method */}
        <section id="method" className="mx-auto max-w-6xl scroll-mt-4 px-5 pb-14">
          <Marker n="06">Method</Marker>
          <h2 className="mt-4 font-display text-4xl font-light">How the model works</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">
            This is a heuristic teaching model: hand-picked coefficients express textbook directions
            of effect and are not fitted to any data. Inputs are 0–100 sliders, normalised to 0–1 (P
            predictability, V variety, L supplier lead-time variability, C commonality, T
            tolerance); each score is clamped to 0–100.
          </p>
          <div className="mt-6 border-y-2 rule-strong md:hidden">
            <h3 className="sr-only">Heuristic formulas per strategy</h3>
            <dl>
              {METHOD_ROWS.map((row) => (
                <div key={row.metric} className="border-b py-4 last:border-b-0">
                  <dt className="font-medium">{row.metric}</dt>
                  <dd className="mt-3 space-y-2">
                    {METHOD_ORDER.map((id) => (
                      <div
                        key={id}
                        className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-baseline gap-3"
                      >
                        <span
                          className={`font-mono text-[11px] uppercase tracking-wider ${STRATEGY_CLASS[id].text}`}
                        >
                          {STRATEGY_META[id].short}
                        </span>
                        <span className="min-w-0 break-words font-mono text-xs leading-relaxed">
                          {row.values[id]}
                        </span>
                      </div>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="mt-6 hidden border-y-2 rule-strong md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Heuristic formulas per strategy</caption>
              <thead className="border-b bg-secondary/60 font-mono text-xs uppercase tracking-wider">
                <tr>
                  <th className="p-3">Score</th>
                  <th className="p-3">Push</th>
                  <th className="p-3">Pull</th>
                  <th className="p-3">Hybrid</th>
                </tr>
              </thead>
              <tbody className="font-mono text-xs">
                {METHOD_ROWS.map((row) => (
                  <tr key={row.metric} className="border-b last:border-b-0">
                    <th className="p-3 font-sans font-medium">{row.metric}</th>
                    {METHOD_ORDER.map((id) => (
                      <td key={id} className="p-3">
                        {row.values[id]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-sm">
              The stress test runs the same model from 0 to 100 in steps of five. It shows tied
              leaders together. The shortcut finds the nearest tested value where all current
              leaders lose first place, preferring the lower value at equal distance. The route
              diagram shows the first tied strategy in model order.
            </p>
          </div>
          <div className="mt-8 border-l-4 border-accent pl-5">
            <h3 className="font-medium">Fit index</h3>
            <div className="mt-2 font-mono text-xs leading-relaxed sm:text-sm">
              <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span>fit =</span>
                <span>[</span>
                <span className="whitespace-nowrap">0.30·(100−cost) +</span>
                <span className="whitespace-nowrap">0.25·(100−inventory) +</span>
                <span className="whitespace-nowrap">
                  w<sub>R</sub>·responsiveness +
                </span>
                <span className="whitespace-nowrap">0.15·(100−complexity)</span>
                <span>] ÷ Σw</span>
              </p>
              <p className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span>where</span>
                <span className="whitespace-nowrap">
                  w<sub>R</sub> = 0.15 + 0.30·(1−T),
                </span>
                <span className="whitespace-nowrap">each w × importance ÷ 50</span>
              </p>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Responsiveness counts for more when customers tolerate less waiting. Importance
              sliders default to 50, which leaves the base weights unchanged.
            </p>
          </div>
          <div className="mt-6 border-l-4 border-foreground pl-5">
            <h3 className="font-medium">Decoupling point</h3>
            <p className="mt-2 font-mono text-xs leading-relaxed sm:text-sm">
              lead time = 5 + (4 − d)·(15 + 10L)
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              d is the stock stage (0 Supplier … 4 Customer). Inventory and responsiveness come from
              the nearest archetype: d = 0 pull, 1–2 hybrid, 3–4 push.
            </p>
          </div>

          <div className="mt-14">
            <Marker n="07">Assumptions & limitations</Marker>
          </div>
          <div className="mt-6 grid gap-10 md:grid-cols-2">
            <div id="assumptions">
              <h2 className="font-display text-2xl">Assumptions</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                <li>One fictional consumer-technology manufacturer, one market, one period.</li>
                <li>
                  Effects are linear and independent apart from the explicit interaction terms
                  shown.
                </li>
                <li>
                  Push holds finished goods; pull holds almost nothing; hybrid holds common
                  components.
                </li>
                <li>Scenario presets are synthetic values picked to illustrate each archetype.</li>
              </ul>
            </div>
            <div id="limitations" className="scroll-mt-4">
              <h2 className="font-display text-2xl">Limitations</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                <li>
                  An educational heuristic — not an optimiser, forecast, recommendation or cost
                  model.
                </li>
                <li>
                  No real company, data, prices or service levels; scores are relative, unitless
                  0–100 values.
                </li>
                <li>
                  Ignores capacity, transport modes, network geography, capital cost and
                  multi-echelon effects.
                </li>
                <li>Not a recreation of the original assignment, case study or its conclusions.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Coursework */}
        <section id="coursework" className="mx-auto max-w-6xl scroll-mt-4 px-5 pb-16">
          <Marker n="08">Coursework mapping</Marker>
          <h2 className="mt-4 font-display text-4xl font-light">Coursework theme mapping</h2>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
            General themes from the SRH University supply-chain coursework (2023–2024) that informed
            what this prototype lets you explore. This independent 2026 rebuild uses Lovable and AI
            assistance. It models only push–pull planning with synthetic data. The collaborative TCL
            Multimedia coursework considered four student proposals.
          </p>
          <ul className="mt-4 text-sm">
            {OPTIONS.map((o) => (
              <li key={o}>— {o}</li>
            ))}
          </ul>
          <dl className="mt-6 grid border-t sm:grid-cols-2 lg:grid-cols-3">
            {[
              [
                "Strategic alignment",
                "Fit index weights responsiveness against efficiency based on customer tolerance.",
              ],
              [
                "Smart products & services",
                "Context only: the coursework’s “dual+” and ecosystem proposals are not modelled here.",
              ],
              [
                "Push / pull planning",
                "Three archetypes and the moving stock-holding point in the flow diagram.",
              ],
              [
                "Supplier flexibility",
                "Lead-time variability slider and its effect on pull and hybrid.",
              ],
              [
                "Product variety",
                "Variety slider raising push inventory and all complexity scores.",
              ],
              [
                "Network choices",
                "Where stock sits along supplier → customer; deeper network design is out of scope.",
              ],
            ].map(([t, d], i) => (
              <div key={t} className="border-b py-4 pr-6">
                <dt className="font-medium">
                  <span className="mr-2 font-mono text-[11px] text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {t}
                </dt>
                <dd className="mt-1 text-xs text-muted-foreground">{d}</dd>
              </div>
            ))}
          </dl>
          <ul
            className="mt-8 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground"
            aria-label="Skills demonstrated"
          >
            {SKILLS.map((s) => (
              <li key={s}>+ {s}</li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-5">
        <div className="space-y-1 border-t-2 rule-strong py-8 text-xs text-muted-foreground">
          <p>
            University project (SRH University), collaborative coursework on the TCL Multimedia case,
            2023–2024; independently rebuilt as an interactive demo in 2026. Built by Harsh Patil
            with Lovable and AI assistance.
          </p>
          <p>All data is synthetic; the manufacturer is fictional. MIT licence for this rebuild.</p>
          <p className="pt-2 text-foreground">
            Built by Harsh Patil ·{" "}
            <a
              href="https://linkedin.com/in/harshpatil05"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-accent"
            >
              LinkedIn
            </a>
            {" · "}
            <a
              href="https://github.com/harshpatil01"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-accent"
            >
              GitHub
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
