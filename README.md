# Supply Chain Strategy Fit

**Push, Pull & Hybrid Strategy Analysis**

> University project (SRH University), collaborative coursework on the TCL Multimedia case, 2023–2024; independently rebuilt as an interactive demo in 2026.

**Live demo:** [supply-chain-strategy-fit.lovable.app](https://supply-chain-strategy-fit.lovable.app)

**Code:** [github.com/harshpatil01/supply-chain-strategy-fit](https://github.com/harshpatil01/supply-chain-strategy-fit)

Analysis of a global TV manufacturer's supply chain strategy — supplier integration, the shift to smart products and services, and push–pull planning — explored here as a push/pull/hybrid strategy-fit simulator.

The company modelled here is fictional and no case data is used.

An interactive learning simulator that asks: *how should a fictional consumer-technology manufacturer balance cost, responsiveness, inventory exposure and operating complexity as demand, product variety and supplier lead times change?* It compares three planning archetypes — **forecast-led push**, **order-led pull** and **hybrid postponement** — using transparent, explicitly defined heuristic scores.

## For recruiters (30 seconds)
- **Demonstrates:** supply-chain strategy alignment, push/pull and postponement trade-offs, transparent scenario modelling, clear data communication.
- **What it is:** an educational heuristic prototype. Not professional supply-chain work, not a business deployment, not an optimiser or forecast.
- **Data:** a wholly fictional manufacturer and fully synthetic inputs and results.

## Coursework question → options considered → what this demo explores
- **Coursework question (paraphrased):** how should a global TV manufacturer improve its production and delivery supply-chain capability while shifting toward smart products and services in a changing market? (Collaborative SRH University coursework, Semester 1, Supply Chain Planning, 2023–2024.)
- **Routes proposed in the coursework:** supplier investment / backward integration; vertical integration and ecosystem building; a “dual+” direction (intelligence + Internet, products + services); push–pull planning. These were student proposals for discussion — not implemented, verified or measured company outcomes.
- **What this demo explores:** the push–pull planning theme only, as Harsh Patil's independent 2026 rebuild: a heuristic simulator of push, pull and hybrid postponement for a fictional manufacturer with synthetic inputs, made with Lovable and AI assistance. The other coursework routes remain context and are not modelled. This is not the original case solution or a real business recommendation.

## Source and theme note
Informed only by general SRH University coursework themes (2023–2024): aligning corporate and supply-chain strategy, push/pull planning, supplier flexibility, product variety and network choices. The original coursework analysis was collaborative. This repository is an independent 2026 rebuild by Harsh Patil, made with Lovable and AI assistance. It contains no case-study text, case dataset, original numerical results, slide visuals, paid material, charts, scores, conclusions or distinctive case details, and is not a recreation of the original assignment.

## Synthetic-data notice
Every input, preset and result is synthetic. Scores are unitless 0–100 values meant for comparison within the app only.

## Strategy stress test

University Project (SRH University) · Rebuilt as an interactive demo in 2026.

Select a scenario and vary one input from 0 to 100 in steps of five. The chart and CSV use the same fit scores as the simulator, holding the remaining inputs and importance settings fixed. A tie shows both leaders. The shortcut jumps to the closest tested value where all current leaders drop out of first place, choosing the lower value at equal distance.

Try Stable demand with default priorities. Push leads at 85, Push and Pull tie at 70, and Pull leads at 65. These illustrative scores depend on the assumed formulas. The CSV includes all five inputs, four priorities, three fit scores and the leaders for every run.

## Features
Visual direction: an editorial decision workbench — warm ivory paper, deep ink typography, a restrained safety-orange accent, numbered § section markers and thin rule lines instead of dashboard cards.

- Opening spread with the decision question, a compact coursework/rebuild disclosure and one large annotated route illustration (Fig. 1: supplier → components → configuration → distribution → customer). On phones, the same five stages become a vertical route with no sideways swipe.
- Route-selection rail for push, pull and hybrid postponement with a fit index each; choosing a route moves the decoupling point and reroutes the material and order markers. Motion is illustrative, never a live feed.
- “Decision parameters” instrument panel: three presets (stable demand, volatile demand, high-variety mix) and five editable synthetic gauges, with a plain-language “why this fits” annotation.
- Strategy profile: one 0–100 scale per metric (cost pressure, inventory exposure, responsiveness, complexity) with a marker per route.
- Method formulas keep a semantic table on wider screens and switch to labelled metric groups on phones; the fit equation wraps by term.
- “What drives the fit”: an input → outcome table showing how many points each input moves each score for the chosen route, plus four outcome-importance sliders that re-rank the routes live.
- Decoupling-point slider: move the stock point from supplier to customer and see where stock sits, stages built to forecast vs to order, expected customer lead time, inventory exposure and responsiveness.
- A “Key takeaway” sentence that updates with the scenario and priorities.
- Pause/play control; `prefers-reduced-motion` starts paused with static markers. Keyboard-accessible controls (arrow keys on the route rail), visible focus, phone-friendly layout.

## Formulas
Inputs normalised to 0–1: P predictability, V variety, L supplier lead-time variability, C commonality, T customer lead-time tolerance. Scores clamped to 0–100.

| Score | Push | Pull | Hybrid |
| --- | --- | --- | --- |
| Cost pressure (lower better) | 25+35(1−P)+25V | 35+30L+15V | 40+20(1−C)+15V(1−C)+10L |
| Inventory exposure (lower better) | 30+40(1−P)+20V+10L | 15+10L | 20+25(1−C)+15(1−P) |
| Responsiveness (higher better) | 90−35(1−P)−20V | 70−40L−10V | 55+25C−20L |
| Complexity (lower better) | 30+25V+10L | 35+25L+15V | 45+20(1−C)+10V |

Fit index = [0.30·(100−cost) + 0.25·(100−inventory) + w_R·responsiveness + 0.15·(100−complexity)] ÷ Σw, with w_R = 0.15 + 0.30·(1−T); each weight is then multiplied by its outcome importance ÷ 50 (sliders default to 50, leaving the base weights unchanged).

Decoupling point d (0 Supplier … 4 Customer): expected customer lead time = 5 + (4 − d)·(15 + 10L), on a 0–100 relative scale. Inventory exposure and responsiveness come from the nearest archetype (d = 0 pull, 1–2 hybrid, 3–4 push).

Coefficients are illustrative assumptions, not fitted to data. Source: `src/lib/model.ts`.

## How to run
```bash
bun install
bun run dev      # http://localhost:8080
bun run test     # calculation tests in src/test/model.test.ts
```

## Limitations
- Educational heuristic only — not an optimiser, forecast, recommendation or cost model.
- Linear effects; ignores capacity, transport, network geography, capital cost and multi-echelon dynamics.
- Presets were chosen to illustrate each archetype; they are not evidence about any real business.

## Author
Built by Harsh Patil · [LinkedIn](https://linkedin.com/in/harshpatil05) · [GitHub](https://github.com/harshpatil01)

## Attribution
The 2026 interactive implementation is an independent rebuild by Harsh Patil, made with AI assistance (Lovable). The original SRH University coursework (2023–2024) was collaborative work, and this project does not claim sole authorship of it.

## Licence
MIT for the code of this rebuild — see [LICENSE](LICENSE).
