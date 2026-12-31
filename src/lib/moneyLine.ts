import { computeSoloMatrix, validateBirthDate } from './matrix';
import type { BirthDateInput, FormulaNode, MatrixChart, NodeId } from '../types/matrix';

// Reading order on the existing D2 -> L -> M -> K -> C2 bridge.
// Values and derivations always belong to the original solo chart.
export const MONEY_LINE_IDS = ['M', 'K', 'C2'] as const satisfies readonly NodeId[];

export function moneyLineNodes(chart: MatrixChart) {
  return MONEY_LINE_IDS.map(id => chart.nodes[id]);
}

/** Visit each source once, before the node that uses it. */
export function moneyLineProof(chart: MatrixChart): FormulaNode[] {
  const seen = new Set<NodeId>();
  const proof: FormulaNode[] = [];
  function visit(id: NodeId) {
    if (seen.has(id)) return;
    seen.add(id);
    const node = chart.nodes[id];
    node.parents.forEach(visit);
    proof.push(node);
  }
  MONEY_LINE_IDS.forEach(visit);
  return proof;
}

export function calculateMoneyLine({ year, month, day }: BirthDateInput) {
  const check = validateBirthDate(year, month, day);
  if (!check.valid) {
    return { valid: false as const, error: check.error || 'Enter a valid calendar date.' };
  }
  const chart = computeSoloMatrix({ year, month, day });
  return {
    valid: true as const,
    chart,
    nodes: moneyLineNodes(chart),
    proof: moneyLineProof(chart),
  };
}
