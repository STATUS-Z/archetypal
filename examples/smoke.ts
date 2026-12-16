/**
 * Smoke: two controllers converge on the same shapes; the second resumes
 * without replaying the first's transcript.
 */

import { ShapeStore, retrieve, resume, summarize } from "../dist/index.js";

const at = new Date().toISOString();

const store = new ShapeStore();

const f = store.assert({
  kind: "foundation",
  statement: "The invariant is what survives the artifact changing.",
  provenance: { controllerId: "decompiler-agent", sourceId: "session-a", at },
});

const t = store.assert({
  kind: "transfer",
  statement: "A claim without provenance is the same shape in code and contracts.",
  provenance: { controllerId: "decompiler-agent", sourceId: "session-a", at },
});

store.link({
  premises: [f.id],
  conclusion: t.id,
  provenance: { controllerId: "decompiler-agent", sourceId: "session-a", at },
});

const hits = retrieve(store, {
  kind: "transfer",
  statement: "A claim without provenance is the same shape in code and contracts.",
});

const summary = summarize(store, "schema-agent");
const resumed = resume({
  ...summary,
  controllerId: "schema-agent",
});

console.log("hits:", hits.map((h) => `${h.reason}:${h.record.label}`).join(", "));
console.log("--- resume ---");
console.log(resumed.resumeText);
