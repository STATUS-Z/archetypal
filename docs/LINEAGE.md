# Lineage — LearnHarness → Archetypal

Archetypal begins from the STATUS-Z fork of
[LearnHarness](https://github.com/STATUS-Z/learnharness)
(upstream [amosblomqvist/learnharness](https://github.com/amosblomqvist/learnharness)).
The fork tracks upstream `main`. As of 2026-12-27 that tip is `b7b325f9`
(LearnHarness 0.9.3). Archetypal keeps its own shape-keyed library; it does not
absorb the LearnHarness app.

## What transfers

LearnHarness stores **propositions** and **reasoning chains** with message-granular
provenance — objective knowledge extracted post-hoc from teaching, not mastery scores.
Teaching methodology treats understanding as a graph: held propositions as nodes,
derivations as edges, foundations as unconditional leaves.

Archetypal keeps that graph discipline and changes the key:

| LearnHarness | Archetypal |
|---|---|
| Topic / session provenance primary for clustering | **Shape** primary for retrieval |
| Teaching/practice agents over a lesson plan | Controller-agnostic resumption |
| Full Next.js + Electron product surface | Core library first — store, retrieve, resume |

## What does not transfer

- The desktop app, Electron host, provider billing, dictation, or plugin runtime
- Learner mastery / grade semantics (LH already excludes these from the graph)
- Prompt assets and teacher/prober agent loops

Those stay in the LearnHarness fork. Archetypal is the portable half: shape-keyed
memory that another body (agent, person, vessel) can resume without replaying a
transcript.

## Attribution

Concepts adapted under the LearnHarness AGPL-3.0 lineage for the fork at
`STATUS-Z/learnharness`. Archetypal's own implementation in this repository is
original TypeScript (MIT) and is not a copy of LearnHarness source files.
