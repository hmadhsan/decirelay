import { requireServerSession } from "@/lib/server-session";
import { db, ensureDb } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export default async function WorkspaceMembersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireServerSession();
  await ensureDb();
  const { id } = await params;

  if (id !== session.workspaceId) {
    return new Response("Access denied", { status: 403 });
  }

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

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">D</div>
          <span className="font-semibold text-slate-900">DeciRelay</span>
          <span className="text-slate-300 mx-1">|</span>
          <span className="text-sm text-slate-500">Workspace Members</span>
        </div>
        <div className="flex items-center gap-4">
          <a href="/dashboard" className="text-sm text-slate-500 hover:text-slate-900">← Dashboard</a>
          <button
            onClick={() => fetch("/api/auth/logout", { method: "POST" }).then(() => window.location.href = "/login")}
            className="text-sm text-slate-500 hover:text-slate-900"
          >
            Sign out
          </button>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Workspace Members</h1>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-900">Members ({members.length})</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {members.length === 0 ? (
              <div className="px-5 py-12 text-center text-slate-400 text-sm">
                No members found.
              </div>
            ) : (
              members.map((m) => (
                <div key={m.id} className="px-5 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-medium text-sm">
                      {m.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-medium text-slate-900">{m.name}</div>
                      <div className="text-sm text-slate-500">{m.email}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${m.role === "lead" ? "bg-purple-100 text-purple-700" : "bg-slate-100 text-slate-700"}`}>
                      {m.role}
                    </span>
                    <span className="text-xs text-slate-400">{new Date(m.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
          <p className="font-medium mb-1">Workspace Isolation</p>
          <p>All data (blockers, actions, meetings, restore requests) is scoped to this workspace. Members can only access their own workspace&apos;s data.</p>
        </div>
      </main>
    </div>
  );
}
