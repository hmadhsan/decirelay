import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, writeAudit, ensureDb } from "@/db";
import { actions, users } from "@/db/schema";
import { eq, and } from "drizzle-orm";

const updateSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().min(10).max(2000).optional(),
  ownerId: z.string().uuid().optional(),
  status: z.enum(["todo", "in_progress", "completed", "verified"]).optional(),
  deadline: z.string().optional(),
});

// PATCH /api/actions/[id]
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
      .from(actions)
      .where(and(eq(actions.id, id), eq(actions.workspaceId, session.workspaceId)))
      .limit(1);
    if (!existing) throw new ApiError(404, "Action not found.");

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
    if (body.ownerId !== undefined) updateData.ownerId = body.ownerId;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.deadline !== undefined) {
      updateData.deadline = body.deadline ? new Date(body.deadline) : null;
    }
    if (body.status === "completed" && existing.status !== "completed") {
      updateData.completedAt = new Date();
    }
    if (body.status === "verified") {
      updateData.verifiedBy = session.sub;
      updateData.verifiedAt = new Date();
    }

    await db.update(actions).set(updateData).where(eq(actions.id, id));

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "action",
      entityId: id,
      action: "updated",
      metadata: body,
    });

    return apiResponse({ ok: true });
  } catch (err) {
    return apiError(err);
  }
}
