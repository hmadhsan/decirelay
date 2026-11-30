"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Blocker {
  id: string;
  title: string;
  description: string;
  priority: "low" | "medium" | "high" | "critical";
  status: "open" | "in_progress" | "resolved" | "closed";
  ownerId: string;
  createdBy: string;
  resolvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface Props {
  session: { workspaceId: string; role: string; sub: string };
  blockers: Blocker[];
}

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-slate-100 text-slate-700",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-amber-100 text-amber-800",
  critical: "bg-red-100 text-red-800",
};

const STATUS_COLORS: Record<string, string> = {
  open: "bg-slate-100 text-slate-700",
  in_progress: "bg-blue-100 text-blue-700",
  resolved: "bg-green-100 text-green-800",
  closed: "bg-slate-200 text-slate-500",
};

export default function BlockersClient({ session, blockers }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", priority: "medium" as "low" | "medium" | "high" | "critical", ownerId: session.sub });

  const isLead = session.role === "lead";

  async function createBlocker() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/blockers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json() as { error?: { message: string } };
      if (!res.ok) { setError(data.error?.message ?? "Failed to create blocker."); return; }
      setOpenForm(false);
      setForm({ title: "", description: "", priority: "medium", ownerId: session.sub });
      router.refresh();
    } catch { setError("Network error."); } finally { setLoading(false); }
  }

  async function updateStatus(id: string, status: string) {
    try {
      const res = await fetch(`/api/blockers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) { const d = await res.json() as { error?: { message: string } }; setError(d.error?.message ?? "Update failed."); return; }
      router.refresh();
    } catch { setError("Network error."); }
  }

  const stats = {
    total: blockers.length,
    open: blockers.filter((b) => b.status === "open").length,
    inProgress: blockers.filter((b) => b.status === "in_progress").length,
    resolved: blockers.filter((b) => b.status === "resolved").length,
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">D</div>
          <span className="font-semibold text-slate-900">DeciRelay</span>
          <span className="text-slate-300 mx-1">|</span>
          <span className="text-sm text-slate-500">Blockers</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-slate-500 hover:text-slate-900">← Dashboard</Link>
          <span className="text-sm text-slate-500 capitalize">{session.role}</span>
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
            <h1 className="text-2xl font-bold text-slate-900">Blockers</h1>
            <p className="text-slate-500 text-sm mt-0.5">Track and resolve issues blocking your team.</p>
          </div>
          <button
            onClick={() => setOpenForm(!openForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            + Report Blocker
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">{error}</div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500 uppercase tracking-wide">Total</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500 uppercase tracking-wide">Open</div>
            <div className="text-2xl font-bold text-amber-800 mt-1">{stats.open}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500 uppercase tracking-wide">In Progress</div>
            <div className="text-2xl font-bold text-blue-800 mt-1">{stats.inProgress}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500 uppercase tracking-wide">Resolved</div>
            <div className="text-2xl font-bold text-green-800 mt-1">{stats.resolved}</div>
          </div>
        </div>

        {/* Create Blocker Form */}
        {openForm && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="font-semibold text-slate-900">Report a New Blocker</h3>
            <form onSubmit={(e) => { e.preventDefault(); createBlocker(); }} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. API rate limiting causing timeouts"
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
                  placeholder="Describe the blocker and its impact on the team"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as "low" | "medium" | "high" | "critical" })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Owner</label>
                  <select
                    value={form.ownerId}
                    onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={session.sub}>{session.sub.slice(0, 8)}… (you)</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                >
                  {loading ? "Creating…" : "Create Blocker"}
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

        {/* Blockers List */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {blockers.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="text-4xl mb-4">🚧</div>
              <h3 className="text-lg font-semibold text-slate-900">No blockers yet</h3>
              <p className="text-slate-500 text-sm">Report your first blocker to start tracking issues that need attention.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {blockers.map((b) => (
                <div key={b.id} className="px-5 py-4 flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLORS[b.priority] ?? PRIORITY_COLORS.medium}`}>
                        {b.priority}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[b.status] ?? STATUS_COLORS.open}`}>
                        {b.status.replace("_", " ")}
                      </span>
                    </div>
                    <Link
                      href={`/blockers/${b.id}`}
                      className="text-lg font-semibold text-slate-900 hover:text-blue-600 hover:underline"
                    >
                      {b.title}
                    </Link>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">{b.description}</p>
                    <div className="text-xs text-slate-400 mt-2 flex items-center gap-3">
                      <span>Owner: {b.ownerId.slice(0, 8)}…</span>
                      <span>•</span>
                      <span>Created: {b.createdAt.toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {b.status !== "resolved" && b.status !== "closed" && (
                      <button
                        onClick={() => updateStatus(b.id, "in_progress")}
                        className="text-xs border border-blue-300 rounded px-2.5 py-1 text-blue-600 hover:bg-blue-50"
                      >
                        Start
                      </button>
                    )}
                    {b.status === "in_progress" && (
                      <button
                        onClick={() => updateStatus(b.id, "resolved")}
                        className="text-xs border border-green-300 rounded px-2.5 py-1 text-green-600 hover:bg-green-50"
                      >
                        Resolve
                      </button>
                    )}
                    {isLead && (
                      <button
                        onClick={() => updateStatus(b.id, "closed")}
                        className="text-xs border border-slate-300 rounded px-2.5 py-1 text-slate-600 hover:bg-slate-50"
                      >
                        Close
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
