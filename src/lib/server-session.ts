import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import type { JwtPayload } from "@/lib/auth";

export async function getServerSession(): Promise<JwtPayload | null> {
  const cookieStore = await cookies();
  const session = cookieStore.get("dr_session");
  if (!session?.value) return null;
  try {
    return await verifyToken(session.value);
  } catch {
    return null;
  }
}

export async function requireServerSession(): Promise<JwtPayload> {
  const session = await getServerSession();
  if (!session) redirect("/login");
  return session;
}
