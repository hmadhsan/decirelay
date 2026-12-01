import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, newId, writeAudit, ensureDb } from "@/db";
import {
  decisionRequests,
  users,
} from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";

const createSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10).max(2000),
  options: z.array(z.string().min(1)).min(1).max(10),
  recommendedOption: z.string().optional(),
  context: z.string().optional(),
  decisionMakerId: z.string().uuid(),
});

// GET /api/decision-requests — list decision requests for workspace
export async function GET(req: NextRequest): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const conditions = [eq(decisionRequests.workspaceId, session.workspaceId)];
    if (status) {
      conditions.push(eq(decisionRequests.status, status as "pending" | "approved" | "rejected" | "more_info"));
    }

    const list = await db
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
        decisionMakerName: users.name,
      })
      .from(decisionRequests)
      .leftJoin(users, eq(decisionRequests.decisionMakerId, users.id))
      .where(and(...conditions))
      .orderBy(desc(decisionRequests.createdAt));

    return apiResponse({ decisionRequests: list });
  } catch (err) {
    return apiError(err);
  }
}

// POST /api/decision-requests — create a decision request
export async function POST(req: NextRequest): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const body = createSchema.parse(await req.json());

    const [decisionMaker] = await db
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          eq(users.id, body.decisionMakerId),
          eq(users.workspaceId, session.workspaceId)
        )
      )
      .limit(1);
    if (!decisionMaker) throw new ApiError(400, "Decision-maker must be a member of this workspace.");

    const requestId = newId();
    const now = new Date();

    await db.insert(decisionRequests).values({
      id: requestId,
      workspaceId: session.workspaceId,
      title: body.title,
      description: body.description,
      options: JSON.stringify(body.options),
      recommendedOption: body.recommendedOption ?? null,
      context: body.context ?? null,
      requestedBy: session.sub,
      decisionMakerId: body.decisionMakerId,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    });

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "decision_request",
      entityId: requestId,
      action: "created",
      metadata: { title: body.title, decisionMakerId: body.decisionMakerId },
    });

    return apiResponse({ decisionRequestId: requestId }, 201);
  } catch (err) {
    return apiError(err);
  }
}
