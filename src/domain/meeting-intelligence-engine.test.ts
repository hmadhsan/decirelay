import { describe, it, expect } from "vitest";
import {
  computeAsyncScore,
  recommendFromScore,
  computeTimeSavedPerWeek,
  countByStatus,
  countReplaceCandidates,
} from "@/domain/meeting-intelligence-engine";
import type { MeetingInsightState } from "@/domain/meeting-intelligence-engine";

function makeInsight(
  overrides: Partial<MeetingInsightState> = {}
): MeetingInsightState {
  return {
    id: "m1",
    title: "Weekly Sync",
    minutesPerWeek: 60,
    attendeeCount: 6,
    asyncScore: 50,
    recommendation: "keep",
    status: "identified",
    timeSavedMinutes: 0,
    isAiGenerated: true,
    ...overrides,
  };
}

describe("computeAsyncScore", () => {
  it("scores high for large, long, decision-less recurring meetings", () => {
    const score = computeAsyncScore({
      minutesPerWeek: 120,
      attendeeCount: 8,
      hasClearAgenda: false,
      producesDecisions: false,
      recurring: true,
    });
    expect(score).toBe(100);
  });

  it("scores low for small, short, agenda-driven decision meetings", () => {
    const score = computeAsyncScore({
      minutesPerWeek: 15,
      attendeeCount: 2,
      hasClearAgenda: true,
      producesDecisions: true,
      recurring: true,
    });
    expect(score).toBeLessThan(50);
  });

  it("caps at 100", () => {
    const score = computeAsyncScore({
      minutesPerWeek: 999,
      attendeeCount: 999,
      hasClearAgenda: false,
      producesDecisions: false,
      recurring: true,
    });
    expect(score).toBe(100);
  });
});

describe("recommendFromScore", () => {
  it("recommends replace for high scores", () => {
    expect(recommendFromScore(70)).toBe("replace");
    expect(recommendFromScore(100)).toBe("replace");
  });
  it("recommends shorten for medium scores", () => {
    expect(recommendFromScore(40)).toBe("shorten");
    expect(recommendFromScore(69)).toBe("shorten");
  });
  it("recommends keep for low scores", () => {
    expect(recommendFromScore(0)).toBe("keep");
    expect(recommendFromScore(39)).toBe("keep");
  });
});

describe("computeTimeSavedPerWeek", () => {
  it("sums minutes for replaced and approved_for_experiment meetings", () => {
    const insights = [
      makeInsight({ status: "replaced", minutesPerWeek: 60, timeSavedMinutes: 60 }),
      makeInsight({ status: "approved_for_experiment", minutesPerWeek: 45, timeSavedMinutes: 45 }),
      makeInsight({ status: "kept", minutesPerWeek: 30, timeSavedMinutes: 0 }),
    ];
    expect(computeTimeSavedPerWeek(insights)).toBe(105);
  });
});

describe("countByStatus", () => {
  it("counts insights by status", () => {
    const insights = [
      makeInsight({ status: "identified" }),
      makeInsight({ status: "replaced" }),
      makeInsight({ status: "replaced" }),
    ];
    const counts = countByStatus(insights);
    expect(counts.identified).toBe(1);
    expect(counts.replaced).toBe(2);
    expect(counts.kept).toBe(0);
  });
});

describe("countReplaceCandidates", () => {
  it("counts identified meetings with replace recommendation", () => {
    const insights = [
      makeInsight({ recommendation: "replace", status: "identified" }),
      makeInsight({ recommendation: "replace", status: "rejected" }),
      makeInsight({ recommendation: "shorten", status: "identified" }),
    ];
    expect(countReplaceCandidates(insights)).toBe(1);
  });
});
