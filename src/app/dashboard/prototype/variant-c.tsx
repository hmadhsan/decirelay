"use client";

/**
 * Variant C — Editorial and premium.
 * Distinctive typography, strong composition, more personality. Asymmetric
 * layouts, larger margins, deliberate contrast. Magazine-inspired data
 * presentation — not an admin template.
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

const PHASE_CONFIG: Record<string, { label: string; color: string }> = {
  preview: { label: "Dry-run preview", color: "blue" },
  paused: { label: "Soft-pause active", color: "amber" },
  completed: { label: "Reset complete", color: "emerald" },
};

const PRIORITY_CONFIG: Record<string, { label: string; color: string }> = {
  low: { label: "Low", color: "slate" },
  medium: { label: "Medium", color: "blue" },
  high: { label: "High", color: "amber" },
  critical: { label: "Critical", color: "red" },
};

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  open: { label: "Open", color: "slate" },
  in_progress: { label: "In progress", color: "blue" },
  resolved: { label: "Resolved", color: "emerald" },
  closed: { label: "Closed", color: "slate" },
  pending: { label: "Pending", color: "purple" },
  approved: { label: "Approved", color: "emerald" },
  rejected: { label: "Rejected", color: "red" },
  paused: { label: "Paused", color: "amber" },
  active: { label: "Active", color: "slate" },
  excluded: { label: "Excluded", color: "blue" },
  pending_restore: { label: "Restore requested", color: "purple" },
  restored: { label: "Restored", color: "emerald" },
  expired: { label: "Expired", color: "red" },
  purged: { label: "Purged", color: "slate" },
};

const COLOR_BG: Record<string, string> = {
  slate: "bg-slate-50 border-slate-200 text-slate-600",
  blue: "bg-blue-50 border-blue-200 text-blue-600",
  amber: "bg-amber-50 border-amber-200 text-amber-700",
  red: "bg-red-50 border-red-200 text-red-700",
  emerald: "bg-emerald-50 border-emerald-200 text-emerald-700",
  purple: "bg-purple-50 border-purple-200 text-purple-700",
};

export default function VariantC({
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
    <div className="min-h-screen bg-white text-slate-900 antialiased">
      {/* Masthead */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-slate-900 flex items-center justify-center text-white font-semibold text-xs">
                D
              </div>
              <span className="font-semibold tracking-tight text-sm">DeciRelay</span>
            </div>
            <nav className="hidden md:flex items-center gap-6 text-[11px] uppercase tracking-wider text-slate-400 font-medium">
              <Link href="/dashboard" className="hover:text-slate-900 transition-colors">
                Dashboard
              </Link>
              <Link href="/blockers" className="hover:text-slate-900 transition-colors">
                Blockers
              </Link>
              <Link href="/actions" className="hover:text-slate-900 transition-colors">
                Actions
              </Link>
            </nav>
            <div className="flex items-center gap-3">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">
                {session.role}
              </span>
              <button
                onClick={logout}
                className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12 space-y-14">
        {/* Hero */}
        <div className="relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-200 bg-white text-[10px] font-semibold text-slate-500 mb-6">
            {campaign ? (
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-500"></span>
              </span>
            ) : null}
            {campaign ? PHASE_CONFIG[campaign.phase as keyof typeof PHASE_CONFIG]?.label : "Start campaign"}
          </div>
          <h1 className="text-3xl font-semibold tracking-tight mb-2 leading-tight">Meeting reset</h1>
          <p className="text-lg text-slate-500 max-w-2xl">
            Identify and eliminate meetings that don&apos;t need to exist.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-100 bg-red-50/50 p-5 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Key metrics — editorial stat row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {[
            { label: "Hours saved / week", value: hoursSaved.toFixed(1) + "h", accent: "blue" },
            { label: "Active meetings", value: meetings.filter((m) => m.status === "active").length, accent: "slate" },
            { label: "Pending decisions", value: pendingRequests.length, accent: "purple" },
            { label: "Actions due", value: actionsRequiringAttention.length, accent: "amber" },
          ].map((s) => (
            <div
              key={s.label}
              className={`rounded-lg border p-5 bg-white shadow-sm ${COLOR_BG[s.accent] ?? COLOR_BG.blue}`}
            >
              <p className="text-[10px] uppercase tracking-wider font-semibold mb-2">
                {s.label}
              </p>
              <p className="text-2xl font-semibold">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Campaign + meetings — featured */}
        {campaign && (
          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold tracking-tight mb-1">Soft-pause window</h2>
                <p className="text-xs text-slate-500">
                  {campaign.pauseDays}-day pause window · Teams can submit restore requests
                  {campaign.pauseEndsAt && ` · Ends ${new Date(campaign.pauseEndsAt).toLocaleDateString()}`}
                </p>
              </div>
              {isLead && campaign.phase === "preview" && (
                <button
                  onClick={executePause}
                  className="rounded-md border border-amber-600 bg-amber-600 px-3 py-2 text-[10px] font-semibold text-white hover:bg-amber-700 transition-colors shadow-sm"
                >
                  Execute soft-pause
                </button>
              )}
            </div>
            <div className="divide-y divide-slate-100">
              {meetings.map((m) => {
                const canExclude = isLead && campaign.phase === "preview" && (m.status === "active" || m.status === "excluded");
                const cfg = STATUS_CONFIG[m.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.active;
                return (
                  <div key={m.id} className="px-6 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium leading-tight">{m.title}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          {m.originalMinutesPerWeek}m/wk · {m.attendeeCount} attendees
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${COLOR_BG[cfg.color] ?? COLOR_BG.slate}`}
                        >
                          {cfg.label}
                        </span>
                        {canExclude && (
                          <button
                            onClick={() => toggleExclude(m.id)}
                            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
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

        {/* Two-column: active blockers | actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Active blockers */}
          {activeBlockers.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-5">
                <span className="w-0.5 h-5 bg-blue-600 rounded-full shrink-0"></span>
                <h2 className="text-sm font-semibold tracking-tight">Active blockers</h2>
              </div>
              <div className="space-y-3">
                {activeBlockers.map((b) => {
                  const pc = PRIORITY_CONFIG[b.priority as keyof typeof PRIORITY_CONFIG] ?? PRIORITY_CONFIG.medium;
                  const sc = STATUS_CONFIG[b.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.open;
                  return (
                    <div
                      key={b.id}
                      className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium leading-tight">{b.title}</p>
                          <p className="text-[10px] text-slate-500 mt-1">
                            {new Date(b.updatedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-end gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${COLOR_BG[pc.color] ?? COLOR_BG.blue}`}
                          >
                            {pc.label}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${COLOR_BG[sc.color] ?? COLOR_BG.slate}`}
                          >
                            {sc.label}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Actions requiring attention */}
          {actionsRequiringAttention.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-5">
                <span className="w-0.5 h-5 bg-amber-600 rounded-full shrink-0"></span>
                <h2 className="text-sm font-semibold tracking-tight">Actions requiring your attention</h2>
              </div>
              <div className="space-y-3">
                {actionsRequiringAttention.map((a) => {
                  const overdue = a.deadline && new Date(a.deadline) < new Date();
                  const sc = STATUS_CONFIG[a.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.open;
                  return (
                    <div
                      key={a.id}
                      className={`rounded-lg border p-4 bg-white shadow-sm ${overdue ? "border-red-200 bg-red-50/30" : "border-slate-200"}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium leading-tight">{a.title}</p>
                          <p className="text-[10px] text-slate-500 mt-1">
                            {a.status.replace("_", " ")}
                            {a.deadline && ` · Deadline ${new Date(a.deadline).toLocaleDateString()}`}
                          </p>
                          {overdue && (
                            <p className="text-[10px] font-semibold text-red-700 mt-1">Overdue</p>
                          )}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${COLOR_BG[sc.color] ?? COLOR_BG.slate}`}
                        >
                          {sc.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Recently resolved + Recent activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {resolvedBlockers.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-5">
                <span className="w-0.5 h-5 bg-emerald-600 rounded-full shrink-0"></span>
                <h2 className="text-sm font-semibold tracking-tight">Recently resolved</h2>
              </div>
              <div className="space-y-3">
                {resolvedBlockers.map((b) => {
                  const sc = STATUS_CONFIG[b.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.open;
                  return (
                    <div
                      key={b.id}
                      className="rounded-lg border border-emerald-100 bg-emerald-50 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium">{b.title}</p>
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border border-emerald-200 bg-emerald-100 text-emerald-700"
                        >
                          {sc.label}
                        </span>
                      </div>
                      <p className="text-[10px] text-emerald-700 mt-1">
                        Resolved {new Date(b.resolvedAt ?? b.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
          {recentActivity.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-5">
                <span className="w-0.5 h-5 bg-slate-600 rounded-full shrink-0"></span>
                <h2 className="text-sm font-semibold tracking-tight">Recent activity</h2>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                <div className="space-y-3">
                  {recentActivity.map((a) => (
                    <div key={a.id} className="pt-2 first:pt-0">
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
        </div>
      </main>
    </div>
  );
}
