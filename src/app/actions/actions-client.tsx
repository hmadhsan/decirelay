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
  todo: "bg-slate-100 text-slate-700",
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

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">D</div>
          <span className="font-semibold text-slate-900">DeciRelay</span>
          <span className="text-slate-300 mx-1">|</span>
          <span className="text-sm text-slate-500">Actions</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-slate-500 hover:text-slate-900">← Dashboard</Link>
          <button
            onClick={() => fetch("/api/auth/logout", { method: "POST" }).then(() => router.push("/login"))}
            className="text-sm text-slate-500 hover:text-slate-900"
          >
            Sign out
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Action Tracking</h1>
            <p className="text-slate-500 text-sm mt-0.5">Track follow-up work from decisions and blockers until verified complete.</p>
          </div>
          <button
            onClick={() => setOpenForm(!openForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            + Create Action
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">{error}</div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {[stats.total, stats.todo, stats.inProgress, stats.completed, stats.verified, stats.overdue].forEach !== undefined && null}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500 uppercase tracking-wide">Total</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500 uppercase tracking-wide">To Do</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{stats.todo}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500 uppercase tracking-wide">In Progress</div>
            <div className="text-2xl font-bold text-blue-800 mt-1">{stats.inProgress}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500 uppercase tracking-wide">Completed</div>
            <div className="text-2xl font-bold text-green-800 mt-1">{stats.completed}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500 uppercase tracking-wide">Verified</div>
            <div className="text-2xl font-bold text-purple-800 mt-1">{stats.verified}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500 uppercase tracking-wide">Overdue</div>
            <div className={`text-2xl font-bold mt-1 ${stats.overdue > 0 ? "text-red-700" : "text-green-700"}`}>
              {stats.overdue}
            </div>
          </div>
        </div>

        {/* Create Action Form */}
        {openForm && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="font-semibold text-slate-900">Create a New Action</h3>
            <form onSubmit={(e) => { e.preventDefault(); createAction(); }} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. Update API rate limit configuration"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="What needs to be done and how to verify completion"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Owner</label>
                  <input
                    value={form.ownerId}
                    onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="User ID"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Deadline</label>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                >
                  {loading ? "Creating…" : "Create Action"}
                </button>
                <button
                  type="button"
                  onClick={() => setOpenForm(false)}
                  className="text-slate-600 px-4 py-2 rounded-lg text-sm hover:bg-slate-100"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Actions List */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {actionsList.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="text-4xl mb-4">✅</div>
              <h3 className="text-lg font-semibold text-slate-900">No actions yet</h3>
              <p className="text-slate-500 text-sm">Create actions from approved decisions or blockers to track follow-up work.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {actionsList.map((a) => {
                const overdue = a.deadline && new Date(a.deadline) < new Date() && a.status !== "verified";
                return (
                  <div key={a.id} className="px-5 py-4 flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[a.status] ?? STATUS_COLORS.todo}`}>
                          {a.status.replace("_", " ")}
                        </span>
                        {overdue && (
                          <span className="text-xs bg-red-50 text-red-700 px-2 py-0.5 rounded">Overdue</span>
                        )}
                      </div>
                      <div className="font-semibold text-slate-900">{a.title}</div>
                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">{a.description}</p>
                      <div className="text-xs text-slate-400 mt-2 flex items-center gap-3">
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
                          className="text-xs border border-blue-300 rounded px-2.5 py-1 text-blue-600 hover:bg-blue-50"
                        >
                          Start
                        </button>
                      )}
                      {a.status === "in_progress" && (
                        <button
                          onClick={() => updateStatus(a.id, "completed")}
                          className="text-xs border border-green-300 rounded px-2.5 py-1 text-green-600 hover:bg-green-50"
                        >
                          Mark Complete
                        </button>
                      )}
                      {isLead && a.status === "completed" && (
                        <button
                          onClick={() => updateStatus(a.id, "verified")}
                          className="text-xs border border-purple-300 rounded px-2.5 py-1 text-purple-600 hover:bg-purple-50"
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
