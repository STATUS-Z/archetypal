/**
 * Shape taxonomy — what kind of understanding this is, not what topic it names.
 *
 * Topic keys file cabinets. Shape keys transfer: a claim-without-provenance is the
 * same shape in a bug report and a financial filing.
 */

/** Structural kinds that survive controller / domain swaps. */
export type ShapeKind =
  | "claim"
  | "foundation"
  | "chain"
  | "dead_end"
  | "open_question"
  | "transfer"
  | "repair";

export interface Provenance {
  readonly controllerId: string;
  readonly sourceId: string;
  readonly at: string;
}

/**
 * A unit of transferable understanding.
 * `statement` is the precise content; `shape` is the retrieval key family;
 * `fingerprint` is a normalized structural hash (not a topic embedding).
 */
export interface ShapeRecord {
  readonly id: string;
  readonly kind: ShapeKind;
  readonly statement: string;
  /** Compact presentational handle — not identity. */
  readonly label: string;
  readonly fingerprint: string;
  readonly provenance: readonly Provenance[];
  readonly createdAt: string;
}

/** Premises jointly entail conclusion — LearnHarness chain discipline. */
export interface ShapeChain {
  readonly id: string;
  readonly premises: readonly string[];
  readonly conclusion: string;
  readonly provenance: readonly Provenance[];
  readonly createdAt: string;
}

export interface ShapeSummary {
  readonly controllerId: string;
  readonly records: readonly ShapeRecord[];
  readonly chains: readonly ShapeChain[];
  readonly fingerprints: readonly string[];
}

/** Normalize a statement into a shape fingerprint (structure, not topic bag). */
export function fingerprintStatement(kind: ShapeKind, statement: string): string {
  const normalized = statement
    .toLowerCase()
    .replace(/[`"'“”‘’]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\b(the|a|an|of|to|in|on|for|and|or|is|are|was|were|be|been|being)\b/g, "")
    .replace(/[^a-z0-9\s:_./-]/g, "")
    .trim()
    .replace(/\s+/g, "_")
    .slice(0, 160);
  return `${kind}:${normalized || "empty"}`;
}

export function shortLabel(statement: string, max = 48): string {
  const one = statement.replace(/\s+/g, " ").trim();
  if (one.length <= max) return one;
  return `${one.slice(0, max - 1)}…`;
}

let seq = 0;
export function mintId(prefix: string): string {
  seq += 1;
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${seq}_${rand}`;
}
