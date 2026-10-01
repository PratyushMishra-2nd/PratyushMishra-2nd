<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-network-dark.svg">
  <img alt="Four public lines - agents, retrieval, systems, groundwork - above a closed production mainline. Named stations: SignalLens, DiligenceReady, Browser Agent, LexGuard, Typeahead." src="assets/hero-network-light.svg" width="880">
</picture>

---

<a href="https://github.com/PratyushMishra-2nd/SignalLens">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/station-01-signallens-dark.svg">
  <img alt="Station 01, agents line — SignalLens. Plans what to watch, waits for approval, verifies, routes." src="assets/station-01-signallens-light.svg" width="880">
</picture>
</a>

<a href="https://github.com/PratyushMishra-2nd/DiligenceReady">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/station-02-diligenceready-dark.svg">
  <img alt="Station 02, systems line — DiligenceReady. Books, GST and bank reconciled nightly; every rupee a SQL aggregate." src="assets/station-02-diligenceready-light.svg" width="880">
</picture>
</a>

<a href="https://github.com/PratyushMishra-2nd/Website-Automation-Agent">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/station-03-browser-agent-dark.svg">
  <img alt="Station 03, agents line — Browser Agent. Reads the screenshot, decides, clicks." src="assets/station-03-browser-agent-light.svg" width="880">
</picture>
</a>

<a href="https://github.com/PratyushMishra-2nd/PROMPTWARS">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/station-04-lexguard-dark.svg">
  <img alt="Station 04, retrieval line — LexGuard. Staged contract analysis, streamed, behind four security controls." src="assets/station-04-lexguard-light.svg" width="880">
</picture>
</a>

<a href="https://github.com/PratyushMishra-2nd/Distributed-Search-Suggestion-System">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/station-05-typeahead-dark.svg">
  <img alt="Station 05, systems line — Search Suggestion System. Prefix query across a hash ring." src="assets/station-05-typeahead-light.svg" width="880">
</picture>
</a>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/station-06-trackaroo-dark.svg">
  <img alt="Mainline, in production — Trackaroo, an operations platform for vehicle dealerships. Shape published, contents withheld." src="assets/station-06-trackaroo-light.svg" width="880">
</picture>

---

<details>
<summary><b>The rest of the network</b> — everything else that is public</summary>

<br>

| Line | Stop | What it is |
|---|---|---|
| Agents | [Website Cloner Agent](https://github.com/PratyushMishra-2nd/AI-Agent-CLI-Tool) | Scrapes a URL, writes a single self-contained page that resembles it. One JSON action per turn. |
| Retrieval | [Marginalia](https://github.com/PratyushMishra-2nd/Google-NotebookLM-RAG) | NotebookLM rebuilt to understand it: query rewriting, LLM-as-judge reranking, answers that cite the page. |
| Retrieval | [Sankalp](https://github.com/PratyushMishra-2nd/Sankalp-SIH) | SIH: field progress reports turned into schedule-ready actuals against Primavera P6. The model fills slots; a `Decimal` engine computes the percentage, and refuses to guess. |
| Groundwork | [Congestion pricing KPI](https://github.com/PratyushMishra-2nd/FDE_ASSIGNMENT) | NYC taxi data through validation to one decision, with placebo checks. The answer is stated only as narrowly as the evidence allows. |
| Groundwork | [HTTP/1.1 server](https://github.com/PratyushMishra-2nd/HTTP_Calculator-Server) | Raw sockets, no framework, keep-alive. Mostly about working out where one request ends and the next begins. |

</details>

<details>
<summary><b>What I am actually interested in</b></summary>

<br>

Agents that take actions, not agents that chat. Retrieval that can show its source. The unglamorous
middle of a system — the ring, the bucket, the queue, the migration — because that is where a demo
either becomes a product or quietly stops working.

Most of what I know came from the same loop: build it small and ugly, put it in front of someone who
depends on it, then find out which part was wrong. A report that took thirty seconds taught me more
about N+1 queries than any article did.

</details>

<details>
<summary><b>Currently</b></summary>

<br>

Co-founder and engineer at <b>Trackaroo</b> in Bangalore since December 2024, and reading computer
science at <b>Scaler School of Technology</b>. Trackaroo is a commercial product in daily use, so its
code, schema and customers stay closed — what I can say about it is on its plate above.

Working through distributed systems, retrieval and agent tooling in the open. If something here is
useful to you, take it.

</details>

<sub>Drawn from <code>tools/build.js</code> — one geometry definition, two inks, no third-party widgets.<br>
The contribution graph below is GitHub's own; no point drawing it twice.</sub>
