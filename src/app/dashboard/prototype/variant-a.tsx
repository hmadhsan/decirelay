"use client";

/**
 * Variant A — Minimal and elegant.
 * Light, typography-focused, quiet. Thin borders, muted colors, generous
 * whitespace, no unnecessary rounding. Data is the hero; chrome recedes.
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

const PRIORITY_STYLE: Record<string, string> = {
  low: "text-slate-500 border-slate-200",
  medium: "text-blue-600 border-blue-100",
  high: "text-amber-700 border-amber-100",
  critical: "text-red-700 border-red-100",
};

const STATUS_STYLE: Record<string, string> = {
  open: "text-slate-600 border-slate-200",
  in_progress: "text-blue-600 border-blue-100",
  resolved: "text-green-700 border-green-100",
  closed: "text-slate-400 border-slate-200",
  pending: "text-purple-600 border-purple-100",
  approved: "text-green-700 border-green-100",
  rejected: "text-red-700 border-red-100",
  paused: "text-amber-700 border-amber-100",
  active: "text-slate-600 border-slate-200",
};

export default function VariantA({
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

  const meetingStates: MeetingState[] = meetings.map((m) => ({
    id: m.id,
    status: m.status,
    originalMinutesPerWeek: m.originalMinutesPerWeek,
    restoredMinutesPerWeek: m.restoredMinutesPerWeek,
    expiresAt: m.expiresAt,
  }));
  const hoursSaved = computeHoursSavedPerWeek(meetingStates);

  const [error, setError] = useState("");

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
    <div className="min-h-screen bg-white text-slate-900 antialiased">
      {/* Top nav */}
      <nav className="border-b border-slate-200 bg-white/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-slate-100 flex items-center justify-center text-slate-600 font-medium text-xs">
                D
              </div>
              <span className="font-semibold tracking-tight text-sm">DeciRelay</span>
            </div>
            <div className="hidden md:flex items-center gap-6 text-xs text-slate-500">
              <Link
                href="/dashboard"
                className="hover:text-slate-900 transition-colors"
              >
                Dashboard
              </Link>
              <Link href="/blockers" className="hover:text-slate-900 transition-colors">
                Blockers
              </Link>
              <Link href="/actions" className="hover:text-slate-900 transition-colors">
                Actions
              </Link>
              <span>{session.workspaceId.slice(0, 6)}…</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">
                {session.role}
              </span>
              <button
                onClick={logout}
                className="text-xs text-slate-600 hover:text-slate-900 transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-10 space-y-10">
        {/* Hero / headline */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            {campaign ? (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium ${
                campaign.phase === "preview"
                  ? "bg-blue-50 text-blue-600 border border-blue-100"
                  : campaign.phase === "paused"
                  ? "bg-amber-50 text-amber-600 border border-amber-100"
                  : "bg-green-50 text-green-600 border border-green-100"
              }`}>
                {campaign.phase === "preview" ? "Dry-run preview" : campaign.phase === "paused" ? "Soft-pause active" : "Completed"}
              </span>
            ) : (
              <button
                onClick={startCampaign}
                disabled={isLead === false}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors ${
                  isLead === false ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                Start calendar scan
              </button>
            )}
          </div>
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

        {/* Stats — minimal, inline */}
        <div className="flex flex-wrap items-center gap-8 text-sm">
          <div className="flex items-center gap-2">
            <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-medium mb-0.5">
              Hours saved / week
            </span>
            <span className="text-xl font-semibold">{hoursSaved.toFixed(1)}h</span>
          </div>
          <div className="w-px h-5 bg-slate-200 mx-1" />
          <div className="flex items-center gap-2">
            <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-medium mb-0.5">
              Active meetings
            </span>
            <span className="text-xl font-semibold">{meetings.filter((m) => m.status === "active").length}</span>
          </div>
          <div className="w-px h-5 bg-slate-200 mx-1" />
          <div className="flex items-center gap-2">
            <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-medium mb-0.5">
              Pending decisions
            </span>
            <span className="text-xl font-semibold">{pendingRequests.length}</span>
          </div>
        </div>

        {/* Campaign phase bar */}
        {campaign && (
          <section className="rounded-lg border border-slate-200 bg-slate-50 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold tracking-tight">Soft-pause window</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Pause window: {campaign.pauseDays} days. Teams can submit restore requests.
                  {campaign.pauseEndsAt && ` Ends ${new Date(campaign.pauseEndsAt).toLocaleDateString()}.`}
                </p>
              </div>
              {isLead && campaign.phase === "preview" && (
                <button
                  onClick={executePause}
                  className="rounded-md border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-100 transition-colors"
                >
                  Execute soft-pause
                </button>
              )}
            </div>
            <div className="divide-y divide-slate-100">
              {meetings.map((m) => {
                const canExclude = isLead && campaign.phase === "preview" && (m.status === "active" || m.status === "excluded");
                return (
                  <div key={m.id} className="pt-4 pb-2 first:pt-0">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium leading-tight">{m.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {m.originalMinutesPerWeek}m/wk · {m.attendeeCount} attendees
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border ${
                            STATUS_STYLE[m.status] ?? STATUS_STYLE.active
                          }`}
                        >
                          {m.status.replace("_", " ")}
                        </span>
                        {canExclude && (
                          <button
                            onClick={() => toggleExclude(m.id)}
                            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50 transition-colors"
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
            <h2 className="text-sm font-semibold tracking-tight mb-4">Active blockers</h2>
            <div className="space-y-2">
              {activeBlockers.map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-tight">{b.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Updated {new Date(b.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border ${
                      PRIORITY_STYLE[b.priority] ?? PRIORITY_STYLE.medium
                    }`}
                  >
                    {b.priority}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border ${
                      STATUS_STYLE[b.status] ?? STATUS_STYLE.open
                    }`}
                  >
                    {b.status.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Actions requiring attention */}
        {actionsRequiringAttention.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold tracking-tight mb-4">Actions requiring your attention</h2>
            <div className="space-y-2">
              {actionsRequiringAttention.map((a) => {
                const overdue = a.deadline && new Date(a.deadline) < new Date();
                return (
                  <div key={a.id} className="flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium leading-tight">{a.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {a.status.replace("_", " ")}
                        {a.deadline && ` · Deadline ${new Date(a.deadline).toLocaleDateString()}`}
                      </p>
                      {overdue && (
                        <p className="text-xs text-red-600 mt-0.5">⚠ Overdue</p>
                      )}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border ${
                        a.status === "in_progress"
                          ? "border-blue-100 text-blue-600"
                          : "border-slate-200 text-slate-600"
                      }`}
                    >
                      {a.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recently resolved */}
        {resolvedBlockers.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold tracking-tight mb-4">Recently resolved</h2>
            <div className="space-y-2">
              {resolvedBlockers.map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-tight">{b.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Status: {b.status.replace("_", " ")}
                      {b.resolvedAt && ` · Resolved ${new Date(b.resolvedAt).toLocaleDateString()}`}
                    </p>
                  </div>
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border border-green-100 text-green-700"
                  >
                    {b.status.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recent activity */}
        {recentActivity.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold tracking-tight mb-4">Recent activity</h2>
            <div className="space-y-2">
              {recentActivity.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 leading-tight">
                      <span className="font-medium">{a.actorName ?? "Unknown user"}</span>{" "}
                      <span className="text-slate-500">{a.action}</span>{" "}
                      <span className="text-slate-400">{a.entityType} #{a.entityId.slice(0, 6)}</span>
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {new Date(a.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
