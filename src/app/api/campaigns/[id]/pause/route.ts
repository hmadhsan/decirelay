import { NextRequest } from "next/server";
import { requireLead, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, writeAudit } from "@/db";
import { campaigns, meetings } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { canExecuteSoftPause } from "@/domain/meeting-reset-engine";
import type { CampaignState } from "@/domain/meeting-reset-engine";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireLead(req);
    const { id } = await params;

    const [campaign] = await db
      .select()
      .from(campaigns)
      .where(and(eq(campaigns.id, id), eq(campaigns.workspaceId, session.workspaceId)))
      .limit(1);
    if (!campaign) throw new ApiError(404, "Campaign not found.");

    const campaignState: CampaignState = {
      phase: campaign.phase,
      pauseEndsAt: campaign.pauseEndsAt,
    };
    const guard = canExecuteSoftPause(campaignState);
    if (guard !== true) throw new ApiError(409, guard);

    const pauseEndsAt = new Date(
      Date.now() + campaign.pauseDays * 24 * 60 * 60 * 1000
    );

    await db
      .update(campaigns)
      .set({ phase: "paused", pauseEndsAt, updatedAt: new Date() })
      .where(eq(campaigns.id, id));

    // Pause all non-excluded active meetings
    await db
      .update(meetings)
      .set({ status: "paused", updatedAt: new Date() })
      .where(
        and(eq(meetings.campaignId, id), eq(meetings.status, "active"))
      );

    await writeAudit({
      workspaceId: session.workspaceId,
      actorId: session.sub,
      entityType: "campaign",
      entityId: id,
      action: "soft_paused",
      metadata: { pauseEndsAt: pauseEndsAt.toISOString() },
    });

    return apiResponse({ ok: true, pauseEndsAt });
  } catch (err) {
    return apiError(err);
  }
}
