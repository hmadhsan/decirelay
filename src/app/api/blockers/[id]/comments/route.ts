import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession, apiError, apiResponse } from "@/lib/session";
import { db, newId, writeAudit, ensureDb } from "@/db";
import { blockerComments, users } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";

const createSchema = z.object({
  content: z.string().min(1).max(2000),
});

// GET /api/blockers/[blockerId]/comments
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ blockerId: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const { blockerId } = await params;

    const list = await db
      .select({
        id: blockerComments.id,
        content: blockerComments.content,
        authorId: blockerComments.authorId,
        createdAt: blockerComments.createdAt,
        authorName: users.name,
        authorEmail: users.email,
      })
      .from(blockerComments)
      .leftJoin(users, eq(blockerComments.authorId, users.id))
      .where(
        and(
          eq(blockerComments.blockerId, blockerId),
          eq(blockerComments.workspaceId, session.workspaceId)
        )
      )
      .orderBy(desc(blockerComments.createdAt));

    return apiResponse({ comments: list });
  } catch (err) {
    return apiError(err);
  }
}

// POST /api/blockers/[blockerId]/comments
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ blockerId: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const { blockerId } = await params;
    const body = createSchema.parse(await req.json());

    const commentId = newId();
    await db.insert(blockerComments).values({
      id: commentId,
      blockerId,
      workspaceId: session.workspaceId,
      authorId: session.sub,
      content: body.content,
    });

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "blocker_comment",
      entityId: commentId,
      action: "created",
      metadata: { blockerId },
    });

    return apiResponse({ commentId }, 201);
  } catch (err) {
    return apiError(err);
  }
}
