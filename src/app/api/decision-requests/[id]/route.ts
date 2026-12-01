import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, writeAudit, ensureDb } from "@/db";
import { decisionRequests, users } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { canReview } from "@/domain/decision-engine";

const reviewSchema = z.object({
  action: z.enum(["approve", "reject", "more_info"]),
  reason: z.string().max(500).optional(),
});

// GET /api/decision-requests/[id] — detail of a decision request
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const { id } = await params;

    const [request] = await db
      .select({
        id: decisionRequests.id,
        title: decisionRequests.title,
        description: decisionRequests.description,
        options: decisionRequests.options,
        recommendedOption: decisionRequests.recommendedOption,
        context: decisionRequests.context,
        status: decisionRequests.status,
        requestedBy: decisionRequests.requestedBy,
        decisionMakerId: decisionRequests.decisionMakerId,
        reviewReason: decisionRequests.reviewReason,
        reviewedBy: decisionRequests.reviewedBy,
        reviewedAt: decisionRequests.reviewedAt,
        createdAt: decisionRequests.createdAt,
        updatedAt: decisionRequests.updatedAt,
        requesterName: users.name,
      })
      .from(decisionRequests)
      .leftJoin(users, eq(decisionRequests.requestedBy, users.id))
      .where(
        and(
          eq(decisionRequests.id, id),
          eq(decisionRequests.workspaceId, session.workspaceId)
        )
      )
      .limit(1);
    if (!request) throw new ApiError(404, "Decision request not found.");

    return apiResponse({ decisionRequest: request });
  } catch (err) {
    return apiError(err);
  }
}

// PATCH /api/decision-requests/[id]
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const { id } = await params;
    const body = z
      .object({
        title: z.string().min(3).max(200).optional(),
        description: z.string().min(10).max(2000).optional(),
        status: z.enum(["pending", "approved", "rejected", "more_info"]).optional(),
      })
      .parse(await req.json());

    const [existing] = await db
      .select()
      .from(decisionRequests)
      .where(
        and(
          eq(decisionRequests.id, id),
          eq(decisionRequests.workspaceId, session.workspaceId)
        )
      )
      .limit(1);
    if (!existing) throw new ApiError(404, "Decision request not found.");

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (body.title !== undefined) updateData.title = body.title;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.status !== undefined) updateData.status = body.status;

    await db.update(decisionRequests).set(updateData).where(eq(decisionRequests.id, id));

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "decision_request",
      entityId: id,
      action: "updated",
      metadata: body,
    });

    return apiResponse({ ok: true });
  } catch (err) {
    return apiError(err);
  }
}

// POST /api/decision-requests/[id]/review — approve/reject/more_info
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const { id } = await params;
    const body = reviewSchema.parse(await req.json());

    const [request] = await db
      .select()
      .from(decisionRequests)
      .where(
        and(
          eq(decisionRequests.id, id),
          eq(decisionRequests.workspaceId, session.workspaceId)
        )
      )
      .limit(1);
    if (!request) throw new ApiError(404, "Decision request not found.");

    const guard = canReview(
      {
        id: request.id,
        status: request.status as "pending" | "approved" | "rejected" | "more_info",
        decisionMakerId: request.decisionMakerId,
      },
      session.sub
    );
    if (guard !== true) throw new ApiError(409, guard);

    const now = new Date();
    const updateData: Record<string, unknown> = {
      status: body.action,
      reviewedBy: session.sub,
      reviewReason: body.reason ?? null,
      reviewedAt: now,
      updatedAt: now,
    };

    await db.update(decisionRequests).set(updateData).where(eq(decisionRequests.id, id));

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "decision_request",
      entityId: id,
      action: body.action,
      metadata: { reason: body.reason },
    });

    return apiResponse({
      ok: true,
      action: body.action,
      status: body.action,
      reviewedAt: now,
    });
  } catch (err) {
    return apiError(err);
  }
}
