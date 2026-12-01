import { describe, it, expect } from "vitest";
import {
  canReview,
  canApprove,
  canReject,
  canRequestMoreInfo,
  isTerminal,
  countDecisionsByStatus,
  countPendingForDecisionMaker,
} from "@/domain/decision-engine";
import type { DecisionRequestState } from "@/domain/decision-engine";

function makeDecision(
  status: DecisionRequestState["status"],
  decisionMakerId = "dm-1"
): DecisionRequestState {
  return { id: "d1", status, decisionMakerId };
}

describe("canReview", () => {
  it("allows the decision-maker to review a pending decision", () => {
    expect(canReview(makeDecision("pending"), "dm-1")).toBe(true);
  });
  it("blocks a non-decision-maker", () => {
    expect(canReview(makeDecision("pending"), "other")).not.toBe(true);
  });
  it("blocks review of non-pending decisions", () => {
    expect(canReview(makeDecision("approved"), "dm-1")).not.toBe(true);
    expect(canReview(makeDecision("rejected"), "dm-1")).not.toBe(true);
  });
});

describe("canApprove", () => {
  it("allows approval when pending", () => {
    expect(canApprove(makeDecision("pending"))).toBe(true);
  });
  it("blocks approval when not pending", () => {
    expect(canApprove(makeDecision("approved"))).not.toBe(true);
  });
});

describe("canReject", () => {
  it("allows rejection when pending", () => {
    expect(canReject(makeDecision("pending"))).toBe(true);
  });
  it("blocks rejection when not pending", () => {
    expect(canReject(makeDecision("rejected"))).not.toBe(true);
  });
});

describe("canRequestMoreInfo", () => {
  it("allows more-info request when pending", () => {
    expect(canRequestMoreInfo(makeDecision("pending"))).toBe(true);
  });
  it("blocks when not pending", () => {
    expect(canRequestMoreInfo(makeDecision("approved"))).not.toBe(true);
  });
});

describe("isTerminal", () => {
  it("returns true for approved and rejected", () => {
    expect(isTerminal("approved")).toBe(true);
    expect(isTerminal("rejected")).toBe(true);
  });
  it("returns false for pending and more_info", () => {
    expect(isTerminal("pending")).toBe(false);
    expect(isTerminal("more_info")).toBe(false);
  });
});

describe("countDecisionsByStatus", () => {
  it("counts decisions by status", () => {
    const decisions = [
      makeDecision("pending"),
      makeDecision("approved"),
      makeDecision("rejected"),
      makeDecision("pending"),
    ];
    const counts = countDecisionsByStatus(decisions);
    expect(counts.pending).toBe(2);
    expect(counts.approved).toBe(1);
    expect(counts.rejected).toBe(1);
    expect(counts.more_info).toBe(0);
  });
});

describe("countPendingForDecisionMaker", () => {
  it("counts pending decisions for a specific maker", () => {
    const decisions = [
      makeDecision("pending", "dm-1"),
      makeDecision("pending", "dm-2"),
      makeDecision("approved", "dm-1"),
    ];
    expect(countPendingForDecisionMaker(decisions, "dm-1")).toBe(1);
    expect(countPendingForDecisionMaker(decisions, "dm-2")).toBe(1);
    expect(countPendingForDecisionMaker(decisions, "dm-3")).toBe(0);
  });
});
