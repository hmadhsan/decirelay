import { NextRequest } from "next/server";
import { requireSession, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, writeAudit } from "@/db";
import { campaigns, meetings } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { canToggleExclude } from "@/domain/meeting-reset-engine";
import type { MeetingState, CampaignState } from "@/domain/meeting-reset-engine";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; meetingId: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    const { id, meetingId } = await params;

    const [campaign] = await db
      .select()
      .from(campaigns)
      .where(and(eq(campaigns.id, id), eq(campaigns.workspaceId, session.workspaceId)))
      .limit(1);
    if (!campaign) throw new ApiError(404, "Campaign not found.");

    const [meeting] = await db
      .select()
      .from(meetings)
      .where(
        and(
          eq(meetings.id, meetingId),
          eq(meetings.campaignId, id),
          eq(meetings.workspaceId, session.workspaceId)
        )
      )
      .limit(1);
    if (!meeting) throw new ApiError(404, "Meeting not found.");

    const campaignState: CampaignState = {
      phase: campaign.phase,
      pauseEndsAt: campaign.pauseEndsAt,
    };
    const meetingState: MeetingState = {
      id: meeting.id,
      status: meeting.status,
      originalMinutesPerWeek: meeting.originalMinutesPerWeek,
      restoredMinutesPerWeek: meeting.restoredMinutesPerWeek,
      expiresAt: meeting.expiresAt,
    };

    const guard = canToggleExclude(campaignState, meetingState);
    if (guard !== true) throw new ApiError(409, guard);

    const newStatus: "active" | "excluded" =
      meeting.status === "excluded" ? "active" : "excluded";

    await db
      .update(meetings)
      .set({ status: newStatus, updatedAt: new Date() })
      .where(eq(meetings.id, meetingId));

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "meeting",
      entityId: meetingId,
      action: newStatus === "excluded" ? "excluded" : "included",
    });

    return apiResponse({ ok: true, status: newStatus });
  } catch (err) {
    return apiError(err);
  }
}
