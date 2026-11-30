import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";

export default async function HomePage() {
  // Redirect to dashboard if already logged in
  const cookieStore = await cookies();
  const session = cookieStore.get("dr_session");
  if (session?.value) {
    try {
      await verifyToken(session.value);
      redirect("/dashboard");
    } catch {}
  }
  redirect("/login");
}
