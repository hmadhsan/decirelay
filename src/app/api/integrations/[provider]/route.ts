import { NextRequest } from "next/server";
import { requireSession, apiError, apiResponse } from "@/lib/session";
import { db, ensureDb } from "@/db";
import { integrations } from "@/db/schema";
import { eq, and } from "drizzle-orm";

// GET /api/integrations/[provider] — get a single integration status
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const { provider } = (await params) as { provider: "slack" | "linear" | "notion" | "google_calendar" };

    const [integration] = await db
      .select()
      .from(integrations)
      .where(
        and(
          eq(integrations.workspaceId, session.workspaceId),
          eq(integrations.provider, provider)
        )
      )
      .limit(1);

    if (!integration) {
      return apiResponse(
        {
          provider,
          status: "disconnected",
          connectedAt: null,
          lastSyncAt: null,
        },
        404
      );
    }

    return apiResponse({ integration });
  } catch (err) {
    return apiError(err);
  }
}

// PATCH /api/integrations/[provider] — connect/disconnect an integration
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const { provider } = (await params) as { provider: "slack" | "linear" | "notion" | "google_calendar" };
    const body = (await req.json()) as {
      status?: "connected" | "disconnected" | "error";
      config?: string;
    };

    const [existing] = await db
      .select()
      .from(integrations)
      .where(
        and(
          eq(integrations.workspaceId, session.workspaceId),
          eq(integrations.provider, provider)
        )
      )
      .limit(1);

    if (!existing) {
      // Create new integration row
      const id = crypto.randomUUID();
      const now = new Date();
      await db.insert(integrations).values({
        id,
        workspaceId: session.workspaceId,
        provider,
        status: body.status ?? "disconnected",
        connectedAt: body.status === "connected" ? now : null,
        config: body.config ?? null,
        createdAt: now,
        updatedAt: now,
      });
      return apiResponse({ ok: true, id });
    }

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (body.status !== undefined) {
      updateData.status = body.status;
      if (body.status === "connected") updateData.connectedAt = new Date();
      if (body.status === "disconnected") updateData.connectedAt = null;
    }
    if (body.config !== undefined) updateData.config = body.config;

    await db
      .update(integrations)
      .set(updateData)
      .where(
        and(
          eq(integrations.workspaceId, session.workspaceId),
          eq(integrations.provider, provider)
        )
      );

    return apiResponse({ ok: true });
  } catch (err) {
    return apiError(err);
  }
}
