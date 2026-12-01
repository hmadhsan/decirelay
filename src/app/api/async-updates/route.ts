import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession, apiError, apiResponse } from "@/lib/session";
import { db, newId, writeAudit, ensureDb } from "@/db";
import { asyncUpdates, users } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";

const createSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10).max(2000),
  type: z.enum(["standup", "status_checkin", "custom"]).default("custom"),
  expiresAt: z.string().optional(),
});

// GET /api/async-updates — list async updates for workspace
export async function GET(req: NextRequest): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const conditions = [eq(asyncUpdates.workspaceId, session.workspaceId)];
    if (status) {
      conditions.push(eq(asyncUpdates.status, status as "open" | "collecting" | "closed"));
    }

    const list = await db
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
      .where(and(...conditions))
      .orderBy(desc(asyncUpdates.createdAt));

    return apiResponse({ asyncUpdates: list });
  } catch (err) {
    return apiError(err);
  }
}

// POST /api/async-updates — create an async update request
export async function POST(req: NextRequest): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const body = createSchema.parse(await req.json());

    const expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

    const updateId = newId();
    const now = new Date();

    await db.insert(asyncUpdates).values({
      id: updateId,
      workspaceId: session.workspaceId,
      title: body.title,
      description: body.description,
      type: body.type,
      status: "open",
      createdBy: session.sub,
      responseCount: 0,
      expiresAt,
      createdAt: now,
      updatedAt: now,
    });

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "async_update",
      entityId: updateId,
      action: "created",
      metadata: { title: body.title, type: body.type },
    });

    return apiResponse({ asyncUpdateId: updateId }, 201);
  } catch (err) {
    return apiError(err);
  }
}
