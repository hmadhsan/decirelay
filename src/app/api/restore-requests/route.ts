import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, newId, writeAudit, ensureDb } from "@/db";
import { meetings, restoreRequests, campaigns } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { canSubmitRestoreRequest } from "@/domain/meeting-reset-engine";
import type { MeetingState, CampaignState } from "@/domain/meeting-reset-engine";

// GET /api/restore-requests — list pending requests for workspace
export async function GET(req: NextRequest): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();

    const list = await db
      .select()
      .from(restoreRequests)
      .where(eq(restoreRequests.workspaceId, session.workspaceId));

    return apiResponse({ restoreRequests: list });
  } catch (err) {
    return apiError(err);
  }
}

const submitSchema = z.object({
  meetingId: z.string().uuid(),
  goal: z.string().min(10).max(500),
  whyNotAsync: z.string().min(10).max(500),
  requestedMinutes: z.number().int().min(5).max(120),
});

// POST /api/restore-requests — submit a restore request
export async function POST(req: NextRequest): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const body = submitSchema.parse(await req.json());

    const [meeting] = await db
      .select()
      .from(meetings)
      .where(and(eq(meetings.id, body.meetingId), eq(meetings.workspaceId, session.workspaceId)))
      .limit(1);
    if (!meeting) throw new ApiError(404, "Meeting not found.");

    const [campaign] = await db
      .select()
      .from(campaigns)
      .where(eq(campaigns.id, meeting.campaignId))
      .limit(1);
    if (!campaign) throw new ApiError(404, "Campaign not found.");

    const campaignState: CampaignState = { phase: campaign.phase, pauseEndsAt: campaign.pauseEndsAt };
    const meetingState: MeetingState = {
      id: meeting.id,
      status: meeting.status,
      originalMinutesPerWeek: meeting.originalMinutesPerWeek,
      restoredMinutesPerWeek: meeting.restoredMinutesPerWeek,
      expiresAt: meeting.expiresAt,
    };

    const guard = canSubmitRestoreRequest(campaignState, meetingState);
    if (guard !== true) throw new ApiError(409, guard);

    // Check no existing pending request
    const existingPending = await db
      .select({ id: restoreRequests.id })
      .from(restoreRequests)
      .where(and(eq(restoreRequests.meetingId, body.meetingId), eq(restoreRequests.status, "pending")))
      .limit(1);
    if (existingPending.length > 0) {
      throw new ApiError(409, "A pending restore request already exists for this meeting.");
    }

    const requestId = newId();
    await db.insert(restoreRequests).values({
      id: requestId,
      workspaceId: session.workspaceId,
      meetingId: body.meetingId,
      requestedBy: session.sub,
      goal: body.goal,
      whyNotAsync: body.whyNotAsync,
      requestedMinutes: body.requestedMinutes,
      status: "pending",
    });

    await db.update(meetings).set({ status: "pending_restore", updatedAt: new Date() })
      .where(eq(meetings.id, body.meetingId));

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "restore_request",
      entityId: requestId,
      action: "submitted",
      metadata: { meetingId: body.meetingId, requestedMinutes: body.requestedMinutes },
    });

    return apiResponse({ requestId }, 201);
  } catch (err) {
    return apiError(err);
  }
}
