import { NextRequest } from "next/server";
import { z } from "zod";
import { requireLead, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, writeAudit, ensureDb } from "@/db";
import { meetings, restoreRequests } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { canApproveRestore, canRejectRestore } from "@/domain/meeting-reset-engine";
import type { MeetingState } from "@/domain/meeting-reset-engine";
import { addDays } from "date-fns";

const reviewSchema = z.object({
  action: z.enum(["approve", "reject"]),
  reason: z.string().max(500).optional(),
  approvedMinutes: z.number().int().min(5).max(120).optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireLead(req);
    await ensureDb();
    const { id } = await params;
    const body = reviewSchema.parse(await req.json());

    const [request] = await db
      .select()
      .from(restoreRequests)
      .where(and(eq(restoreRequests.id, id), eq(restoreRequests.workspaceId, session.workspaceId)))
      .limit(1);
    if (!request) throw new ApiError(404, "Restore request not found.");
    if (request.status !== "pending") throw new ApiError(409, "This request has already been reviewed.");

    const [meeting] = await db
      .select()
      .from(meetings)
      .where(eq(meetings.id, request.meetingId))
      .limit(1);
    if (!meeting) throw new ApiError(404, "Meeting not found.");

    const meetingState: MeetingState = {
      id: meeting.id,
      status: meeting.status,
      originalMinutesPerWeek: meeting.originalMinutesPerWeek,
      restoredMinutesPerWeek: meeting.restoredMinutesPerWeek,
      expiresAt: meeting.expiresAt,
    };

    const now = new Date();

    if (body.action === "approve") {
      const guard = canApproveRestore(meetingState);
      if (guard !== true) throw new ApiError(409, guard);

      const restoredMinutes = body.approvedMinutes ?? request.requestedMinutes;
      const expiresAt = addDays(now, 90);

      await db.update(restoreRequests).set({
        status: "approved",
        reviewedBy: session.sub,
        reviewReason: body.reason ?? null,
        reviewedAt: now,
      }).where(eq(restoreRequests.id, id));

      await db.update(meetings).set({
        status: "restored",
        restoredMinutesPerWeek: restoredMinutes,
        expiresAt,
        updatedAt: now,
      }).where(eq(meetings.id, request.meetingId));

      await writeAudit({
        workspaceId: session.workspaceId,
        actorId: session.sub,
        entityType: "restore_request",
        entityId: id,
        action: "approved",
        metadata: { restoredMinutes, expiresAt: expiresAt.toISOString() },
      });

      return apiResponse({ ok: true, action: "approved", expiresAt });
    } else {
      const guard = canRejectRestore(meetingState);
      if (guard !== true) throw new ApiError(409, guard);

      await db.update(restoreRequests).set({
        status: "rejected",
        reviewedBy: session.sub,
        reviewReason: body.reason ?? null,
        reviewedAt: now,
      }).where(eq(restoreRequests.id, id));

      await db.update(meetings).set({
        status: "paused",
        updatedAt: now,
      }).where(eq(meetings.id, request.meetingId));

      await writeAudit({
        workspaceId: session.workspaceId,
        actorId: session.sub,
        entityType: "restore_request",
        entityId: id,
        action: "rejected",
        metadata: { reason: body.reason },
      });

      return apiResponse({ ok: true, action: "rejected" });
    }
  } catch (err) {
    return apiError(err);
  }
}
