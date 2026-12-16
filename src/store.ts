/**
 * Shape store — append-oriented ledgers, identity by fingerprint.
 *
 * Mirrors LearnHarness graph merge discipline (union provenance, dedupe by
 * structural identity) without embedding topic clusters.
 */

import {
  fingerprintStatement,
  mintId,
  shortLabel,
  type Provenance,
  type ShapeChain,
  type ShapeKind,
  type ShapeRecord,
} from "./shapes.js";

export interface AssertInput {
  readonly kind: ShapeKind;
  readonly statement: string;
  readonly label?: string;
  readonly provenance: Provenance;
}

export interface ChainInput {
  readonly premises: readonly string[];
  readonly conclusion: string;
  readonly provenance: Provenance;
}

export class ShapeStore {
  private readonly byId = new Map<string, ShapeRecord>();
  private readonly byFingerprint = new Map<string, string>();
  private readonly chains = new Map<string, ShapeChain>();

  assert(input: AssertInput): ShapeRecord {
    const fingerprint = fingerprintStatement(input.kind, input.statement);
    const existingId = this.byFingerprint.get(fingerprint);
    if (existingId) {
      const prev = this.byId.get(existingId)!;
      const merged: ShapeRecord = {
        ...prev,
        provenance: unionProvenance(prev.provenance, [input.provenance]),
      };
      this.byId.set(existingId, merged);
      return merged;
    }
    const id = mintId("n");
    const record: ShapeRecord = {
      id,
      kind: input.kind,
      statement: input.statement.trim(),
      label: input.label?.trim() || shortLabel(input.statement),
      fingerprint,
      provenance: [input.provenance],
      createdAt: input.provenance.at,
    };
    this.byId.set(id, record);
    this.byFingerprint.set(fingerprint, id);
    return record;
  }

  link(input: ChainInput): ShapeChain {
    for (const id of [...input.premises, input.conclusion]) {
      if (!this.byId.has(id)) {
        throw new Error(`unknown shape id: ${id}`);
      }
    }
    const key = chainKey(input.premises, input.conclusion);
    for (const chain of this.chains.values()) {
      if (chainKey(chain.premises, chain.conclusion) === key) {
        const merged: ShapeChain = {
          ...chain,
          provenance: unionProvenance(chain.provenance, [input.provenance]),
        };
        this.chains.set(chain.id, merged);
        return merged;
      }
    }
    const chain: ShapeChain = {
      id: mintId("arg"),
      premises: [...input.premises],
      conclusion: input.conclusion,
      provenance: [input.provenance],
      createdAt: input.provenance.at,
    };
    this.chains.set(chain.id, chain);
    return chain;
  }

  get(id: string): ShapeRecord | undefined {
    return this.byId.get(id);
  }

  all(): readonly ShapeRecord[] {
    return [...this.byId.values()];
  }

  allChains(): readonly ShapeChain[] {
    return [...this.chains.values()];
  }

  /** JSON-serializable snapshot for persistence / vessel export. */
  snapshot(): { records: ShapeRecord[]; chains: ShapeChain[] } {
    return {
      records: [...this.byId.values()],
      chains: [...this.chains.values()],
    };
  }

  load(snapshot: { records: readonly ShapeRecord[]; chains: readonly ShapeChain[] }): void {
    this.byId.clear();
    this.byFingerprint.clear();
    this.chains.clear();
    for (const r of snapshot.records) {
      this.byId.set(r.id, r);
      this.byFingerprint.set(r.fingerprint, r.id);
    }
    for (const c of snapshot.chains) {
      this.chains.set(c.id, c);
    }
  }
}

function unionProvenance(
  a: readonly Provenance[],
  b: readonly Provenance[],
): Provenance[] {
  const seen = new Set(a.map((p) => `${p.controllerId}|${p.sourceId}|${p.at}`));
  const out = [...a];
  for (const p of b) {
    const k = `${p.controllerId}|${p.sourceId}|${p.at}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(p);
  }
  return out;
}

function chainKey(premises: readonly string[], conclusion: string): string {
  return `${[...premises].sort().join(",")}>${conclusion}`;
}
