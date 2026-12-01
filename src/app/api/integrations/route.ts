import { NextRequest } from "next/server";
import { requireSession, apiError, apiResponse } from "@/lib/session";
import { db, ensureDb } from "@/db";
import { integrations } from "@/db/schema";
import { eq, and } from "drizzle-orm";

// GET /api/integrations — list integration connection status for workspace
export async function GET(req: NextRequest): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();

    const providers = ["slack", "linear", "notion", "google_calendar"] as const;

    // Ensure a row exists for each provider
    const existing = await db
      .select()
      .from(integrations)
      .where(eq(integrations.workspaceId, session.workspaceId));

    const existingProviders = new Set(existing.map((i) => i.provider));

    const missing = providers.filter((p) => !existingProviders.has(p));
    if (missing.length > 0) {
      await db.insert(integrations).values(
        missing.map((p) => ({
          id: crypto.randomUUID(),
          workspaceId: session.workspaceId,
          provider: p,
          status: "disconnected" as "disconnected" | "connected" | "error",
          createdAt: new Date(),
          updatedAt: new Date(),
        }))
      );
    }

    const list = await db
      .select()
      .from(integrations)
      .where(eq(integrations.workspaceId, session.workspaceId))
      .orderBy(integrations.provider);

    return apiResponse({ integrations: list });
  } catch (err) {
    return apiError(err);
  }
}

// PATCH /api/integrations/[id] — update integration status (connect/disconnect)
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const { id } = await params;
    const body = (await req.json()) as {
      status?: "connected" | "disconnected" | "error";
      config?: string;
    };

    const [existing] = await db
      .select()
      .from(integrations)
      .where(
        and(eq(integrations.id, id), eq(integrations.workspaceId, session.workspaceId))
      )
      .limit(1);
    if (!existing) throw new Error("Integration not found.");

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (body.status !== undefined) {
      updateData.status = body.status;
      if (body.status === "connected") updateData.connectedAt = new Date();
      if (body.status === "disconnected") updateData.connectedAt = null;
    }
    if (body.config !== undefined) updateData.config = body.config;

    await db.update(integrations).set(updateData).where(eq(integrations.id, id));

    return apiResponse({ ok: true });
  } catch (err) {
    return apiError(err);
  }
}
