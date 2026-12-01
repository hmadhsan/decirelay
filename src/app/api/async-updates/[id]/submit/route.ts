import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, newId, writeAudit, ensureDb } from "@/db";
import {
  asyncUpdates,
  updateSubmissions,
} from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { canSubmitResponse } from "@/domain/async-update-engine";

const submitSchema = z.object({
  content: z.string().min(10).max(5000),
});

// POST /api/async-updates/[id]/submit — submit a response to an async update
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const { id } = await params;
    const body = submitSchema.parse(await req.json());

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

    const guard = canSubmitResponse(
      {
        id: update.id,
        status: update.status as "open" | "collecting" | "closed",
        responseCount: update.responseCount,
        expiresAt: update.expiresAt ? new Date(update.expiresAt) : null,
      },
      new Date()
    );
    if (guard !== true) throw new ApiError(409, guard);

    const existing = await db
      .select({ id: updateSubmissions.id })
      .from(updateSubmissions)
      .where(
        and(
          eq(updateSubmissions.asyncUpdateId, id),
          eq(updateSubmissions.userId, session.sub)
        )
      )
      .limit(1);
    if (existing.length > 0) {
      throw new ApiError(409, "You have already submitted a response to this update.");
    }

    const submissionId = newId();
    const now = new Date();

    await db.insert(updateSubmissions).values({
      id: submissionId,
      workspaceId: session.workspaceId,
      asyncUpdateId: id,
      userId: session.sub,
      content: body.content,
      aiProcessed: 0,
      submittedAt: now,
    });

    await db
      .update(asyncUpdates)
      .set({ responseCount: update.responseCount + 1, updatedAt: now })
      .where(eq(asyncUpdates.id, id));

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "async_update",
      entityId: id,
      action: "submitted",
      metadata: { submissionId },
    });

    return apiResponse({ submissionId }, 201);
  } catch (err) {
    return apiError(err);
  }
}
