import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession, requireLead, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, writeAudit, ensureDb } from "@/db";
import { meetingInsights } from "@/db/schema";
import { eq, and } from "drizzle-orm";

const updateSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  rationale: z.string().max(2000).optional(),
  recommendation: z.enum(["replace", "shorten", "keep"]).optional(),
  status: z.enum([
    "identified",
    "approved_for_experiment",
    "replaced",
    "kept",
    "rejected",
  ]).optional(),
  timeSavedMinutes: z.number().min(0).optional(),
});

const leadDecisionSchema = z.object({
  action: z.enum(["approve", "reject"]),
  reason: z.string().max(500).optional(),
});

// PATCH /api/meeting-insights/[id]
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const { id } = await params;
    const body = updateSchema.parse(await req.json());

    const [existing] = await db
      .select()
      .from(meetingInsights)
      .where(
        and(
          eq(meetingInsights.id, id),
          eq(meetingInsights.workspaceId, session.workspaceId)
        )
      )
      .limit(1);
    if (!existing) throw new ApiError(404, "Meeting insight not found.");

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (body.title !== undefined) updateData.title = body.title;
    if (body.rationale !== undefined) updateData.rationale = body.rationale;
    if (body.recommendation !== undefined) updateData.recommendation = body.recommendation;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.timeSavedMinutes !== undefined) updateData.timeSavedMinutes = body.timeSavedMinutes;

    await db.update(meetingInsights).set(updateData).where(eq(meetingInsights.id, id));

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "meeting_insight",
      entityId: id,
      action: "updated",
      metadata: body,
    });

    return apiResponse({ ok: true });
  } catch (err) {
    return apiError(err);
  }
}

// POST /api/meeting-insights/[id]/lead-decision — lead approves/rejects a meeting insight
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireLead(req);
    await ensureDb();
    const { id } = await params;
    const body = leadDecisionSchema.parse(await req.json());

    const [insight] = await db
      .select()
      .from(meetingInsights)
      .where(
        and(
          eq(meetingInsights.id, id),
          eq(meetingInsights.workspaceId, session.workspaceId)
        )
      )
      .limit(1);
    if (!insight) throw new ApiError(404, "Meeting insight not found.");

    const now = new Date();

    if (body.action === "approve") {
      await db
        .update(meetingInsights)
        .set({
          status: "approved_for_experiment",
          leadDecisionBy: session.sub,
          leadDecisionAt: now,
          updatedAt: now,
        })
        .where(eq(meetingInsights.id, id));
    } else {
      await db
        .update(meetingInsights)
        .set({
          status: "rejected",
          leadDecisionBy: session.sub,
          leadDecisionAt: now,
          updatedAt: now,
        })
        .where(eq(meetingInsights.id, id));
    }

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "meeting_insight",
      entityId: id,
      action: `lead_${body.action}`,
      metadata: { reason: body.reason, previousStatus: insight.status },
    });

    return apiResponse({ ok: true, action: body.action, status: body.action === "approve" ? "approved_for_experiment" : "rejected" });
  } catch (err) {
    return apiError(err);
  }
}
