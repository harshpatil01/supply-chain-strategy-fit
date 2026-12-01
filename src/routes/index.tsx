import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowDown, BookOpen } from "lucide-react";
import { Controls } from "@/components/explorer/Controls";
import { FlowDiagram } from "@/components/explorer/FlowDiagram";
import { MetricBars, StrategyCards } from "@/components/explorer/Comparison";
import { STRATEGY_CLASS } from "@/components/explorer/strategy-style";
import { SCENARIOS, STRATEGY_META, bestFit, evaluate, explainFit, type Inputs, type StrategyId } from "@/lib/model";
import { cn } from "@/lib/utils";

const TITLE = "Supply Chain Strategy Fit Explorer — interactive learning prototype";
const DESC =
  "A 2026 independent rebuild informed by SRH Hamburg coursework themes: compare push, pull and hybrid postponement on synthetic data with transparent heuristic scores.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const SKILLS = [
  "Corporate ↔ supply-chain strategy alignment",
  "Push / pull & postponement trade-offs",
  "Transparent scenario modelling",
  "Interactive data communication",
];

function Index() {
  const first = SCENARIOS[0]!;
  const [inputs, setInputs] = useState<Inputs>(first.inputs);
  const [scenarioId, setScenarioId] = useState<string | null>(first.id);
  const [flowStrategy, setFlowStrategy] = useState<StrategyId | null>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  const results = useMemo(() => evaluate(inputs), [inputs]);
  const best = useMemo(() => bestFit(inputs), [inputs]);
  const reasons = useMemo(() => explainFit(inputs), [inputs]);
  const shown = flowStrategy ?? best.id;

  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <span className="min-w-0 truncate font-display text-base">Supply Chain Strategy Fit Explorer</span>
          <nav aria-label="Sections" className="hidden gap-5 text-sm text-muted-foreground sm:flex">
            <a href="#explore" className="hover:text-foreground">Explorer</a>
            <a href="#method" className="hover:text-foreground">Method</a>
            <a href="#limitations" className="hover:text-foreground">Limitations</a>
            <a href="#coursework" className="hover:text-foreground">Coursework mapping</a>
          </nav>
        </div>
      </header>

      <main>
        {/* Overview */}
        <section className="mx-auto max-w-6xl px-5 pb-12 pt-10 sm:pt-14">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div className="animate-rise">
              <p className="font-mono text-xs uppercase tracking-widest text-accent">
                University Project (SRH Hamburg) · Independent 2026 rebuild
              </p>
              <h1 className="mt-3 font-display text-4xl leading-[1.05] sm:text-5xl">Supply Chain Strategy Fit Explorer</h1>
              <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
                How should a fictional consumer-technology manufacturer balance <em>cost</em>, <em>responsiveness</em>,{" "}
                <em>inventory exposure</em> and <em>operating complexity</em> as demand, product variety and supplier lead
                times change?
              </p>
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Skills demonstrated">
                {SKILLS.map((s) => (
                  <li key={s} className="rounded-full border bg-card px-3 py-1 text-xs">{s}</li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href="#explore" className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                  <ArrowDown className="size-4" aria-hidden /> Try a scenario
                </a>
                <a href="#method" className="inline-flex items-center gap-2 rounded-md border bg-card px-4 py-2.5 text-sm font-medium hover:bg-secondary">
                  <BookOpen className="size-4" aria-hidden /> How the model works
                </a>
              </div>
            </div>

            <aside className="animate-rise rounded-xl border-l-4 border-accent bg-card p-5 [animation-delay:120ms]" aria-labelledby="read30">
              <h2 id="read30" className="font-mono text-xs uppercase tracking-widest text-accent">Read this in 30 seconds</h2>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li><strong>What:</strong> a decision-support <em>learning simulator</em> comparing three planning archetypes — push, pull and hybrid postponement.</li>
                <li><strong>Shows:</strong> strategy alignment thinking, transparent heuristic scoring, and clear trade-off communication.</li>
                <li><strong>Context:</strong> informed by general SRH Hamburg coursework themes. The original coursework analysis was collaborative; this rebuild is independent, made with Lovable and AI assistance.</li>
                <li><strong>Data:</strong> a wholly fictional manufacturer and fully synthetic inputs and results. Not professional supply-chain work, not a business deployment.</li>
              </ul>
            </aside>
          </div>

          <section aria-labelledby="glance" className="mt-10 rounded-xl border bg-card p-5">
            <h2 id="glance" className="font-display text-xl">Coursework question → options considered → what this demo explores</h2>
            <div className="mt-4 grid gap-5 text-sm md:grid-cols-3">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-accent">01 · Coursework question</p>
                <p className="mt-2">In substance: how should a global TV manufacturer improve its production and delivery supply-chain capability while shifting toward smart products and services in a changing market?</p>
                <p className="mt-2 text-xs text-muted-foreground">Collaborative SRH Hamburg Supply Chain Planning coursework (Semester 1). Paraphrased; no case text reproduced.</p>
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-accent">02 · Routes proposed in the coursework</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  <li>Supplier investment / backward integration</li>
                  <li>Vertical integration and ecosystem building</li>
                  <li>A “dual+” direction: intelligence + Internet, products + services</li>
                  <li>Push–pull planning</li>
                </ul>
                <p className="mt-2 text-xs text-muted-foreground">Student proposals for discussion — not implemented, verified or measured company outcomes.</p>
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-accent">03 · What this 2026 demo lets you explore</p>
                <p className="mt-2">One of those themes — push, pull and hybrid postponement planning — as an independent heuristic simulator for a <strong>fictional</strong> manufacturer with <strong>synthetic</strong> inputs.</p>
                <p className="mt-2 text-xs text-muted-foreground">Independent rebuild with Lovable and AI assistance. Not the original case solution; no case data, results or slide visuals.</p>
              </div>
            </div>
          </section>

          <div className="mt-10 rounded-xl border bg-secondary/60 p-5">
            <h2 className="font-display text-xl">How to explore</h2>
            <ol className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
              <li><span className="font-mono text-accent">01</span> Pick <em>Stable</em>, <em>Volatile</em> or <em>High-variety</em> to load a preset.</li>
              <li><span className="font-mono text-accent">02</span> Move a slider and watch the four scores and the fit index re-rank live.</li>
              <li><span className="font-mono text-accent">03</span> Read “Why this fits” and switch the flow diagram to see where stock sits.</li>
            </ol>
          </div>
        </section>

        {/* Explorer */}
        <section id="explore" className="scroll-mt-4 border-y bg-muted/40">
          <div className="mx-auto max-w-6xl px-5 py-12">
            <h2 className="font-display text-3xl">Try a scenario</h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Every number on this page is synthetic and comes from the simple formulas listed under “How the model works”.
            </p>
            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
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
              <div className="min-w-0 space-y-6">
                <div aria-live="polite">
                  <StrategyCards results={results} bestId={best.id} />
                </div>
                <div className={cn("rounded-xl border-l-4 bg-card p-5", STRATEGY_CLASS[best.id].border)}>
                  <h3 className="font-display text-lg">Why {STRATEGY_META[best.id].name} currently fits best</h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                    {reasons.map((r) => <li key={r}>{r}</li>)}
                  </ul>
                  <p className="mt-3 text-xs text-muted-foreground">
                    “Fit” is a heuristic index for learning, not a recommendation. Close scores mean the trade-off is genuinely balanced.
                  </p>
                </div>
              </div>
            </div>

            <h3 className="mt-10 font-display text-2xl">Live comparison</h3>
            <div className="mt-4"><MetricBars results={results} /></div>

            <h3 className="mt-10 font-display text-2xl">Where the push/pull boundary sits</h3>
            <p className="mt-1 text-sm text-muted-foreground">Defaults to the current best fit; choose another strategy to compare.</p>
            <div className="mt-4">
              <FlowDiagram strategy={shown} onStrategy={setFlowStrategy} playing={playing} onTogglePlay={() => setPlaying((p) => !p)} />
            </div>
          </div>
        </section>

        {/* Method */}
        <section id="method" className="mx-auto max-w-6xl scroll-mt-4 px-5 py-14">
          <h2 className="font-display text-3xl">How the model works</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">
            Inputs are 0–100 sliders, normalised to 0–1 (P predictability, V variety, L supplier lead-time variability,
            C commonality, T tolerance). Each score is a hand-written linear heuristic clamped to 0–100. Coefficients are
            illustrative assumptions chosen to express textbook directions of effect — they are not fitted to any data.
          </p>
          <div className="mt-6 overflow-x-auto rounded-xl border bg-card">
            <table className="w-full min-w-[640px] text-left text-sm">
              <caption className="sr-only">Heuristic formulas per strategy</caption>
              <thead className="border-b bg-secondary/60 font-mono text-xs uppercase tracking-wider">
                <tr><th className="p-3">Score</th><th className="p-3">Push</th><th className="p-3">Pull</th><th className="p-3">Hybrid</th></tr>
              </thead>
              <tbody className="font-mono text-xs">
                <tr className="border-b"><th className="p-3 font-sans font-medium">Cost pressure ↓</th><td className="p-3">25+35(1−P)+25V</td><td className="p-3">35+30L+15V</td><td className="p-3">40+20(1−C)+15V(1−C)+10L</td></tr>
                <tr className="border-b"><th className="p-3 font-sans font-medium">Inventory exposure ↓</th><td className="p-3">30+40(1−P)+20V+10L</td><td className="p-3">15+10L</td><td className="p-3">20+25(1−C)+15(1−P)</td></tr>
                <tr className="border-b"><th className="p-3 font-sans font-medium">Responsiveness ↑</th><td className="p-3">90−35(1−P)−20V</td><td className="p-3">70−40L−10V</td><td className="p-3">55+25C−20L</td></tr>
                <tr><th className="p-3 font-sans font-medium">Complexity ↓</th><td className="p-3">30+25V+10L</td><td className="p-3">35+25L+15V</td><td className="p-3">45+20(1−C)+10V</td></tr>
              </tbody>
            </table>
          </div>
          <div className="mt-6 rounded-xl border bg-card p-5">
            <h3 className="font-medium">Fit index</h3>
            <p className="mt-2 font-mono text-xs sm:text-sm">
              fit = [0.30·(100−cost) + 0.25·(100−inventory) + w<sub>R</sub>·responsiveness + 0.15·(100−complexity)] ÷ Σw,
              where w<sub>R</sub> = 0.15 + 0.30·(1−T)
            </p>
            <p className="mt-2 text-sm text-muted-foreground">Responsiveness counts for more when customers tolerate less waiting.</p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div id="assumptions">
              <h2 className="font-display text-2xl">Assumptions</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                <li>One fictional consumer-technology manufacturer, one market, one period.</li>
                <li>Effects are linear and independent apart from the explicit interaction terms shown.</li>
                <li>Push holds finished goods; pull holds almost nothing; hybrid holds common components.</li>
                <li>Scenario presets are synthetic values picked to illustrate each archetype.</li>
              </ul>
            </div>
            <div id="limitations" className="scroll-mt-4">
              <h2 className="font-display text-2xl">Limitations</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                <li>An educational heuristic — not an optimiser, forecast, recommendation or cost model.</li>
                <li>No real company, data, prices or service levels; scores are relative, unitless 0–100 values.</li>
                <li>Ignores capacity, transport modes, network geography, capital cost and multi-echelon effects.</li>
                <li>Not a recreation of the original assignment, case study or its conclusions.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Coursework */}
        <section id="coursework" className="scroll-mt-4 border-t bg-muted/40">
          <div className="mx-auto max-w-6xl px-5 py-14">
            <h2 className="font-display text-3xl">Coursework theme mapping</h2>
            <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
              General themes from SRH Hamburg supply-chain coursework that informed what this prototype lets you explore. No case
              text, company names, data, charts, scores or conclusions from any paid case study are reproduced.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Strategic alignment", "Fit index weights responsiveness against efficiency based on customer tolerance."],
                ["Smart products & services", "Context only: the coursework’s “dual+” and ecosystem proposals are not modelled here."],
                ["Push / pull planning", "Three archetypes and the moving stock-holding point in the flow diagram."],
                ["Supplier flexibility", "Lead-time variability slider and its effect on pull and hybrid."],
                ["Product variety", "Variety slider raising push inventory and all complexity scores."],
                ["Network choices", "Where stock sits along supplier → customer; deeper network design is out of scope."],
              ].map(([t, d]) => (
                <div key={t} className="rounded-xl border bg-card p-4">
                  <h3 className="font-medium">{t}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto max-w-6xl space-y-1 px-5 py-8 text-xs text-muted-foreground">
          <p>University Project (SRH Hamburg) — rebuilt as an interactive demo in 2026, independently, with Lovable and AI assistance.</p>
          <p>The original coursework analysis was collaborative. All data is synthetic; the manufacturer is fictional. MIT licence for this rebuild.</p>
        </div>
      </footer>
    </div>
  );
}
