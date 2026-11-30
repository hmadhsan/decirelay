import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, newId, writeAudit, ensureDb } from "@/db";
import { blockers, users } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";

const createSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10).max(2000),
  priority: z.enum(["low", "medium", "high", "critical"]).default("medium"),
  ownerId: z.string().uuid().optional(),
});

// GET /api/blockers — list blockers for workspace
export async function GET(req: NextRequest): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");

    const conditions = [eq(blockers.workspaceId, session.workspaceId)];
    if (status) conditions.push(eq(blockers.status, status as "open" | "in_progress" | "resolved" | "closed"));
    if (priority) conditions.push(eq(blockers.priority, priority as "low" | "medium" | "high" | "critical"));

    const list = await db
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
      })
      .from(blockers)
      .leftJoin(users, eq(blockers.ownerId, users.id))
      .where(and(...conditions))
      .orderBy(desc(blockers.updatedAt));

    return apiResponse({ blockers: list });
  } catch (err) {
    return apiError(err);
  }
}

// POST /api/blockers — create a blocker
export async function POST(req: NextRequest): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const body = createSchema.parse(await req.json());

    const ownerId = body.ownerId ?? session.sub;

    // Verify owner exists in same workspace
    const [owner] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.id, ownerId), eq(users.workspaceId, session.workspaceId)))
      .limit(1);
    if (!owner) throw new ApiError(400, "Owner must be a member of this workspace.");

    const blockerId = newId();
    const now = new Date();

    await db.insert(blockers).values({
      id: blockerId,
      workspaceId: session.workspaceId,
      title: body.title,
      description: body.description,
      priority: body.priority,
      status: "open",
      ownerId,
      createdBy: session.sub,
      createdAt: now,
      updatedAt: now,
    });

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "blocker",
      entityId: blockerId,
      action: "created",
      metadata: { title: body.title, priority: body.priority, ownerId },
    });

    return apiResponse({ blockerId }, 201);
  } catch (err) {
    return apiError(err);
  }
}
