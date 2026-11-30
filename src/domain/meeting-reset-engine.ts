/**
 * MeetingResetEngine — Pure domain logic.
 * Zero framework, DB, or HTTP imports.
 * Lifted from prototype-meeting-reset.html and hardened for production use.
 */

export type CampaignPhase = "idle" | "preview" | "paused" | "completed";
export type MeetingStatus =
  | "active"
  | "excluded"
  | "paused"
  | "pending_restore"
  | "restored"
  | "expired"
  | "purged";

export interface MeetingState {
  id: string;
  status: MeetingStatus;
  originalMinutesPerWeek: number;
  restoredMinutesPerWeek: number | null;
  expiresAt: Date | null;
}

export interface CampaignState {
  phase: CampaignPhase;
  pauseEndsAt: Date | null;
}

// ─── Transition Guards ────────────────────────────────────────────────────────

export function canToggleExclude(
  campaign: CampaignState,
  meeting: MeetingState
): true | string {
  if (campaign.phase !== "preview")
    return "Exclusions can only be changed during Dry-Run Preview.";
  if (meeting.status !== "active" && meeting.status !== "excluded")
    return `Cannot toggle exclusion when status is "${meeting.status}".`;
  return true;
}

export function canExecuteSoftPause(campaign: CampaignState): true | string {
  if (campaign.phase !== "preview")
    return "Soft-Pause requires the campaign to be in Dry-Run Preview phase.";
  return true;
}

export function canSubmitRestoreRequest(
  campaign: CampaignState,
  meeting: MeetingState
): true | string {
  if (campaign.phase !== "paused" && campaign.phase !== "completed")
    return "Restore requests can only be submitted after the Soft-Pause has started.";
  if (meeting.status !== "paused" && meeting.status !== "expired")
    return `Cannot request restore for a meeting with status "${meeting.status}".`;
  return true;
}

export function canApproveRestore(meeting: MeetingState): true | string {
  if (meeting.status !== "pending_restore")
    return `Cannot approve a meeting with status "${meeting.status}" — a pending restore request is required.`;
  return true;
}

export function canRejectRestore(meeting: MeetingState): true | string {
  if (meeting.status !== "pending_restore")
    return `Cannot reject a meeting with status "${meeting.status}" — a pending restore request is required.`;
  return true;
}

// ─── State Derivations ───────────────────────────────────────────────────────

export function computeHoursSavedPerWeek(meetings: MeetingState[]): number {
  return meetings.reduce((sum, m) => {
    if (
      m.status === "paused" ||
      m.status === "purged" ||
      m.status === "expired" ||
      m.status === "pending_restore"
    ) {
      return sum + m.originalMinutesPerWeek / 60;
    }
    if (m.status === "restored" && m.restoredMinutesPerWeek !== null) {
      return (
        sum +
        Math.max(0, m.originalMinutesPerWeek - m.restoredMinutesPerWeek) / 60
      );
    }
    return sum;
  }, 0);
}

export function checkExpiredMeetings(
  meetings: MeetingState[],
  now: Date
): string[] {
  return meetings
    .filter(
      (m) =>
        m.status === "restored" &&
        m.expiresAt !== null &&
        m.expiresAt <= now
    )
    .map((m) => m.id);
}

export function checkPurgeableMeetings(
  meetings: MeetingState[],
  campaign: CampaignState,
  now: Date
): string[] {
  if (
    campaign.phase !== "paused" ||
    !campaign.pauseEndsAt ||
    campaign.pauseEndsAt > now
  )
    return [];
  return meetings
    .filter((m) => m.status === "paused" || m.status === "pending_restore")
    .map((m) => m.id);
}
