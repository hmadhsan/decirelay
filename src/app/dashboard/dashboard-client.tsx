"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Campaign, Meeting, RestoreRequest } from "@/db/schema";
import { formatHours } from "@/lib/utils";
import { computeHoursSavedPerWeek } from "@/domain/meeting-reset-engine";
import type { MeetingState } from "@/domain/meeting-reset-engine";

interface Props {
  session: { workspaceId: string; role: string; sub: string };
  campaign: Campaign | null;
  meetings: Meeting[];
  pendingRequests: RestoreRequest[];
  activeBlockers: Array<{ id: string; title: string; priority: string; status: string; updatedAt: Date }>;
  resolvedBlockers: Array<{ id: string; title: string; status: string; resolvedAt: Date | null }>;
  actionsRequiringAttention: Array<{ id: string; title: string; status: string; deadline: Date | null; ownerId: string }>;
  recentActivity: Array<{ id: string; actorName?: string | null; entityType: string; entityId: string; action: string; createdAt: Date }>;
}

const STATUS_COLORS: Record<string, string> = {
  active: "bg-slate-100 text-slate-700",
  excluded: "bg-blue-100 text-blue-700",
  paused: "bg-amber-100 text-amber-800",
  pending_restore: "bg-purple-100 text-purple-800",
  restored: "bg-green-100 text-green-800",
  expired: "bg-red-100 text-red-800",
  purged: "bg-slate-200 text-slate-500",
};

