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
  low: "bg-light text-ink-70",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-amber-100 text-amber-800",
  critical: "bg-red-100 text-red-800",
};

const STATUS_COLORS: Record<string, string> = {
  open: "bg-light text-ink-70",
  in_progress: "bg-blue-100 text-blue-700",
  resolved: "bg-green-100 text-green-800",
  closed: "bg-light text-ink-52",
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

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  const stats = {
    total: blockers.length,
    open: blockers.filter((b) => b.status === "open").length,
    inProgress: blockers.filter((b) => b.status === "in_progress").length,
    resolved: blockers.filter((b) => b.status === "resolved").length,
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      <nav className="bg-white/80 backdrop-blur-md border-b border-light sticky top-0 z-20 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-[3px] bg-dark flex items-center justify-center text-white font-bold text-xs font-feature-lig">D</div>
          <span className="font-semibold text-ink tracking-tight text-[20px] leading-[1.2] tracking-[-0.2px]">DeciRelay</span>
          <span className="text-ink-52 mx-1 text-xs">|</span>
          <span className="text-xs text-ink-52">Blockers</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-ink-63 hover:text-ink font-feature-lig">← Dashboard</Link>
          <span className="text-[10px] text-ink-52 capitalize font-feature-lig">{session.role}</span>
          <button onClick={logout} className="text-sm text-ink-63 hover:text-ink transition-colors font-feature-lig">
            Sign out
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[32px] leading-[0.9] tracking-[-0.32px] text-ink font-feature-lig">Blockers</h1>
            <p className="text-[14px] text-ink-63 mt-1">Track and resolve issues blocking your team.</p>
          </div>
          <button
            onClick={() => setOpenForm(!openForm)}
            className="bg-dark text-white px-4 py-2 rounded-[5px] text-sm font-semibold hover:bg-dark-brown transition-colors font-feature-lig whitespace-nowrap"
          >
            <span className="mr-2">+</span> Report Blocker
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-[5px] p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border border-light rounded-[5px] p-4">
            <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">Total</div>
            <div className="text-[20px] font-bold text-ink mt-1">{stats.total}</div>
          </div>
          <div className="bg-white border border-light rounded-[5px] p-4">
            <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">Open</div>
            <div className="text-[20px] font-bold text-amber-800 mt-1">{stats.open}</div>
          </div>
          <div className="bg-white border border-light rounded-[5px] p-4">
            <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">In Progress</div>
            <div className="text-[20px] font-bold text-blue-800 mt-1">{stats.inProgress}</div>
          </div>
          <div className="bg-white border border-light rounded-[5px] p-4">
            <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">Resolved</div>
            <div className="text-[20px] font-bold text-green-800 mt-1">{stats.resolved}</div>
          </div>
        </div>

        {openForm && (
          <div className="bg-white border border-light rounded-[5px] p-6 space-y-4">
            <h3 className="font-semibold text-ink mb-4 font-feature-lig">Report a New Blocker</h3>
            <form onSubmit={(e) => { e.preventDefault(); createBlocker(); }} className="space-y-3">
              <div>
                <label className="block text-[10px] font-medium text-ink-70 mb-1 font-feature-lig">Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full border border-light rounded-[5px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dark font-feature-lig"
                  placeholder="e.g. API rate limiting causing timeouts"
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
                  placeholder="Describe the blocker and its impact on the team"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-medium text-ink-70 mb-1 font-feature-lig">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as "low" | "medium" | "high" | "critical" })}
                    className="w-full border border-light rounded-[5px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dark font-feature-lig"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-ink-70 mb-1 font-feature-lig">Owner</label>
                  <select
                    value={form.ownerId}
                    onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
                    className="w-full border border-light rounded-[5px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dark font-feature-lig"
                  >
                    <option value={session.sub}>{session.sub.slice(0, 8)}… (you)</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-dark text-white px-4 py-2 rounded-[5px] text-sm font-semibold hover:bg-dark-brown disabled:opacity-60 font-feature-lig whitespace-nowrap"
                >
                  {loading ? "Creating…" : "Create Blocker"}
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
          {blockers.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="text-4xl mb-4">🚧</div>
              <h3 className="text-lg font-semibold text-ink">No blockers yet</h3>
              <p className="text-[14px] text-ink-63 text-sm">Report your first blocker to start tracking issues that need attention.</p>
            </div>
          ) : (
            <div className="divide-y divide-light">
              {blockers.map((b) => (
                <div key={b.id} className="px-6 py-4 flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLORS[b.priority] ?? PRIORITY_COLORS.medium} font-feature-lig`}>
                        {b.priority}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[b.status] ?? STATUS_COLORS.open} font-feature-lig`}>
                        {b.status.replace("_", " ")}
                      </span>
                    </div>
                    <Link
                      href={`/blockers/${b.id}`}
                      className="text-lg font-semibold text-ink hover:text-dark hover:underline font-feature-lig"
                    >
                      {b.title}
                    </Link>
                    <p className="text-sm text-ink-63 mt-1 line-clamp-2">{b.description}</p>
                    <div className="text-[10px] text-ink-52 mt-2 flex items-center gap-3">
                      <span>Owner: {b.ownerId.slice(0, 8)}…</span>
                      <span>•</span>
                      <span>Created: {b.createdAt.toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {b.status !== "resolved" && b.status !== "closed" && (
                      <button
                        onClick={() => updateStatus(b.id, "in_progress")}
                        className="text-[13px] border border-dark rounded-[3px] text-dark hover:bg-dark-brown transition-colors px-2.5 py-1 font-feature-lig whitespace-nowrap"
                      >
                        Start
                      </button>
                    )}
                    {b.status === "in_progress" && (
                      <button
                        onClick={() => updateStatus(b.id, "resolved")}
                        className="text-[13px] border border-dark rounded-[3px] text-dark hover:bg-dark-brown transition-colors px-2.5 py-1 font-feature-lig whitespace-nowrap"
                      >
                        Resolve
                      </button>
                    )}
                    {isLead && (
                      <button
                        onClick={() => updateStatus(b.id, "closed")}
                        className="text-[13px] border border-light rounded-[3px] text-ink-63 hover:bg-dark/5 transition-colors px-2.5 py-1 font-feature-lig whitespace-nowrap"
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
