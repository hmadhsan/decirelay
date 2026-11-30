import { NextRequest } from "next/server";
import { requireSession, requireLead, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, writeAudit } from "@/db";
import { campaigns, meetings } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import {
  canExecuteSoftPause,
  computeHoursSavedPerWeek,
} from "@/domain/meeting-reset-engine";
import type { MeetingState, CampaignState } from "@/domain/meeting-reset-engine";

// GET /api/campaigns/[id]
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    const { id } = await params;

    const [campaign] = await db
      .select()
      .from(campaigns)
      .where(and(eq(campaigns.id, id), eq(campaigns.workspaceId, session.workspaceId)))
      .limit(1);
    if (!campaign) throw new ApiError(404, "Campaign not found.");

    const allMeetings = await db
      .select()
      .from(meetings)
      .where(eq(meetings.campaignId, id));

    const meetingStates: MeetingState[] = allMeetings.map((m) => ({
      id: m.id,
      status: m.status,
      originalMinutesPerWeek: m.originalMinutesPerWeek,
      restoredMinutesPerWeek: m.restoredMinutesPerWeek,
      expiresAt: m.expiresAt,
    }));

    const hoursSaved = computeHoursSavedPerWeek(meetingStates);

    return apiResponse({ campaign, meetings: allMeetings, hoursSaved });
  } catch (err) {
    return apiError(err);
  }
}

// POST /api/campaigns/[id]/pause
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireLead(req);
    const { id } = await params;
    const url = new URL(req.url);
    const action = url.pathname.split("/").pop();

    const [campaign] = await db
      .select()
      .from(campaigns)
      .where(and(eq(campaigns.id, id), eq(campaigns.workspaceId, session.workspaceId)))
      .limit(1);
    if (!campaign) throw new ApiError(404, "Campaign not found.");

    if (action === "pause") {
      const campaignState: CampaignState = {
        phase: campaign.phase,
        pauseEndsAt: campaign.pauseEndsAt,
      };
      const guard = canExecuteSoftPause(campaignState);
      if (guard !== true) throw new ApiError(409, guard);

      const pauseEndsAt = new Date(
        Date.now() + campaign.pauseDays * 24 * 60 * 60 * 1000
      );

      await db
        .update(campaigns)
        .set({ phase: "paused", pauseEndsAt, updatedAt: new Date() })
        .where(eq(campaigns.id, id));

      // Pause all non-excluded active meetings
      await db
        .update(meetings)
        .set({ status: "paused", updatedAt: new Date() })
        .where(
          and(
            eq(meetings.campaignId, id),
            eq(meetings.status, "active")
          )
        );

      await writeAudit({
        workspaceId: session.workspaceId,
        actorId: session.sub,
        entityType: "campaign",
        entityId: id,
        action: "soft_paused",
        metadata: { pauseEndsAt: pauseEndsAt.toISOString() },
      });

      return apiResponse({ ok: true, pauseEndsAt });
    }

    throw new ApiError(400, "Unknown action.");
  } catch (err) {
    return apiError(err);
  }
}
