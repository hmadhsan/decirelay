import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession, apiError, apiResponse } from "@/lib/session";
import { db, newId, writeAudit, ensureDb } from "@/db";
import { meetingInsights } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { computeAsyncScore, recommendFromScore } from "@/domain/meeting-intelligence-engine";

const createSchema = z.object({
  title: z.string().min(3).max(200),
  minutesPerWeek: z.number().int().min(1),
  attendeeCount: z.number().int().min(1).default(1),
  externalEventId: z.string().optional(),
  hasClearAgenda: z.boolean().default(false),
  producesDecisions: z.boolean().default(false),
  recurring: z.boolean().default(true),
});

// GET /api/meeting-insights — list meeting insights for workspace
export async function GET(req: NextRequest): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const recommendation = searchParams.get("recommendation");

    const conditions = [eq(meetingInsights.workspaceId, session.workspaceId)];
    if (status) {
      conditions.push(
        eq(
          meetingInsights.status,
          status as
            | "identified"
            | "approved_for_experiment"
            | "replaced"
            | "kept"
            | "rejected"
        )
      );
    }
    if (recommendation) {
      conditions.push(
        eq(meetingInsights.recommendation, recommendation as "replace" | "shorten" | "keep")
      );
    }

    const list = await db
      .select({
        id: meetingInsights.id,
        title: meetingInsights.title,
        externalEventId: meetingInsights.externalEventId,
        minutesPerWeek: meetingInsights.minutesPerWeek,
        attendeeCount: meetingInsights.attendeeCount,
        asyncScore: meetingInsights.asyncScore,
        recommendation: meetingInsights.recommendation,
        rationale: meetingInsights.rationale,
        isAiGenerated: meetingInsights.isAiGenerated,
        status: meetingInsights.status,
        timeSavedMinutes: meetingInsights.timeSavedMinutes,
        leadDecisionBy: meetingInsights.leadDecisionBy,
        leadDecisionAt: meetingInsights.leadDecisionAt,
        createdAt: meetingInsights.createdAt,
        updatedAt: meetingInsights.updatedAt,
      })
      .from(meetingInsights)
      .where(and(...conditions))
      .orderBy(desc(meetingInsights.createdAt));

    return apiResponse({ meetingInsights: list });
  } catch (err) {
    return apiError(err);
  }
}

// POST /api/meeting-insights — create a meeting insight (AI-scored)
export async function POST(req: NextRequest): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const body = createSchema.parse(await req.json());

    const asyncScore = computeAsyncScore({
      minutesPerWeek: body.minutesPerWeek,
      attendeeCount: body.attendeeCount,
      hasClearAgenda: body.hasClearAgenda,
      producesDecisions: body.producesDecisions,
      recurring: body.recurring,
    });

    const recommendation = recommendFromScore(asyncScore);

    const insightId = newId();
    const now = new Date();

    await db.insert(meetingInsights).values({
      id: insightId,
      workspaceId: session.workspaceId,
      title: body.title,
      externalEventId: body.externalEventId ?? null,
      minutesPerWeek: body.minutesPerWeek,
      attendeeCount: body.attendeeCount,
      asyncScore,
      recommendation,
      rationale: null,
      isAiGenerated: 1,
      status: "identified",
      timeSavedMinutes: 0,
      createdAt: now,
      updatedAt: now,
    });

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "meeting_insight",
      entityId: insightId,
      action: "created",
      metadata: { title: body.title, asyncScore, recommendation },
    });

    return apiResponse({ meetingInsightId: insightId, asyncScore, recommendation }, 201);
  } catch (err) {
    return apiError(err);
  }
}
