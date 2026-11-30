import { NextRequest } from "next/server";
import { requireSession, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, ensureDb } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

// GET /api/workspaces/[id]/members — list workspace members
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const { id } = await params;

    // Verify workspace access
    if (id !== session.workspaceId) throw new ApiError(403, "Access denied.");

    const members = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.workspaceId, id))
      .orderBy(users.createdAt);

    return apiResponse({ members });
  } catch (err) {
    return apiError(err);
  }
}
