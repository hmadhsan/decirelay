import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, writeAudit, ensureDb } from "@/db";
import {
  asyncUpdates,
  users,
} from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { canClose } from "@/domain/async-update-engine";

const updateSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().min(10).max(2000).optional(),
  status: z.enum(["open", "collecting", "closed"]).optional(),
});

// GET /api/async-updates/[id] — detail of an async update
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const { id } = await params;

    const [update] = await db
      .select({
        id: asyncUpdates.id,
        title: asyncUpdates.title,
        description: asyncUpdates.description,
        type: asyncUpdates.type,
        status: asyncUpdates.status,
        createdBy: asyncUpdates.createdBy,
        responseCount: asyncUpdates.responseCount,
        aiSummary: asyncUpdates.aiSummary,
        expiresAt: asyncUpdates.expiresAt,
        createdAt: asyncUpdates.createdAt,
        updatedAt: asyncUpdates.updatedAt,
        creatorName: users.name,
      })
      .from(asyncUpdates)
      .leftJoin(users, eq(asyncUpdates.createdBy, users.id))
      .where(
        and(
          eq(asyncUpdates.id, id),
          eq(asyncUpdates.workspaceId, session.workspaceId)
        )
      )
      .limit(1);
    if (!update) throw new ApiError(404, "Async update not found.");

    return apiResponse({ asyncUpdate: update });
  } catch (err) {
    return apiError(err);
  }
}

// PATCH /api/async-updates/[id]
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
      .from(asyncUpdates)
      .where(
        and(
          eq(asyncUpdates.id, id),
          eq(asyncUpdates.workspaceId, session.workspaceId)
        )
      )
      .limit(1);
    if (!existing) throw new ApiError(404, "Async update not found.");

    if (body.status !== undefined) {
      const guard = canClose({
          id: existing.id,
          status: existing.status as "open" | "collecting" | "closed",
          responseCount: existing.responseCount,
          expiresAt: existing.expiresAt ? new Date(existing.expiresAt) : null,
        });
      if (body.status === "closed" && guard !== true) {
        throw new ApiError(409, guard);
      }
    }

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (body.title !== undefined) updateData.title = body.title;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.status !== undefined) updateData.status = body.status;

    await db.update(asyncUpdates).set(updateData).where(eq(asyncUpdates.id, id));

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "async_update",
      entityId: id,
      action: "updated",
      metadata: body,
    });

    return apiResponse({ ok: true });
  } catch (err) {
    return apiError(err);
  }
}
