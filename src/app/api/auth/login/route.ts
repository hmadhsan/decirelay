import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { verifyPassword, signToken } from "@/lib/auth";
import { apiError, apiResponse } from "@/lib/session";
import { eq } from "drizzle-orm";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const body = schema.parse(await req.json());

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, body.email))
      .limit(1);

    if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
      return apiResponse({ error: { message: "Invalid email or password." } }, 401);
    }

    const token = await signToken({
      sub: user.id,
      workspaceId: user.workspaceId,
      role: user.role,
    });

    const response = apiResponse({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        workspaceId: user.workspaceId,
      },
    });

    const headers = new Headers(response.headers);
    headers.set(
      "Set-Cookie",
      `dr_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 3600}`
    );
    return new Response(response.body, { status: 200, headers });
  } catch (err) {
    return apiError(err);
  }
}
