/**
 * Cross-controller resumption — restore state from a shape summary, not a transcript.
 *
 * Cost thesis (from Archetypal README): transcript replay is O(context) and unbounded;
 * a shape-keyed summary is O(state) and stable.
 */

import type { ShapeChain, ShapeRecord, ShapeSummary } from "./shapes.js";
import { ShapeStore } from "./store.js";

export interface ControllerState {
  readonly controllerId: string;
  readonly held: readonly ShapeRecord[];
  readonly chains: readonly ShapeChain[];
  /** Compact prompt fragment another body can ingest. */
  readonly resumeText: string;
}

/** Project a store (or subset) into a portable summary for a controller. */
export function summarize(
  store: ShapeStore,
  controllerId: string,
  opts?: { readonly onlyController?: boolean },
): ShapeSummary {
  const records = opts?.onlyController
    ? store.all().filter((r) => r.provenance.some((p) => p.controllerId === controllerId))
    : store.all();
  const ids = new Set(records.map((r) => r.id));
  const chains = store
    .allChains()
    .filter(
      (c) =>
        ids.has(c.conclusion) &&
        c.premises.every((p) => ids.has(p)) &&
        (!opts?.onlyController || c.provenance.some((p) => p.controllerId === controllerId)),
    );
  return {
    controllerId,
    records,
    chains,
    fingerprints: records.map((r) => r.fingerprint),
  };
}

/** Resume a controller from a summary — loads into a fresh store view. */
export function resume(summary: ShapeSummary): ControllerState {
  const store = new ShapeStore();
  store.load({ records: summary.records, chains: summary.chains });
  const held = store.all();
  const chains = store.allChains();
  const lines = [
    `controller: ${summary.controllerId}`,
    `held: ${held.length} shapes · ${chains.length} chains`,
    "",
    ...held.map((r) => `- [${r.kind}] ${r.statement}`),
  ];
  if (chains.length) {
    lines.push("", "chains:");
    for (const c of chains) {
      const premises = c.premises
        .map((id) => store.get(id)?.label ?? id)
        .join(" ∧ ");
      const conclusion = store.get(c.conclusion)?.label ?? c.conclusion;
      lines.push(`- ${premises} ⊢ ${conclusion}`);
    }
  }
  return {
    controllerId: summary.controllerId,
    held,
    chains,
    resumeText: lines.join("\n"),
  };
}
