import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession, requireLead, apiError, apiResponse } from "@/lib/session";
import { db, newId, writeAudit } from "@/db";
import { campaigns, meetings } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { scanRecurringMeetings } from "@/integrations/google-calendar";

// GET /api/campaigns — list campaigns for workspace
export async function GET(req: NextRequest): Promise<Response> {
  try {
    const session = await requireSession(req);
    const list = await db
      .select()
      .from(campaigns)
      .where(eq(campaigns.workspaceId, session.workspaceId));
    return apiResponse({ campaigns: list });
  } catch (err) {
    return apiError(err);
  }
}

const createSchema = z.object({
  pauseDays: z.number().int().min(7).max(42).default(14),
});

// POST /api/campaigns — create + scan
export async function POST(req: NextRequest): Promise<Response> {
  try {
    const session = await requireLead(req);
    const body = createSchema.parse(await req.json());

    // Only one active campaign per workspace
    const existing = await db
      .select({ id: campaigns.id, phase: campaigns.phase })
      .from(campaigns)
      .where(
        and(
          eq(campaigns.workspaceId, session.workspaceId),
          // Not completed
        )
      )
      .limit(1);

    // Allow if no active non-completed campaign
    const active = existing.filter((c) => c.phase !== "completed");
    if (active.length > 0) {
      return apiResponse(
        { error: { message: "An active campaign already exists. Complete or archive it first." } },
        409
      );
    }

    const campaignId = newId();
    const now = new Date();

    await db.insert(campaigns).values({
      id: campaignId,
      workspaceId: session.workspaceId,
      phase: "preview",
      pauseDays: body.pauseDays,
      createdBy: session.sub,
      createdAt: now,
      updatedAt: now,
    });

    // Scan calendar (uses demo data when no credentials are configured)
    const events = await scanRecurringMeetings(null);

    const meetingRows = events.map((e) => ({
      id: newId(),
      workspaceId: session.workspaceId,
      campaignId,
      externalEventId: e.id,
      title: e.title,
      originalMinutesPerWeek: e.minutesPerWeek,
      attendeeCount: e.attendeeCount,
      status: "active" as const,
      createdAt: now,
      updatedAt: now,
    }));

    if (meetingRows.length > 0) {
      await db.insert(meetings).values(meetingRows);
    }

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "campaign",
      entityId: campaignId,
      action: "created",
      metadata: { meetingCount: meetingRows.length, pauseDays: body.pauseDays },
    });

    const campaign = await db
      .select()
      .from(campaigns)
      .where(eq(campaigns.id, campaignId))
      .limit(1);

    const allMeetings = await db
      .select()
      .from(meetings)
      .where(eq(meetings.campaignId, campaignId));

    return apiResponse({ campaign: campaign[0], meetings: allMeetings }, 201);
  } catch (err) {
    return apiError(err);
  }
}
