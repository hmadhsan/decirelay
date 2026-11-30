import { NextRequest } from "next/server";
import { requireSession, apiError, apiResponse } from "@/lib/session";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(req: NextRequest): Promise<Response> {
  try {
    const session = await requireSession(req);
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        workspaceId: users.workspaceId,
      })
      .from(users)
      .where(eq(users.id, session.sub))
      .limit(1);
    if (!user) return apiResponse({ error: { message: "User not found." } }, 404);
    return apiResponse({ user });
  } catch (err) {
    return apiError(err);
  }
}