export default function DashboardClient({ session, campaign, meetings, pendingRequests, activeBlockers, resolvedBlockers, actionsRequiringAttention, recentActivity }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isLead = session.role === "lead";

  const meetingStates: MeetingState[] = meetings.map((m) => ({
    id: m.id,
    status: m.status,
    originalMinutesPerWeek: m.originalMinutesPerWeek,
    restoredMinutesPerWeek: m.restoredMinutesPerWeek,
    expiresAt: m.expiresAt ? new Date(m.expiresAt) : null,
  }));

  const hoursSaved = computeHoursSavedPerWeek(meetingStates);

  async function startCampaign() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pauseDays: 14 }),
      });
      const data = await res.json() as { error?: { message: string } };
      if (!res.ok) { setError(data.error?.message ?? "Failed to start campaign."); return; }
      router.refresh();
    } catch { setError("Network error."); } finally { setLoading(false); }
  }

  async function executePause() {
    if (!campaign) return;
    setError(""); setLoading(true);
    try {
      const res = await fetch(`/api/campaigns/${campaign.id}/pause`, { method: "POST" });
      const data = await res.json() as { error?: { message: string } };
      if (!res.ok) { setError(data.error?.message ?? "Failed to execute pause."); return; }
      router.refresh();
    } catch { setError("Network error."); } finally { setLoading(false); }
  }

  async function toggleExclude(meetingId: string) {
    if (!campaign) return;
    try {
      const res = await fetch(`/api/campaigns/${campaign.id}/meetings/${meetingId}/exclude`, { method: "PATCH" });
      if (!res.ok) { const d = await res.json() as { error?: { message: string } }; setError(d.error?.message ?? "Error"); return; }
      router.refresh();
    } catch { setError("Network error."); }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  const stats = [
    { label: "Total Meetings", value: meetings.length },
    { label: "Paused", value: meetings.filter((m) => m.status === "paused").length },
    { label: "Pending Approval", value: pendingRequests.length },
    { label: "Hours Saved/Wk", value: formatHours(hoursSaved) },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Nav */}
      <nav className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">D</div>
          <span className="font-semibold text-slate-900">DeciRelay</span>
          <span className="text-slate-300 mx-1">|</span>
          <span className="text-sm text-slate-500">Meeting Reset</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-500 capitalize">{session.role}</span>
          <button onClick={logout} className="text-sm text-slate-500 hover:text-slate-900">Sign out</button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Meeting Reset Dashboard</h1>
            <p className="text-slate-500 text-sm mt-0.5">Identify and eliminate meetings that don&apos;t need to exist.</p>
          </div>
          {isLead && !campaign && (
            <button
              onClick={startCampaign}
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              {loading ? "Starting…" : "Start Calendar Scan"}
            </button>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">{error}</div>
        )}

        {/* Stats */}
        {campaign && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="text-xs text-slate-500 uppercase tracking-wide">{s.label}</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">{s.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Campaign Phase Banner */}
        {campaign && (
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    campaign.phase === "preview" ? "bg-blue-100 text-blue-700" :
                    campaign.phase === "paused" ? "bg-amber-100 text-amber-800" :
                    "bg-green-100 text-green-800"
                  }`}>
                    {campaign.phase === "preview" ? "Dry-Run Preview" :
                     campaign.phase === "paused" ? "Soft-Pause Active" : "Completed"}
                  </span>
                </div>
                <p className="text-sm text-slate-600">
                  {campaign.phase === "preview" && "Review meetings below and exclude any that should not be reset. Then execute the soft-pause."}
                  {campaign.phase === "paused" && `Pause window: ${campaign.pauseDays} days. Teams can submit restore requests.${campaign.pauseEndsAt ? ` Ends ${new Date(campaign.pauseEndsAt).toLocaleDateString()}.` : ""}`}
                  {campaign.phase === "completed" && "Reset complete. Review surviving meetings."}
                </p>
              </div>
              {isLead && campaign.phase === "preview" && (
                <button
                  onClick={executePause}
                  disabled={loading}
                  className="bg-amber-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-amber-600 disabled:opacity-60 transition-colors whitespace-nowrap"
                >
                  {loading ? "Pausing…" : "Execute Soft-Pause"}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Demo Data Notice */}
        {campaign && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-700">
            <strong>Demo mode:</strong> Showing sample calendar data. Connect Google Calendar credentials to scan your real workspace meetings. See <code>docs/INTEGRATIONS.md</code>.
          </div>
        )}

        {/* Actions Requiring Attention */}
        {actionsRequiringAttention.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-amber-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Actions Requiring Your Attention</h2>
              <a
                href="/actions"
                className="text-xs border border-amber-300 rounded px-2.5 py-1 text-amber-700 hover:bg-amber-100"
              >
                View All
              </a>
            </div>
            <div className="divide-y divide-amber-100">
              {actionsRequiringAttention.map((a) => {
                const overdue = a.deadline && new Date(a.deadline) < new Date();
                return (
                  <div key={a.id} className="px-5 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-slate-900 text-sm">{a.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Status: {a.status.replace("_", " ")}
                          {a.deadline && ` • Deadline: ${new Date(a.deadline).toLocaleDateString()}`}
                        </div>
                        {overdue && (
                          <div className="text-xs text-red-600 mt-1">⚠ Overdue</div>
                        )}
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        a.status === "in_progress" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-700"
                      }`}>
                        {a.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Blockers */}
        {activeBlockers.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Active Blockers</h2>
              <Link
                href="/blockers"
                className="text-xs border border-slate-300 rounded px-2.5 py-1 text-slate-600 hover:bg-slate-50"
              >
                View All
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {activeBlockers.map((b) => (
                <div key={b.id} className="px-5 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-slate-900 text-sm">{b.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Priority: {b.priority} • Status: {b.status.replace("_", " ")}
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      b.priority === "critical" ? "bg-red-100 text-red-700" :
                      b.priority === "high" ? "bg-amber-100 text-amber-700" :
                      b.priority === "medium" ? "bg-blue-100 text-blue-700" :
                      "bg-slate-100 text-slate-700"
                    }`}>
                      {b.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recently Resolved Blockers */}
        {resolvedBlockers.length > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-green-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Recently Resolved</h2>
              <Link
                href="/blockers"
                className="text-xs border border-green-300 rounded px-2.5 py-1 text-green-700 hover:bg-green-100"
              >
                View All
              </Link>
            </div>
            <div className="divide-y divide-green-100">
              {resolvedBlockers.map((b) => (
                <div key={b.id} className="px-5 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-slate-900 text-sm">{b.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Status: {b.status.replace("_", " ")}
                        {b.resolvedAt && ` • Resolved ${new Date(b.resolvedAt).toLocaleDateString()}`}
                      </div>
                    </div>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                      {b.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Activity */}
        {recentActivity.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Recent Activity</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {recentActivity.map((a) => (
                <div key={a.id} className="px-5 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-slate-700">
                        <span className="font-medium">{a.actorName ?? "Unknown user"}</span>{" "}
                        <span className="text-slate-500">{a.action}</span>{" "}
                        <span className="text-slate-400">{a.entityType} #{a.entityId.slice(0, 8)}</span>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {new Date(a.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Meetings Table */}
        {campaign && meetings.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900">Recurring Meetings</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {meetings.map((m) => (
                <MeetingRow
                  key={m.id}
                  meeting={m}
                  campaignPhase={campaign.phase}
                  isLead={isLead}
                  onExclude={toggleExclude}
                  onRefresh={() => router.refresh()}
                  onError={setError}
                />
              ))}
            </div>
          </div>
        )}

        {/* Pending Approvals */}
        {pendingRequests.length > 0 && isLead && (
          <PendingApprovalsSection
            requests={pendingRequests}
            meetings={meetings}
            onRefresh={() => router.refresh()}
            onError={setError}
          />
        )}

        {/* Empty State */}
        {!campaign && (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📅</div>
            <h2 className="text-xl font-semibold text-slate-900">No active reset campaign</h2>
            <p className="text-slate-500 text-sm mt-2 max-w-sm mx-auto">
              Start a calendar scan to identify recurring meetings that could be replaced with async workflows.
            </p>
            {isLead && (
              <button
                onClick={startCampaign}
                disabled={loading}
                className="mt-6 bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
              >
                {loading ? "Scanning…" : "Start Calendar Scan"}
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function MeetingRow({
  meeting, campaignPhase, isLead, onExclude, onRefresh, onError
}: {
  meeting: Meeting;
  campaignPhase: string;
  isLead: boolean;
  onExclude: (id: string) => void;
  onRefresh: () => void;
  onError: (err: string) => void;
}) {
  const [showRestoreForm, setShowRestoreForm] = useState(false);
  const [showInvestigation, setShowInvestigation] = useState(false);
  const [investigation, setInvestigation] = useState<null | Record<string, unknown>>(null);
  const [investigationLoading, setInvestigationLoading] = useState(false);
  const [restoreForm, setRestoreForm] = useState({ goal: "", whyNotAsync: "", requestedMinutes: 20 });
  const [restoreLoading, setRestoreLoading] = useState(false);

  async function investigate() {
    setInvestigationLoading(true);
    setShowInvestigation(true);
    try {
      const res = await fetch(`/api/meetings/${meeting.id}/investigate`, { method: "POST" });
      const data = await res.json() as { investigation: Record<string, unknown> };
      setInvestigation(data.investigation);
    } catch { onError("Failed to run investigation."); } finally { setInvestigationLoading(false); }
  }

  async function submitRestore() {
    setRestoreLoading(true);
    try {
      const res = await fetch("/api/restore-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meetingId: meeting.id, ...restoreForm }),
      });
      const data = await res.json() as { error?: { message: string } };
      if (!res.ok) { onError(data.error?.message ?? "Failed to submit request."); return; }
      setShowRestoreForm(false);
      onRefresh();
    } catch { onError("Network error."); } finally { setRestoreLoading(false); }
  }

  const canExclude = isLead && campaignPhase === "preview" && (meeting.status === "active" || meeting.status === "excluded");
  const canRestore = meeting.status === "paused";

  return (
    <div className="px-5 py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-slate-900 truncate">{meeting.title}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[meeting.status] ?? STATUS_COLORS.active}`}>
              {meeting.status.replace("_", " ")}
            </span>
          </div>
          <div className="text-sm text-slate-500 mt-0.5">
            {meeting.originalMinutesPerWeek}m/wk · {meeting.attendeeCount} attendees
            {meeting.restoredMinutesPerWeek && ` → Restored at ${meeting.restoredMinutesPerWeek}m/wk`}
            {meeting.expiresAt && ` · Expires ${new Date(meeting.expiresAt).toLocaleDateString()}`}
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={investigate}
            className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-600 hover:border-blue-400 hover:text-blue-700 transition-colors"
          >
            AI Investigate
          </button>
          {canExclude && (
            <button
              onClick={() => onExclude(meeting.id)}
              className={`text-xs border rounded-lg px-2.5 py-1.5 transition-colors ${
                meeting.status === "excluded"
                  ? "border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100"
                  : "border-slate-300 text-slate-600 hover:border-slate-400"
              }`}
            >
              {meeting.status === "excluded" ? "✓ Protected" : "Protect"}
            </button>
          )}
          {canRestore && (
            <button
              onClick={() => setShowRestoreForm(!showRestoreForm)}
              className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-600 hover:border-purple-400 hover:text-purple-700 transition-colors"
            >
              Request Restore
            </button>
          )}
        </div>
      </div>

      {/* AI Investigation Panel */}
      {showInvestigation && (
        <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-amber-900">🤖 AI Investigation</span>
            <span className="text-xs text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">AI-generated — not verified facts</span>
            <button onClick={() => setShowInvestigation(false)} className="text-amber-600 hover:text-amber-800 ml-2">✕</button>
          </div>
          {investigationLoading ? (
            <div className="text-amber-700">Analyzing meeting…</div>
          ) : investigation ? (
            <div className="space-y-3">
              <p className="text-amber-900">{String(investigation.summary ?? "")}</p>
              {(Array.isArray(investigation.followUpQuestions) && investigation.followUpQuestions.length > 0) && (
                <div>
                  <div className="font-medium text-amber-800 mb-1">Questions to ask:</div>
                  <ul className="list-disc list-inside space-y-0.5 text-amber-800">
                    {(investigation.followUpQuestions as string[]).map((q: string, i: number) => <li key={i}>{q}</li>)}
                  </ul>
                </div>
              )}
              {Boolean(investigation.asyncAlternative) && (
                <div>
                  <div className="font-medium text-amber-800 mb-1">Async alternative:</div>
                  <p className="text-amber-800">{String(investigation.asyncAlternative ?? "")}</p>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* Restore Request Form */}
      {showRestoreForm && (
        <div className="mt-3 bg-purple-50 border border-purple-200 rounded-lg p-4 text-sm space-y-3">
          <div className="font-semibold text-purple-900">Request to Restore: {meeting.title}</div>
          <div>
            <label className="block text-xs font-medium text-purple-800 mb-1">What is the goal of this meeting?</label>
            <textarea
              rows={2}
              value={restoreForm.goal}
              onChange={(e) => setRestoreForm({ ...restoreForm, goal: e.target.value })}
              className="w-full border border-purple-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder="e.g. Align on sprint priorities and unblock engineers"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-purple-800 mb-1">Why can&apos;t this be async?</label>
            <textarea
              rows={2}
              value={restoreForm.whyNotAsync}
              onChange={(e) => setRestoreForm({ ...restoreForm, whyNotAsync: e.target.value })}
              className="w-full border border-purple-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder="e.g. Requires real-time debate to reach a decision"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-purple-800 mb-1">Requested duration (minutes/week)</label>
            <input
              type="number"
              min={5} max={120}
              value={restoreForm.requestedMinutes}
              onChange={(e) => setRestoreForm({ ...restoreForm, requestedMinutes: Number(e.target.value) })}
              className="border border-purple-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 w-24"
            />
            <span className="text-purple-700 ml-2 text-xs">Original: {meeting.originalMinutesPerWeek}m</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={submitRestore}
              disabled={restoreLoading || !restoreForm.goal || !restoreForm.whyNotAsync}
              className="bg-purple-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-purple-700 disabled:opacity-60"
            >
              {restoreLoading ? "Submitting…" : "Submit Request"}
            </button>
            <button onClick={() => setShowRestoreForm(false)} className="text-purple-600 px-3 py-1.5 text-xs hover:underline">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

function PendingApprovalsSection({
  requests, meetings, onRefresh, onError
}: {
  requests: RestoreRequest[];
  meetings: Meeting[];
  onRefresh: () => void;
  onError: (err: string) => void;
}) {
  const meetingMap = Object.fromEntries(meetings.map((m) => [m.id, m]));

  async function review(id: string, action: "approve" | "reject", reason: string, approvedMinutes?: number) {
    try {
      const res = await fetch(`/api/restore-requests/${id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, reason, approvedMinutes }),
      });
      const data = await res.json() as { error?: { message: string } };
      if (!res.ok) { onError(data.error?.message ?? "Review failed."); return; }
      onRefresh();
    } catch { onError("Network error."); }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100">
        <h2 className="font-semibold text-slate-900">Pending Restore Approvals ({requests.length})</h2>
      </div>
      <div className="divide-y divide-slate-100">
        {requests.map((r) => {
          const m = meetingMap[r.meetingId];
          return (
            <ApprovalRow key={r.id} request={r} meeting={m} onReview={review} />
          );
        })}
      </div>
    </div>
  );
}

function ApprovalRow({
  request, meeting, onReview
}: {
  request: RestoreRequest;
  meeting: Meeting | undefined;
  onReview: (id: string, action: "approve" | "reject", reason: string, minutes?: number) => void;
}) {
  const [reason, setReason] = useState("");
  const [minutes, setMinutes] = useState(request.requestedMinutes);

  return (
    <div className="px-5 py-4 space-y-3">
      <div>
        <div className="font-medium text-slate-900">{meeting?.title ?? "Unknown meeting"}</div>
        <div className="text-sm text-slate-500">Requested: {request.requestedMinutes}m/wk</div>
      </div>
      <div className="bg-slate-50 rounded-lg p-3 text-sm space-y-1">
        <div><span className="font-medium text-slate-700">Goal:</span> {request.goal}</div>
        <div><span className="font-medium text-slate-700">Why not async:</span> {request.whyNotAsync}</div>
      </div>
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-xs text-slate-500">Approve at:</span>
        <input
          type="number" min={5} max={120}
          value={minutes}
          onChange={(e) => setMinutes(Number(e.target.value))}
          className="border border-slate-300 rounded px-2 py-1 text-xs w-16"
        />
        <span className="text-xs text-slate-500">min/wk</span>
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Optional reason…"
          className="border border-slate-300 rounded px-2 py-1 text-xs flex-1 min-w-32"
        />
        <button
          onClick={() => onReview(request.id, "approve", reason, minutes)}
          className="bg-green-600 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-green-700"
        >
          Approve
        </button>
        <button
          onClick={() => onReview(request.id, "reject", reason)}
          className="bg-red-100 text-red-700 px-3 py-1 rounded-lg text-xs font-semibold hover:bg-red-200"
        >
          Reject
        </button>
      </div>
    </div>
  );
}
