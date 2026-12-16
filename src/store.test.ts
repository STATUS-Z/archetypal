import assert from "node:assert/strict";
import { test } from "node:test";
import { ShapeStore } from "./store.js";
import { retrieve } from "./retrieve.js";
import { resume, summarize } from "./resume.js";

const now = () => new Date().toISOString();

test("assert merges by fingerprint and unions provenance", () => {
  const store = new ShapeStore();
  const a = store.assert({
    kind: "foundation",
    statement: "A dead vessel has no data flow.",
    provenance: { controllerId: "c1", sourceId: "s1", at: now() },
  });
  const b = store.assert({
    kind: "foundation",
    statement: "A dead vessel has no data flow.",
    provenance: { controllerId: "c2", sourceId: "s2", at: now() },
  });
  assert.equal(a.id, b.id);
  assert.equal(store.all().length, 1);
  assert.equal(b.provenance.length, 2);
});

test("retrieve prefers exact shape fingerprint", () => {
  const store = new ShapeStore();
  store.assert({
    kind: "claim",
    statement: "Shape keys transfer across domains.",
    provenance: { controllerId: "c1", sourceId: "s1", at: now() },
  });
  store.assert({
    kind: "dead_end",
    statement: "Topic rhyme without structural match.",
    provenance: { controllerId: "c1", sourceId: "s1", at: now() },
  });
  const hits = retrieve(store, {
    kind: "claim",
    statement: "Shape keys transfer across domains.",
  });
  assert.ok(hits[0]);
  assert.equal(hits[0].reason, "exact");
  assert.equal(hits[0].record.kind, "claim");
});

test("resume projects a portable summary text", () => {
  const store = new ShapeStore();
  const foundation = store.assert({
    kind: "foundation",
    statement: "Understanding is a graph of held propositions.",
    provenance: { controllerId: "alice", sourceId: "lesson-1", at: now() },
  });
  const claim = store.assert({
    kind: "claim",
    statement: "Resumption costs O(state), not O(transcript).",
    provenance: { controllerId: "alice", sourceId: "lesson-1", at: now() },
  });
  store.link({
    premises: [foundation.id],
    conclusion: claim.id,
    provenance: { controllerId: "alice", sourceId: "lesson-1", at: now() },
  });
  const summary = summarize(store, "alice");
  const state = resume(summary);
  assert.equal(state.held.length, 2);
  assert.equal(state.chains.length, 1);
  assert.match(state.resumeText, /O\(state\)/);
});
