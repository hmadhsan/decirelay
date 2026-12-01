import { NextRequest } from "next/server";
import { requireSession, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, ensureDb } from "@/db";
import {
  asyncUpdates,
  updateSubmissions,
  users,
} from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";

// GET /api/async-updates/[id]/submissions — list submissions for an async update
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const { id } = await params;

    const [update] = await db
      .select()
      .from(asyncUpdates)
      .where(
        and(
          eq(asyncUpdates.id, id),
          eq(asyncUpdates.workspaceId, session.workspaceId)
        )
      )
      .limit(1);
    if (!update) throw new ApiError(404, "Async update not found.");

    const submissions = await db
      .select({
        id: updateSubmissions.id,
        content: updateSubmissions.content,
        userId: updateSubmissions.userId,
        aiProcessed: updateSubmissions.aiProcessed,
        aiFollowUpQuestions: updateSubmissions.aiFollowUpQuestions,
        submittedAt: updateSubmissions.submittedAt,
        createdAt: updateSubmissions.createdAt,
        userName: users.name,
        userEmail: users.email,
      })
      .from(updateSubmissions)
      .leftJoin(users, eq(updateSubmissions.userId, users.id))
      .where(
        and(
          eq(updateSubmissions.asyncUpdateId, id),
          eq(updateSubmissions.workspaceId, session.workspaceId)
        )
      )
      .orderBy(desc(updateSubmissions.submittedAt));

    return apiResponse({ submissions, update });
  } catch (err) {
    return apiError(err);
  }
}
