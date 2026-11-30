import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession, requireLead, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, writeAudit, ensureDb } from "@/db";
import { blockers, users } from "@/db/schema";
import { eq, and } from "drizzle-orm";

const updateSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().min(10).max(2000).optional(),
  priority: z.enum(["low", "medium", "high", "critical"]).optional(),
  status: z.enum(["open", "in_progress", "resolved", "closed"]).optional(),
  ownerId: z.string().uuid().optional(),
});

// GET /api/blockers/[id]
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const { id } = await params;

    const [blocker] = await db
      .select({
        id: blockers.id,
        title: blockers.title,
        description: blockers.description,
        priority: blockers.priority,
        status: blockers.status,
        ownerId: blockers.ownerId,
        createdBy: blockers.createdBy,
        resolvedAt: blockers.resolvedAt,
        createdAt: blockers.createdAt,
        updatedAt: blockers.updatedAt,
        ownerName: users.name,
        ownerEmail: users.email,
        createdByName: users.name,
      })
      .from(blockers)
      .leftJoin(users, eq(blockers.ownerId, users.id))
      .where(and(eq(blockers.id, id), eq(blockers.workspaceId, session.workspaceId)))
      .limit(1);

    if (!blocker) throw new ApiError(404, "Blocker not found.");

    return apiResponse({ blocker });
  } catch (err) {
    return apiError(err);
  }
}

// PATCH /api/blockers/[id]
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
      .from(blockers)
      .where(and(eq(blockers.id, id), eq(blockers.workspaceId, session.workspaceId)))
      .limit(1);
    if (!existing) throw new ApiError(404, "Blocker not found.");

    // Verify owner if changing
    if (body.ownerId) {
      const [owner] = await db
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.id, body.ownerId), eq(users.workspaceId, session.workspaceId)))
        .limit(1);
      if (!owner) throw new ApiError(400, "Owner must be a member of this workspace.");
    }

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (body.title !== undefined) updateData.title = body.title;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.priority !== undefined) updateData.priority = body.priority;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.ownerId !== undefined) updateData.ownerId = body.ownerId;
    if (body.status === "resolved" && existing.status !== "resolved") {
      updateData.resolvedAt = new Date();
    }

    await db.update(blockers).set(updateData).where(eq(blockers.id, id));

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "blocker",
      entityId: id,
      action: "updated",
      metadata: body,
    });

    return apiResponse({ ok: true });
  } catch (err) {
    return apiError(err);
  }
}

// DELETE /api/blockers/[id] — lead only
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireLead(req);
    await ensureDb();
    const { id } = await params;

    const [existing] = await db
      .select({ id: blockers.id })
      .from(blockers)
      .where(and(eq(blockers.id, id), eq(blockers.workspaceId, session.workspaceId)))
      .limit(1);
    if (!existing) throw new ApiError(404, "Blocker not found.");

    await db.delete(blockers).where(eq(blockers.id, id));

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "blocker",
      entityId: id,
      action: "deleted",
    });

    return apiResponse({ ok: true });
  } catch (err) {
    return apiError(err);
  }
}
