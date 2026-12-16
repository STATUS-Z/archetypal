/**
 * Shape-keyed retrieval — match by fingerprint / kind adjacency, not topic rhyme.
 */

import { fingerprintStatement, type ShapeKind, type ShapeRecord } from "./shapes.js";
import type { ShapeStore } from "./store.js";

export interface RetrieveQuery {
  readonly kind?: ShapeKind;
  readonly statement?: string;
  readonly fingerprint?: string;
  /** Soft boost: kinds that often transfer together. */
  readonly neighborKinds?: readonly ShapeKind[];
  readonly limit?: number;
}

export interface RetrieveHit {
  readonly record: ShapeRecord;
  readonly score: number;
  readonly reason: "exact" | "kind" | "prefix" | "neighbor";
}

const NEIGHBORS: Record<ShapeKind, readonly ShapeKind[]> = {
  claim: ["foundation", "chain", "transfer"],
  foundation: ["claim", "chain"],
  chain: ["claim", "foundation", "repair"],
  dead_end: ["repair", "open_question"],
  open_question: ["dead_end", "claim"],
  transfer: ["claim", "chain"],
  repair: ["dead_end", "chain", "claim"],
};

export function retrieve(store: ShapeStore, query: RetrieveQuery): RetrieveHit[] {
  const limit = query.limit ?? 8;
  const fp =
    query.fingerprint ??
    (query.statement && query.kind
      ? fingerprintStatement(query.kind, query.statement)
      : query.statement
        ? fingerprintStatement("claim", query.statement)
        : undefined);

  const hits: RetrieveHit[] = [];

  for (const record of store.all()) {
    if (fp && record.fingerprint === fp) {
      hits.push({ record, score: 1, reason: "exact" });
      continue;
    }
    if (query.kind && record.kind === query.kind) {
      const prefix =
        fp && (record.fingerprint.startsWith(fp.slice(0, 24)) || fp.startsWith(record.fingerprint.slice(0, 24)));
      hits.push({
        record,
        score: prefix ? 0.72 : 0.45,
        reason: prefix ? "prefix" : "kind",
      });
      continue;
    }
    const neighbors = query.neighborKinds ?? (query.kind ? NEIGHBORS[query.kind] : []);
    if (neighbors.includes(record.kind)) {
      hits.push({ record, score: 0.28, reason: "neighbor" });
    }
  }

  hits.sort((a, b) => b.score - a.score || a.record.id.localeCompare(b.record.id));
  return hits.slice(0, limit);
}
