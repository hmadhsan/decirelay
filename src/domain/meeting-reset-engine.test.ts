import { describe, it, expect } from "vitest";
import {
  canToggleExclude,
  canExecuteSoftPause,
  canSubmitRestoreRequest,
  canApproveRestore,
  canRejectRestore,
  computeHoursSavedPerWeek,
  checkExpiredMeetings,
} from "@/domain/meeting-reset-engine";
import type { CampaignState, MeetingState } from "@/domain/meeting-reset-engine";

function makeCampaign(phase: CampaignState["phase"], pauseEndsAt: Date | null = null): CampaignState {
  return { phase, pauseEndsAt };
}

function makeMeeting(
  status: MeetingState["status"],
  originalMinutes = 60,
  restoredMinutes: number | null = null,
  expiresAt: Date | null = null
): MeetingState {
  return { id: "m1", status, originalMinutesPerWeek: originalMinutes, restoredMinutesPerWeek: restoredMinutes, expiresAt };
}

describe("canToggleExclude", () => {
  it("allows toggling active meeting during preview", () => {
    expect(canToggleExclude(makeCampaign("preview"), makeMeeting("active"))).toBe(true);
  });
  it("allows toggling excluded meeting during preview", () => {
    expect(canToggleExclude(makeCampaign("preview"), makeMeeting("excluded"))).toBe(true);
  });
  it("blocks toggling after pause starts", () => {
    expect(canToggleExclude(makeCampaign("paused"), makeMeeting("paused"))).not.toBe(true);
  });
  it("blocks toggling in idle phase", () => {
    expect(canToggleExclude(makeCampaign("idle"), makeMeeting("active"))).not.toBe(true);
  });
});

describe("canExecuteSoftPause", () => {
  it("allows pause from preview phase", () => {
    expect(canExecuteSoftPause(makeCampaign("preview"))).toBe(true);
  });
  it("blocks pause when not in preview", () => {
    expect(canExecuteSoftPause(makeCampaign("idle"))).not.toBe(true);
    expect(canExecuteSoftPause(makeCampaign("paused"))).not.toBe(true);
  });
});

describe("canSubmitRestoreRequest", () => {
  it("allows restore request for paused meeting in paused phase", () => {
    expect(canSubmitRestoreRequest(makeCampaign("paused"), makeMeeting("paused"))).toBe(true);
  });
  it("blocks restore request before pause", () => {
    expect(canSubmitRestoreRequest(makeCampaign("preview"), makeMeeting("paused"))).not.toBe(true);
  });
  it("blocks restore request for active meeting", () => {
    expect(canSubmitRestoreRequest(makeCampaign("paused"), makeMeeting("active"))).not.toBe(true);
  });
});

describe("canApproveRestore", () => {
  it("allows approval when status is pending_restore", () => {
    expect(canApproveRestore(makeMeeting("pending_restore"))).toBe(true);
  });
  it("blocks approval without pending request", () => {
    expect(canApproveRestore(makeMeeting("paused"))).not.toBe(true);
    expect(canApproveRestore(makeMeeting("active"))).not.toBe(true);
    expect(canApproveRestore(makeMeeting("restored"))).not.toBe(true);
  });
});

describe("canRejectRestore", () => {
  it("allows rejection when status is pending_restore", () => {
    expect(canRejectRestore(makeMeeting("pending_restore"))).toBe(true);
  });
  it("blocks rejection without pending request", () => {
    expect(canRejectRestore(makeMeeting("paused"))).not.toBe(true);
  });
});

describe("computeHoursSavedPerWeek", () => {
  it("counts full hours for paused meetings", () => {
    const meetings = [makeMeeting("paused", 60), makeMeeting("paused", 30)];
    expect(computeHoursSavedPerWeek(meetings)).toBeCloseTo(1.5);
  });
  it("counts only the reduction for restored meetings", () => {
    const meetings = [makeMeeting("restored", 60, 20)]; // saved 40m
    expect(computeHoursSavedPerWeek(meetings)).toBeCloseTo(40 / 60);
  });
  it("counts nothing for active meetings", () => {
    const meetings = [makeMeeting("active", 60)];
    expect(computeHoursSavedPerWeek(meetings)).toBe(0);
  });
  it("counts purged and expired meetings as fully saved", () => {
    const meetings = [makeMeeting("purged", 60), makeMeeting("expired", 45)];
    expect(computeHoursSavedPerWeek(meetings)).toBeCloseTo(1.75);
  });
});

describe("checkExpiredMeetings", () => {
  it("flags restored meetings past expiresAt", () => {
    const past = new Date(Date.now() - 1000);
    const meetings = [makeMeeting("restored", 60, 20, past)];
    const expired = checkExpiredMeetings(meetings, new Date());
    expect(expired).toHaveLength(1);
  });
  it("does not flag meetings not yet expired", () => {
    const future = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
    const meetings = [makeMeeting("restored", 60, 20, future)];
    expect(checkExpiredMeetings(meetings, new Date())).toHaveLength(0);
  });
});
