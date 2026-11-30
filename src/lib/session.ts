import { NextRequest } from "next/server";
import { verifyToken, type JwtPayload } from "./auth";

export async function getSession(
  req: NextRequest
): Promise<JwtPayload | null> {
  try {
    const cookie = req.cookies.get("dr_session");
    if (!cookie?.value) return null;
    return await verifyToken(cookie.value);
  } catch {
    return null;
  }
}

export async function requireSession(req: NextRequest): Promise<JwtPayload> {
  const session = await getSession(req);
  if (!session) {
    throw new ApiError(401, "Authentication required.");
  }
  return session;
}

export async function requireLead(req: NextRequest): Promise<JwtPayload> {
  const session = await requireSession(req);
  if (session.role !== "lead") {
    throw new ApiError(403, "Only team leads can perform this action.");
  }
  return session;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
  }
}

export function apiResponse<T>(data: T, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function apiError(error: unknown): Response {
  if (error instanceof ApiError) {
    return new Response(
      JSON.stringify({ error: { message: error.message } }),
      { status: error.status, headers: { "Content-Type": "application/json" } }
    );
  }
  console.error("[API Error]", error);
  return new Response(
    JSON.stringify({ error: { message: "Internal server error." } }),
    { status: 500, headers: { "Content-Type": "application/json" } }
  );
}
