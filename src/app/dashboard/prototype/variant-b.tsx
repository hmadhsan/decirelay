"use client";

/**
 * Variant B — Modern and technical.
 * Dark sidebar, refined surfaces, subtle colour accents. Dense but
 * scannable. Cards with soft shadows, status badges with subtle fills,
 * compact navigation.
 *
 * Throwaway prototype — clearly marked, not for production.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { computeHoursSavedPerWeek } from "@/domain/meeting-reset-engine";
import type { MeetingState } from "@/domain/meeting-reset-engine";

interface Props {
  session: { workspaceId: string; role: string; sub: string };
  campaign: { id: string; phase: string; pauseDays: number; pauseEndsAt: Date | null } | null;
  meetings: Array<{
    id: string;
    title: string;
    status: string;
    originalMinutesPerWeek: number;
    restoredMinutesPerWeek: number | null;
    attendeeCount: number;
    expiresAt: Date | null;
    createdAt: Date;
  }>;
  pendingRequests: Array<{
    id: string;
    meetingId: string;
    title?: string | null;
    goal: string;
    requestedMinutes: number;
    status: string;
    createdAt: Date;
  }>;
  activeBlockers: Array<{ id: string; title: string; priority: string; status: string; updatedAt: Date }>;
  resolvedBlockers: Array<{ id: string; title: string; status: string; resolvedAt: Date | null }>;
  actionsRequiringAttention: Array<{
    id: string;
    title: string;
    status: string;
    deadline: Date | null;
    ownerId: string;
  }>;
  recentActivity: Array<{
    id: string;
    actorName?: string | null;
    entityType: string;
    entityId: string;
    action: string;
    createdAt: Date;
  }>;
}

const PHASE_BADGE: Record<string, string> = {
  preview: "bg-blue-500/10 text-blue-600 border border-blue-500/20",
  paused: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
  completed: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
};

const PRIORITY_BADGE: Record<string, string> = {
  low: "bg-slate-50 text-slate-500 border border-slate-200",
  medium: "bg-blue-50 text-blue-600 border border-blue-200",
  high: "bg-amber-50 text-amber-700 border border-amber-200",
  critical: "bg-red-50 text-red-700 border border-red-200",
};

const MEETING_STATUS_BADGE: Record<string, string> = {
  active: "bg-slate-50 text-slate-600 border border-slate-200",
  excluded: "bg-blue-50 text-blue-600 border border-blue-200",
  paused: "bg-amber-50 text-amber-700 border border-amber-200",
  pending_restore: "bg-purple-50 text-purple-700 border border-purple-200",
  restored: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  expired: "bg-red-50 text-red-700 border border-red-200",
  purged: "bg-slate-100 text-slate-500 border border-slate-200",
};

const ACTION_STATUS_BADGE: Record<string, string> = {
  todo: "bg-slate-50 text-slate-600 border border-slate-200",
  in_progress: "bg-blue-50 text-blue-600 border border-blue-200",
  completed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  verified: "bg-violet-50 text-violet-700 border border-violet-200",
};

export default function VariantB({
  session,
  campaign,
  meetings,
  pendingRequests,
  activeBlockers,
  resolvedBlockers,
  actionsRequiringAttention,
  recentActivity,
}: Props) {
  const router = useRouter();
  const isLead = session.role === "lead";
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [error, setError] = useState("");

  const meetingStates: MeetingState[] = meetings.map((m) => ({
    id: m.id,
    status: m.status,
    originalMinutesPerWeek: m.originalMinutesPerWeek,
    restoredMinutesPerWeek: m.restoredMinutesPerWeek,
    expiresAt: m.expiresAt,
  }));
  const hoursSaved = computeHoursSavedPerWeek(meetingStates);

  async function startCampaign() {
    setError("");
    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pauseDays: 14 }),
      });
      if (!res.ok) {
        setError("Failed to start campaign.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error.");
    }
  }

  async function executePause() {
    if (!campaign) return;
    setError("");
    try {
      const res = await fetch(`/api/campaigns/${campaign.id}/pause`, {
        method: "POST",
      });
      if (!res.ok) {
        setError("Failed to execute pause.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error.");
    }
  }

  async function toggleExclude(meetingId: string) {
    if (!campaign) return;
    try {
      const res = await fetch(
        `/api/campaigns/${campaign.id}/meetings/${meetingId}/exclude`,
        { method: "PATCH" }
      );
      if (!res.ok) {
        setError("Failed to update meeting.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error.");
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 bottom-0 w-60 border-r border-slate-200 bg-white z-30 transform transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-blue-600 flex items-center justify-center text-white font-semibold text-xs">
              D
            </div>
            <span className="font-semibold tracking-tight text-sm">DeciRelay</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900 transition-colors md:hidden"
            aria-label="Close sidebar"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <nav className="px-3 py-2 space-y-1">
          <div className="px-2 text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-3">Workspace</div>
          {[["Dashboard", "/dashboard"], ["Blockers", "/blockers"], ["Actions", "/actions"], ["Workspace", "/workspace"]] as const}.map(
            ([label, href]) => (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  typeof window !== "undefined" && window.location.pathname === href
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
                {label}
              </Link>
            )
          )}
          <div className="mt-6 pt-4 border-t border-slate-100 px-2">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-3">Account</div>
            <button
              onClick={logout}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Sign out
            </button>
          </div>
        </nav>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile menu button */}
      <div className="fixed top-4 left-4 z-40 md:hidden">
        <button
          onClick={() => setSidebarOpen(true)}
          className="rounded-lg p-2 bg-white border border-slate-200 text-slate-600 shadow-sm"
          aria-label="Open menu"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      <div className="md:pl-60">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-slate-200 px-6 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              {campaign ? (
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-semibold ${
                  PHASE_BADGE[campaign.phase as keyof typeof PHASE_BADGE] ?? PHASE_BADGE.preview
                }`}>
                  {campaign.phase === "preview" ? "Dry-run preview" : campaign.phase === "paused" ? "Soft-pause active" : "Completed"}
                </span>
              ) : (
                <button
                  onClick={startCampaign}
                  className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
                  disabled={isLead === false}
                >
                  Start calendar scan
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">
                {session.role}
              </span>
              <button
                onClick={logout}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
              >
                Sign out
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-6 py-10 space-y-10">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight mb-1">Meeting reset</h1>
            <p className="text-sm text-slate-500">
              Identify and eliminate meetings that don&apos;t need to exist.
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-red-100 bg-red-50/50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Stats cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              label="Hours saved / week"
              value={hoursSaved.toFixed(1) + "h"}
              accent="blue"
            />
            <StatCard
              label="Active meetings"
              value={meetings.filter((m) => m.status === "active").length}
              accent="slate"
            />
            <StatCard
              label="Pending decisions"
              value={pendingRequests.length}
              accent="purple"
            />
            <StatCard
              label="Actions due"
              value={actionsRequiringAttention.length}
              accent="amber"
            />
          </div>

          {/* Campaign + meetings */}
          {campaign && (
            <section className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold tracking-tight">Soft-pause window</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {campaign.pauseDays}-day pause window. Teams can submit restore requests.
                    {campaign.pauseEndsAt && ` Ends ${new Date(campaign.pauseEndsAt).toLocaleDateString()}.`}
                  </p>
                </div>
                {isLead && campaign.phase === "preview" && (
                  <button
                    onClick={executePause}
                    className="rounded-md border border-amber-500/20 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100/50 transition-colors shadow-sm"
                  >
                    Execute soft-pause
                  </button>
                )}
              </div>
              <div className="divide-y divide-slate-100">
                {meetings.map((m) => {
                  const canExclude = isLead && campaign.phase === "preview" && (m.status === "active" || m.status === "excluded");
                  return (
                    <div key={m.id} className="px-6 py-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium leading-tight">{m.title}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {m.originalMinutesPerWeek}m/wk · {m.attendeeCount} attendees
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                              MEETING_STATUS_BADGE[m.status] ?? MEETING_STATUS_BADGE.active
                            }`}
                          >
                            {m.status.replace("_", " ")}
                          </span>
                          {canExclude && (
                            <button
                              onClick={() => toggleExclude(m.id)}
                              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
                            >
                              {m.status === "excluded" ? "Protected" : "Protect"}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Active blockers */}
          {activeBlockers.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold tracking-tight">Active blockers</h2>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                      <th className="px-6 py-3 font-normal">Blocker</th>
                      <th className="px-6 py-3 font-normal">Priority</th>
                      <th className="px-6 py-3 font-normal">Status</th>
                      <th className="px-6 py-3 font-normal text-right">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeBlockers.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-3">
                          <p className="text-sm font-medium">{b.title}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            Updated {new Date(b.updatedAt).toLocaleDateString()}
                          </p>
                        </td>
                        <td className="px-6 py-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                              PRIORITY_BADGE[b.priority] ?? PRIORITY_BADGE.medium
                            }`}
                          >
                            {b.priority}
                          </span>
                        </td>
                        <td className="px-6 py-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                              MEETING_STATUS_BADGE[b.status as keyof typeof MEETING_STATUS_BADGE] ??
                              MEETING_STATUS_BADGE.active
                            }`}
                          >
                            {b.status.replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-right text-[10px] text-slate-500">
                          {new Date(b.updatedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Actions requiring attention */}
          {actionsRequiringAttention.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold tracking-tight">Actions requiring your attention</h2>
              </div>
              <div className="space-y-2">
                {actionsRequiringAttention.map((a) => {
                  const overdue = a.deadline && new Date(a.deadline) < new Date();
                  return (
                    <div key={a.id} className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{a.title}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            {a.status.replace("_", " ")}
                            {a.deadline && ` · Deadline ${new Date(a.deadline).toLocaleDateString()}`}
                          </p>
                          {overdue && (
                            <p className="text-[10px] text-red-600 font-medium mt-0.5">Overdue</p>
                          )}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                            ACTION_STATUS_BADGE[a.status as keyof typeof ACTION_STATUS_BADGE] ??
                            ACTION_STATUS_BADGE.todo
                          }`}
                        >
                          {a.status.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Recently resolved */}
          {resolvedBlockers.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold tracking-tight">Recently resolved</h2>
              </div>
              <div className="space-y-2">
                {resolvedBlockers.map((b) => (
                  <div key={b.id} className="rounded-lg border border-emerald-100 bg-emerald-50 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{b.title}</p>
                        <p className="text-[10px] text-emerald-700 mt-0.5">
                          {b.status.replace("_", " ")}
                          {b.resolvedAt && ` · Resolved ${new Date(b.resolvedAt).toLocaleDateString()}`}
                        </p>
                      </div>
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border border-emerald-200 bg-emerald-100 text-emerald-700"
                      >
                        {b.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Recent activity */}
          {recentActivity.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold tracking-tight mb-4">Recent activity</h2>
              <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="divide-y divide-slate-100">
                  {recentActivity.map((a) => (
                    <div key={a.id} className="px-6 py-3">
                      <p className="text-sm text-slate-700 leading-tight">
                        <span className="font-medium">{a.actorName ?? "Unknown user"}</span>{" "}
                        <span className="text-slate-500">{a.action}</span>{" "}
                        <span className="text-slate-400">{a.entityType} #{a.entityId.slice(0, 6)}</span>
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {new Date(a.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string; accent: string }) {
  const accentConfig: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600 border border-blue-200",
    slate: "bg-slate-50 text-slate-600 border border-slate-200",
    purple: "bg-purple-50 text-purple-600 border border-purple-200",
    amber: "bg-amber-50 text-amber-700 border border-amber-200",
  };
  return (
    <div className={`rounded-xl border bg-white p-4 shadow-sm ${accentConfig[accent] ?? accentConfig.blue}`}>
      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
        {label}
      </p>
      <p className="text-sm font-semibold">{value}</p>
    </div>
  );
}
