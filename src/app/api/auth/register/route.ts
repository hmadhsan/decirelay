import { NextRequest } from "next/server";
import { z } from "zod";
import { db, newId } from "@/db";
import { users, workspaces } from "@/db/schema";
import { hashPassword, signToken } from "@/lib/auth";
import { apiError, apiResponse } from "@/lib/session";
import { slugify } from "@/lib/utils";
import { eq } from "drizzle-orm";

const schema = z.object({
  workspaceName: z.string().min(2).max(80),
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const body = schema.parse(await req.json());

    // Check email not already taken
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, body.email))
      .limit(1);
    if (existing.length > 0) {
      return apiResponse({ error: { message: "Email already registered." } }, 409);
    }

    const workspaceId = newId();
    const userId = newId();
    const slug = slugify(body.workspaceName) + "-" + workspaceId.slice(0, 6);

    await db.insert(workspaces).values({
      id: workspaceId,
      name: body.workspaceName,
      slug,
    });

    const passwordHash = await hashPassword(body.password);
    await db.insert(users).values({
      id: userId,
      workspaceId,
      email: body.email,
      name: body.name,
      passwordHash,
      role: "lead", // First user in a workspace is always lead
    });

    const token = await signToken({
      sub: userId,
      workspaceId,
      role: "lead",
    });

    const response = apiResponse(
      { user: { id: userId, name: body.name, email: body.email, role: "lead", workspaceId } },
      201
    );
    const headers = new Headers(response.headers);
    headers.set(
      "Set-Cookie",
      `dr_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 3600}`
    );
    return new Response(response.body, { status: 201, headers });
  } catch (err) {
    return apiError(err);
  }
}
