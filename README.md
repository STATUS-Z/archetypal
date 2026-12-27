<div align="center">

# Archetypal

**Same intelligence, different body.**

*The learning harness half — now building.*

</div>

---

## What this is

The harness that keeps the intelligence when the body changes.

A controller — a model, a person, an agent — accumulates understanding while pursuing something. Then the
pursuit shifts, the session ends, the body is swapped, and that understanding is gone. Not because it was
wrong, but because it was never separated from the thing it was attached to.

Archetypal exists to make the separation explicit. It stores understanding **by shape** rather than by
topic, so a pattern learned while reading a decompiler applies when reading a contract, and a pattern
learned while reading a contract applies when reading a database schema.

## Status

Stage one is live in this repository:

| Module | Role |
|---|---|
| `src/shapes.ts` | Shape kinds + structural fingerprints |
| `src/store.ts` | Assert / link ledgers (fingerprint identity, provenance union) |
| `src/retrieve.ts` | Shape-keyed retrieval (exact → kind → neighbor) |
| `src/resume.ts` | Cross-controller summary → resume text (O(state), not O(transcript)) |

Lineage and what transfers from LearnHarness:
**[docs/LINEAGE.md](docs/LINEAGE.md)** · upstream [`amosblomqvist/learnharness`](https://github.com/amosblomqvist/learnharness)

```bash
npm install
npm run build
npm run smoke
npm test
```

## The claim

Two controllers working on the same problem should converge, and the convergence should be recoverable
without replaying either one's transcript.

That is the whole thesis. Everything below is machinery in service of it.

## Why shape and not topic

A topic-keyed store is a filing cabinet. It works until the question crosses a boundary — and the
interesting questions always cross a boundary.

A shape-keyed store answers a different question: *what kind of thing is this?* A claim with no provenance
is the same shape whether it appears in a bug report or a financial filing. A dead end is the same shape
whether it was a failed query or a rejected hypothesis. The shape is what transfers; the topic is what
does not.

## The two halves

| | |
|---|---|
| **Retrieval** | Given a new situation, find the shapes that match, not the topics that rhyme. |
| **Resumption** | Restore a controller's state from a shape-keyed summary instead of a transcript replay. |

Resumption is the one that matters economically. A transcript replay costs O(context) and grows without
bound. A shape-keyed summary costs O(state) and does not.

## Relationship to Hello World Tree

Two halves of one substrate, built in parallel and kept apart on purpose.

| | Hello World Tree | Archetypal |
|---|---|---|
| Reads | artifacts | controllers |
| Produces | structure of a system | transferable understanding |
| Question | what *is* this? | what did we *learn*? |
| Failure | a graph that lies | a lesson that does not transfer |

They share the same conviction: the thing worth keeping is the invariant, and the invariant is what
survives the artifact changing.

---

<div align="center">

<sub>**artifact in, proof out** — the other half is at **[helloworldtree](https://github.com/STATUS-Z/helloworldtree)**</sub>

</div>

## License

Archetypal's own work is under the Na'at Keystone License in `LICENSE`, the same
license used by [Digitalplanets/hos](https://github.com/Digitalplanets/hos).

The vendored LearnHarness engine keeps the licenses LearnHarness ships. See
`vendor/learnharness/LICENSE`, `licenses/`, and `NOTICE`.
