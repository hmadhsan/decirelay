"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Action {
  id: string;
  title: string;
  description: string;
  status: string;
  ownerId: string;
  deadline: string | null;
  completedAt: string | null;
  verifiedAt: string | null;
  sourceType: string;
  sourceId: string;
  createdAt: string;
  updatedAt: string;
}

interface Props {
  session: { workspaceId: string; role: string; sub: string };
  actions: Action[];
}

const STATUS_COLORS: Record<string, string> = {
  todo: "bg-light text-ink-70",
  in_progress: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-800",
  verified: "bg-purple-100 text-purple-800",
};

export default function ActionsClient({ session, actions: actionsList }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", ownerId: session.sub, deadline: "", sourceType: "blocker" as const, sourceId: "" });

  const isLead = session.role === "lead";

  const stats = {
    total: actionsList.length,
    todo: actionsList.filter((a) => a.status === "todo").length,
    inProgress: actionsList.filter((a) => a.status === "in_progress").length,
    completed: actionsList.filter((a) => a.status === "completed").length,
    verified: actionsList.filter((a) => a.status === "verified").length,
    overdue: actionsList.filter((a) => a.deadline && new Date(a.deadline) < new Date() && a.status !== "verified").length,
  };

  async function createAction() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, deadline: form.deadline || undefined }),
      });
      const data = await res.json() as { error?: { message: string } };
      if (!res.ok) { setError(data.error?.message ?? "Failed to create action."); return; }
      setOpenForm(false);
      setForm({ title: "", description: "", ownerId: session.sub, deadline: "", sourceType: "blocker", sourceId: "" });
      router.refresh();
    } catch { setError("Network error."); } finally { setLoading(false); }
  }

  async function updateStatus(id: string, status: string) {
    try {
      const res = await fetch(`/api/actions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) { const d = await res.json() as { error?: { message: string } }; setError(d.error?.message ?? "Update failed."); return; }
      router.refresh();
    } catch { setError("Network error."); }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <nav className="bg-white/80 backdrop-blur-md border-b border-light sticky top-0 z-20 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-[3px] bg-dark flex items-center justify-center text-white font-bold text-xs font-feature-lig">D</div>
          <span className="font-semibold text-ink tracking-tight text-[20px] leading-[1.2] tracking-[-0.2px]">DeciRelay</span>
          <span className="text-ink-52 mx-1 text-xs">|</span>
          <span className="text-xs text-ink-52">Actions</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-ink-63 hover:text-ink font-feature-lig">← Dashboard</Link>
          <button onClick={logout} className="text-sm text-ink-63 hover:text-ink transition-colors font-feature-lig">
            Sign out
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[32px] leading-[0.9] tracking-[-0.32px] text-ink font-feature-lig">Action Tracking</h1>
            <p className="text-[14px] text-ink-63 mt-1">Track follow-up work from decisions and blockers until verified complete.</p>
          </div>
          <button
            onClick={() => setOpenForm(!openForm)}
            className="bg-dark text-white px-4 py-2 rounded-[5px] text-sm font-semibold hover:bg-dark-brown transition-colors font-feature-lig whitespace-nowrap"
          >
            <span className="mr-2">+</span> Create Action
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-[5px] p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="bg-white border border-light rounded-[5px] p-4">
            <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">Total</div>
            <div className="text-[20px] font-bold text-ink mt-1">{stats.total}</div>
          </div>
          <div className="bg-white border border-light rounded-[5px] p-4">
            <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">To Do</div>
            <div className="text-[20px] font-bold text-ink-800 mt-1">{stats.todo}</div>
          </div>
          <div className="bg-white border border-light rounded-[5px] p-4">
            <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">In Progress</div>
            <div className="text-[20px] font-bold text-blue-800 mt-1">{stats.inProgress}</div>
          </div>
          <div className="bg-white border border-light rounded-[5px] p-4">
            <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">Completed</div>
            <div className="text-[20px] font-bold text-green-800 mt-1">{stats.completed}</div>
          </div>
          <div className="bg-white border border-light rounded-[5px] p-4">
            <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">Verified</div>
            <div className="text-[20px] font-bold text-purple-800 mt-1">{stats.verified}</div>
          </div>
          <div className="bg-white border border-light rounded-[5px] p-4">
            <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">Overdue</div>
            <div className={`text-[20px] font-bold mt-1 ${stats.overdue > 0 ? "text-red-700" : "text-green-700"}`}>
              {stats.overdue}
            </div>
          </div>
        </div>

        {openForm && (
          <div className="bg-white border border-light rounded-[5px] p-6 space-y-4">
            <h3 className="font-semibold text-ink mb-4 font-feature-lig">Create a New Action</h3>
            <form onSubmit={(e) => { e.preventDefault(); createAction(); }} className="space-y-3">
              <div>
                <label className="block text-[10px] font-medium text-ink-70 mb-1 font-feature-lig">Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full border border-light rounded-[5px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dark font-feature-lig"
                  placeholder="e.g. Update API rate limit configuration"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-ink-70 mb-1 font-feature-lig">Description</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-light rounded-[5px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dark font-feature-lig"
                  placeholder="What needs to be done and how to verify completion"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-medium text-ink-70 mb-1 font-feature-lig">Owner</label>
                  <input
                    value={form.ownerId}
                    onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
                    className="w-full border border-light rounded-[5px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dark font-feature-lig"
                    placeholder="User ID"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-ink-70 mb-1 font-feature-lig">Deadline</label>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="w-full border border-light rounded-[5px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dark font-feature-lig"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-dark text-white px-4 py-2 rounded-[5px] text-sm font-semibold hover:bg-dark-brown disabled:opacity-60 font-feature-lig whitespace-nowrap"
                >
                  {loading ? "Creating…" : "Create Action"}
                </button>
                <button
                  type="button"
                  onClick={() => setOpenForm(false)}
                  className="flex-1 text-ink-600 px-4 py-2 rounded-[5px] text-sm hover:bg-dark/5 font-feature-lig whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white border border-light rounded-[5px] overflow-hidden">
          {actionsList.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="text-4xl mb-4">✅</div>
              <h3 className="text-lg font-semibold text-ink">No actions yet</h3>
              <p className="text-[14px] text-ink-63 text-sm">Create actions from approved decisions or blockers to track follow-up work.</p>
            </div>
          ) : (
            <div className="divide-y divide-light">
              {actionsList.map((a) => {
                const overdue = a.deadline && new Date(a.deadline) < new Date() && a.status !== "verified";
                return (
                  <div key={a.id} className="px-6 py-4 flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[a.status] ?? STATUS_COLORS.todo} font-feature-lig`}>
                          {a.status.replace("_", " ")}
                        </span>
                        {overdue && (
                          <span className="text-[10px] bg-red-50 text-red-700 px-2 py-0.5 rounded font-feature-lig">Overdue</span>
                        )}
                      </div>
                      <div className="font-semibold text-ink">{a.title}</div>
                      <p className="text-sm text-ink-63 mt-1 line-clamp-2">{a.description}</p>
                      <div className="text-[10px] text-ink-52 mt-2 flex items-center gap-3">
                        <span>Owner: {a.ownerId.slice(0, 8)}…</span>
                        {a.deadline && (
                          <>
                            <span>•</span>
                            <span>Deadline: {new Date(a.deadline).toLocaleDateString()}</span>
                          </>
                        )}
                        {a.completedAt && (
                          <>
                            <span>•</span>
                            <span>Completed: {new Date(a.completedAt).toLocaleDateString()}</span>
                          </>
                        )}
                        {a.verifiedAt && (
                          <>
                            <span>•</span>
                            <span>Verified: {new Date(a.verifiedAt).toLocaleDateString()}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      {a.status === "todo" && (
                        <button
                          onClick={() => updateStatus(a.id, "in_progress")}
                          className="text-[13px] border border-dark rounded-[3px] text-dark hover:bg-dark-brown transition-colors px-2.5 py-1 font-feature-lig whitespace-nowrap"
                        >
                          Start
                        </button>
                      )}
                      {a.status === "in_progress" && (
                        <button
                          onClick={() => updateStatus(a.id, "completed")}
                          className="text-[13px] border border-dark rounded-[3px] text-dark hover:bg-dark-brown transition-colors px-2.5 py-1 font-feature-lig whitespace-nowrap"
                        >
                          Mark Complete
                        </button>
                      )}
                      {isLead && a.status === "completed" && (
                        <button
                          onClick={() => updateStatus(a.id, "verified")}
                          className="text-[13px] border border-dark rounded-[3px] text-dark hover:bg-dark-brown transition-colors px-2.5 py-1 font-feature-lig whitespace-nowrap"
                        >
                          Verify
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
