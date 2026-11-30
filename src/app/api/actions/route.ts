import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, newId, writeAudit, ensureDb } from "@/db";
import { actions, users, blockers, restoreRequests } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";

const createSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10).max(2000),
  ownerId: z.string().uuid(),
  deadline: z.string().optional(),
  sourceType: z.enum(["blocker", "decision"]),
  sourceId: z.string().uuid(),
});

// GET /api/actions — list actions for workspace
export async function GET(req: NextRequest): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const sourceType = searchParams.get("sourceType");
    const sourceId = searchParams.get("sourceId");

    const conditions = [eq(actions.workspaceId, session.workspaceId)];
    if (status) conditions.push(eq(actions.status, status as "todo" | "in_progress" | "completed" | "verified"));
    if (sourceType) conditions.push(eq(actions.sourceType, sourceType as "blocker" | "decision"));
    if (sourceId) conditions.push(eq(actions.sourceId, sourceId));

    const list = await db
      .select({
        id: actions.id,
        title: actions.title,
        description: actions.description,
        ownerId: actions.ownerId,
        status: actions.status,
        deadline: actions.deadline,
        completedAt: actions.completedAt,
        verifiedBy: actions.verifiedBy,
        verifiedAt: actions.verifiedAt,
        sourceType: actions.sourceType,
        sourceId: actions.sourceId,
        createdAt: actions.createdAt,
        updatedAt: actions.updatedAt,
        ownerName: users.name,
        ownerEmail: users.email,
      })
      .from(actions)
      .leftJoin(users, eq(actions.ownerId, users.id))
      .where(and(...conditions))
      .orderBy(desc(actions.createdAt));

    return apiResponse({ actions: list });
  } catch (err) {
    return apiError(err);
  }
}

// POST /api/actions — create an action
export async function POST(req: NextRequest): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const body = createSchema.parse(await req.json());

    const [owner] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.id, body.ownerId), eq(users.workspaceId, session.workspaceId)))
      .limit(1);
    if (!owner) throw new ApiError(400, "Owner must be a member of this workspace.");

    if (body.sourceType === "blocker") {
      const [src] = await db
        .select({ id: blockers.id })
        .from(blockers)
        .where(and(eq(blockers.id, body.sourceId), eq(blockers.workspaceId, session.workspaceId)))
        .limit(1);
      if (!src) throw new ApiError(404, "Source blocker not found.");
    } else {
      const [src] = await db
        .select({ id: restoreRequests.id })
        .from(restoreRequests)
        .where(and(eq(restoreRequests.id, body.sourceId), eq(restoreRequests.workspaceId, session.workspaceId)))
        .limit(1);
      if (!src) throw new ApiError(404, "Source decision not found.");
    }

    const actionId = newId();
    const deadline = body.deadline ? new Date(body.deadline) : null;

    await db.insert(actions).values({
      id: actionId,
      workspaceId: session.workspaceId,
      title: body.title,
      description: body.description,
      ownerId: body.ownerId,
      status: "todo",
      deadline,
      sourceType: body.sourceType,
      sourceId: body.sourceId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "action",
      entityId: actionId,
      action: "created",
      metadata: { title: body.title, sourceType: body.sourceType, sourceId: body.sourceId, ownerId: body.ownerId },
    });

    return apiResponse({ actionId }, 201);
  } catch (err) {
    return apiError(err);
  }
}
