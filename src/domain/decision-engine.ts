/**
 * DecisionEngine — Pure domain logic.
 * Zero framework, DB, or HTTP imports.
 * Models the decision request lifecycle: pending → approved/rejected/more_info.
 * AI may recommend but never transitions to approved/rejected.
 */

export type DecisionStatus = "pending" | "approved" | "rejected" | "more_info";

export interface DecisionRequestState {
  id: string;
  status: DecisionStatus;
  decisionMakerId: string;
}

export function canReview(
  decision: DecisionRequestState,
  reviewerId: string
): true | string {
  if (decision.status !== "pending")
    return `Cannot review a decision with status "${decision.status}" — only pending decisions can be reviewed.`;
  if (decision.decisionMakerId !== reviewerId)
    return "Only the assigned decision-maker can review this decision.";
  return true;
}

export function canApprove(decision: DecisionRequestState): true | string {
  if (decision.status !== "pending")
    return `Cannot approve a decision with status "${decision.status}".`;
  return true;
}

export function canReject(decision: DecisionRequestState): true | string {
  if (decision.status !== "pending")
    return `Cannot reject a decision with status "${decision.status}".`;
  return true;
}

export function canRequestMoreInfo(decision: DecisionRequestState): true | string {
  if (decision.status !== "pending")
    return `Cannot request more info on a decision with status "${decision.status}".`;
  return true;
}

export function isTerminal(status: DecisionStatus): boolean {
  return status === "approved" || status === "rejected";
}

export function countDecisionsByStatus(
  decisions: DecisionRequestState[]
): Record<DecisionStatus, number> {
  return decisions.reduce(
    (acc, d) => {
      acc[d.status] = (acc[d.status] ?? 0) + 1;
      return acc;
    },
    { pending: 0, approved: 0, rejected: 0, more_info: 0 } as Record<
      DecisionStatus,
      number
    >
  );
}

export function countPendingForDecisionMaker(
  decisions: DecisionRequestState[],
  decisionMakerId: string
): number {
  return decisions.filter(
    (d) => d.status === "pending" && d.decisionMakerId === decisionMakerId
  ).length;
}
