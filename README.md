# SecondSpan

Plan tomorrow’s cuts before opening today’s stock. See when one fewer bar also means more short scrap.

Open [index.html](index.html) in a modern browser. No install, server, API key or sign-in is required. This directory can also be served as a static site. The optional checks require Node.js 18 or later and no packages.

## Reproduce the result

1. Select The split remainder, compare A first and Together, then export the selected layout. The joint plan opens two 3,000 mm bars. Stock S2 retains 994 mm after A. Its last piece leaves 11 mm. S1 has 194 mm left.
2. Select Just 20 mm longer. Although the length bound remains two, no legal two-bar combination exists. Select Storage restriction to see what changes when a remainder must reach 1,100 mm to cross batches.
3. Select the default again and run the 500 simulations. Load a case with more scrap. Inspect the trade-off before deciding which layout to use.

## Algorithm and assumptions

One cut consumes one finished length plus one kerf, even at a bar end. Only one stock size is allowed. A part cannot span bars. If a bar serves both batches, all its A pieces precede all its B pieces and the intervening remainder must meet the keep threshold. Short scrap is the final tail below that threshold. Kerf is accounted separately. No trim, machine setup, defects, handling costs or future demand beyond B are modeled.

The exact recurrence anchors the lowest remaining bit and tries feasible subsets containing that piece. Cost compares bars first, then short scrap in mm, then the number of bars passed from A to B. Anchoring avoids permuting equivalent bars. Worst-case time is O(3^n) and memory is O(2^n). At 17–80 pieces the planner compares layouts based on separate batches, sequential reuse and typed order. Single batches with 16 or fewer parts can still use exact subproblems. A matching length lower bound proves only the bar count.

## Evidence

- Run `node verify.cjs` for 800 seeded, small jobs. An independent search places each piece on every available bar or opens a new one. It compares the objective triple, checks all part identities, the storage rule and length conservation. It also exercises 16, 17, 22, 50 and 80 pieces.
- Run `node benchmark.cjs > sample.csv` to reproduce paired-orders.csv. Each of the 500 independent pairs starts with identical 3,000 mm stock, 3 mm kerf and 300 mm minimum storage. The generator draws 3–6 pieces in A and 1–4 in B, with 37 discrete lengths from 300 to 2,100 mm. Seed 20261212. No carryover between pairs.
- A first solves A alone, then fits B in descending order into the tightest feasible remainder or a new bar. Joint planning has advance demand information. The comparison describes this policy choice, not an advantage over every cutting optimizer.
- Total short scrap was 69,774 mm under A first and 35,798 mm jointly. It fell on 267 pairs, tied on 167 and rose on 66. Kerf was 10,446 mm under each policy. Unused inventory can still have future value. No emissions conversion is applied.

## Build history and AI disclosure

The initial single-order prototype and this two-order version were developed on December 12, 2026 during GenHacks. The prototype had the working name Kerf. The project was renamed after finding an unrelated public optimizer with that name. The solver and interface here are separate implementations.

OpenAI ChatGPT and Codex (GPT-6) were used extensively for project ideation, interface design, implementation, test generation and execution, debugging, writing and demo preparation. The project was requested as a solo, AI-assisted entry. The examples are illustrative. The work does not claim unaided authorship or a user study.

The app uses HTML, CSS, JavaScript and browser APIs. It runs without runtime libraries, remote services, external datasets or API keys. Development and validation used Node.js, Microsoft Edge, Python and PowerShell. The demo uses captured application states with a caption and highlight overlay, Microsoft Zira synthetic narration and FFmpeg encoding.

## Design references

- [TxsharDev/Kerf](https://github.com/TxsharDev/Kerf) illustrates the value of tracking real remnants. SecondSpan addresses two known orders without a persistent inventory.
- [Cutting Optimizer Web](https://github.com/OlegTagay/cutting-optimizer-web) informed the explicit treatment of cut width and reusable lengths.

These are references for ideas. No source files, images, datasets or libraries from those projects are included.
