"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Clock,
  AlertTriangle,
  Calendar,
  Slack,
  GitBranch,
  Eye,
  Send,
  ShieldAlert,
} from "lucide-react";
import type { AsyncUpdateSummary, DecisionSummary, BlockerSummary, MeetingInsightSummary, IntegrationSummary } from "./page";

interface Stats {
  openUpdates: number;
  pendingDecisions: number;
  unresolvedBlockers: number;
  replaceCandidates: number;
}

interface Props {
  session: { workspaceId: string; role: string; sub: string };
  timeSavedMinutes: number;
  asyncUpdates: AsyncUpdateSummary[];
  pendingDecisions: DecisionSummary[];
  unresolvedBlockers: BlockerSummary[];
  meetingInsights: MeetingInsightSummary[];
  integrations: IntegrationSummary[];
  stats: Stats;
}

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-light-on-dark text-dark",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-amber-100 text-amber-800",
  critical: "bg-red-100 text-red-800",
};

const STATUS_COLORS: Record<string, string> = {
  open: "bg-light text-ink-70",
  collecting: "bg-blue-100 text-blue-700",
  closed: "bg-green-100 text-green-800",
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  more_info: "bg-purple-100 text-purple-800",
  identified: "bg-light text-ink-70",
  approved_for_experiment: "bg-blue-100 text-blue-700",
  replaced: "bg-green-100 text-green-800",
  kept: "bg-green-100 text-green-800",
  disconnected: "bg-light text-ink-52",
  connected: "bg-green-100 text-green-700",
  error: "bg-red-100 text-red-700",
};

const RECOMMENDATION_COLORS: Record<string, string> = {
  replace: "bg-red-50 text-red-700 border-red-100",
  shorten: "bg-amber-50 text-amber-700 border-amber-100",
  keep: "bg-green-50 text-green-700 border-green-100",
};

const PROVIDER_LABELS: Record<string, string> = {
  slack: "Slack",
  linear: "Linear",
  notion: "Notion",
  google_calendar: "Google Calendar",
};

const PROVIDER_ICONS: Record<string, typeof Slack> = {
  slack: Slack,
  linear: GitBranch,
  notion: Eye,
  google_calendar: Calendar,
};

function IntegrationRow({ int }: { int: IntegrationSummary }) {
  const Icon = PROVIDER_ICONS[int.provider] ?? Slack;
  return (
    <div key={int.id} className="px-6 py-4 flex items-center justify-between border-b border-light last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-[3px] bg-light flex items-center justify-center text-ink-52">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <div className="font-medium text-ink">{PROVIDER_LABELS[int.provider]}</div>
          <div className="text-[10px] text-ink-52">
            {int.status === "connected"
              ? "Connected"
              : int.status === "error"
                ? "Connection error"
                : "Not connected"}
          </div>
        </div>
      </div>
      <span
        className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[int.status] ?? STATUS_COLORS.disconnected} font-feature-lig`}
      >
        {int.status}
      </span>
    </div>
  );
}

export default function DashboardClient({
  session,
  timeSavedMinutes,
  asyncUpdates,
  pendingDecisions,
  unresolvedBlockers,
  meetingInsights,
  integrations,
  stats,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openCreateUpdate, setOpenCreateUpdate] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: "",
    description: "",
    type: "standup" as "standup" | "status_checkin" | "custom",
  });

  const isLead = session.role === "lead";

  const hoursSaved = (timeSavedMinutes / 60).toFixed(1);

  async function createAsyncUpdate() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/async-updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });
      const data = await res.json() as { error?: { message: string } };
      if (!res.ok) {
        setError(data.error?.message ?? "Failed to create update.");
        return;
      }
      setOpenCreateUpdate(false);
      setCreateForm({ title: "", description: "", type: "standup" });
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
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
          <span className="text-xs text-ink-52">Dashboard</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[10px] text-ink-52 capitalize font-feature-lig">{session.role}</span>
          <button onClick={logout} className="text-sm text-ink-63 hover:text-ink transition-colors font-feature-lig">
            Sign out
          </button>
        </div>
      </nav>

      <main className="max-w-[1386px] mx-auto px-6 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[32px] leading-[0.9] tracking-[-0.32px] text-ink mb-1 font-feature-lig">
              Dashboard
            </h1>
            <p className="text-[14px] text-ink-63 mt-1">
              Give teams their working time back. Async updates, decisions, and meeting intelligence.
            </p>
          </div>
          {isLead && (
            <button
              onClick={() => setOpenCreateUpdate(true)}
              className="bg-dark text-white px-4 py-2 rounded-[5px] text-sm font-semibold hover:bg-dark-brown transition-colors font-feature-lig whitespace-nowrap"
            >
              <Plus className="mr-2 h-4 w-4" /> Create Async Update
            </button>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-[5px] p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            label="Time Saved / Week"
            value={hoursSaved + "h"}
            description="From replaced meetings"
            icon={Clock}
            color="text-gold-ui bg-gold-light"
          />
          <StatCard
            label="Open Async Updates"
            value={stats.openUpdates}
            description="Awaiting team responses"
            icon={Send}
            color="text-blue-600 bg-blue-50"
          />
          <StatCard
            label="Pending Decisions"
            value={stats.pendingDecisions}
            description="Awaiting your review"
            icon={AlertTriangle}
            color="text-amber-600 bg-amber-50"
          />
          <StatCard
            label="Unresolved Blockers"
            value={stats.unresolvedBlockers}
            description="Needs attention"
            icon={ShieldAlert}
            color="text-red-600 bg-red-50"
          />
        </div>

        <section className="bg-white border border-light rounded-[5px] overflow-hidden">
          <div className="px-6 py-5 border-b border-light flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-ink">Async Updates</h2>
              <p className="text-[14px] text-ink-63">
                Replace status meetings with written updates. AI follows up on missing info.
              </p>
            </div>
            {asyncUpdates.length === 0 && isLead && (
              <button
                onClick={() => setOpenCreateUpdate(true)}
                className="text-[13px] border border-dark rounded-full text-dark hover:bg-dark-brown transition-colors px-3 py-1 font-feature-lig"
              >
                + Create
              </button>
            )}
          </div>

          {asyncUpdates.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="text-4xl mb-4">📝</div>
              <h3 className="text-lg font-semibold text-ink">No async updates yet</h3>
              <p className="text-[14px] text-ink-63 text-sm mt-2 max-w-md mx-auto">
                Create your first async update to replace a recurring status meeting. Team members respond in their own time.
              </p>
              {isLead && (
                <button
                  onClick={() => setOpenCreateUpdate(true)}
                  className="mt-6 bg-dark text-white px-5 py-2.5 rounded-[5px] text-sm font-semibold hover:bg-dark-brown transition-colors font-feature-lig whitespace-nowrap"
                >
                  Create First Update
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-light">
              {asyncUpdates.map((u) => (
                <div key={u.id} className="px-6 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[u.type] ?? STATUS_COLORS.open} font-feature-lig`}
                        >
                          {u.type.replace("_", " ")}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[u.status] ?? STATUS_COLORS.open} font-feature-lig`}
                        >
                          {u.status}
                        </span>
                      </div>
                      <Link
                        href={`/async-updates/${u.id}`}
                        className="font-medium text-ink hover:text-dark hover:underline font-feature-lig"
                      >
                        {u.title}
                      </Link>
                      <p className="text-[14px] text-ink-63 mt-1 line-clamp-2">
                        {u.description ? u.description.slice(0, 120) + "…" : ""}
                      </p>
                      <div className="text-[10px] text-ink-52 mt-2 flex items-center gap-3">
                        <span>{u.responseCount} response(s)</span>
                        <span>•</span>
                        <span>{u.creatorName ? `by ${u.creatorName}` : "by you"}</span>
                        <span>•</span>
                        <span>{new Date(u.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <Link
                      href={`/async-updates/${u.id}`}
                      className="text-[13px] border border-dark rounded-[3px] text-ink-63 hover:bg-dark-brown transition-colors px-3 py-1 whitespace-nowrap font-feature-lig"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {pendingDecisions.length > 0 && (
          <section className="bg-amber-50 border border-amber-100 rounded-[5px] overflow-hidden">
            <div className="px-6 py-5 border-b border-amber-200 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-ink">Pending Decisions</h2>
                <p className="text-[14px] text-amber-600">
                  Decisions awaiting your review. AI recommends &mdash; you decide.
                </p>
              </div>
              <Link
                href="/decisions"
                className="text-[13px] border border-amber-300 rounded-[3px] text-amber-700 hover:bg-amber-100 transition-colors px-3 py-1 font-feature-lig whitespace-nowrap"
              >
                View All
              </Link>
            </div>
            <div className="divide-y divide-amber-200">
              {pendingDecisions.map((d) => (
                <div key={d.id} className="px-6 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-amber-100 text-amber-800 font-feature-lig">
                        Pending
                      </span>
                      <Link
                        href={`/decisions/${d.id}`}
                        className="font-medium text-ink hover:text-dark hover:underline mt-0.5 block font-feature-lig"
                      >
                        {d.title}
                      </Link>
                      <div className="text-[10px] text-ink-52 mt-1">
                        Decision needed from you &bull; {new Date(d.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <Link
                      href={`/decisions/${d.id}`}
                      className="bg-amber-600 text-white text-[13px] px-3 py-1.5 rounded-[3px] hover:bg-amber-700 whitespace-nowrap font-feature-lig"
                    >
                      Review
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {unresolvedBlockers.length > 0 && (
          <section className="bg-white border border-light rounded-[5px] overflow-hidden">
            <div className="px-6 py-5 border-b border-light flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-ink">Unresolved Blockers</h2>
                <p className="text-[14px] text-ink-63">
                  Blockers that need attention. AI helps investigate and route decisions.
                </p>
              </div>
              <Link
                href="/blockers"
                className="text-[13px] border border-dark rounded-[3px] text-ink-63 hover:bg-dark-brown transition-colors px-3 py-1 font-feature-lig whitespace-nowrap"
              >
                View All
              </Link>
            </div>
            <div className="divide-y divide-light">
              {unresolvedBlockers.map((b) => (
                <div key={b.id} className="px-6 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLORS[b.priority] ?? PRIORITY_COLORS.medium} font-feature-lig`}
                        >
                          {b.priority}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[b.status] ?? STATUS_COLORS.open} font-feature-lig`}
                        >
                          {b.status}
                        </span>
                      </div>
                      <Link
                        href={`/blockers/${b.id}`}
                        className="font-medium text-ink hover:text-dark hover:underline font-feature-lig"
                      >
                        {b.title}
                      </Link>
                      <div className="text-[10px] text-ink-52 mt-1">
                        {new Date(b.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="bg-white border border-light rounded-[5px] overflow-hidden">
          <div className="px-6 py-5 border-b border-light flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-ink">Meeting Intelligence</h2>
              <p className="text-[14px] text-ink-63">
                Identify meetings that could become async workflows.
              </p>
            </div>
            <Link
              href="/meeting-insights"
              className="text-[13px] border border-dark rounded-[3px] text-ink-63 hover:bg-dark-brown transition-colors px-3 py-1 font-feature-lig whitespace-nowrap"
            >
              View All
            </Link>
          </div>

          {meetingInsights.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="text-4xl mb-4">📅</div>
              <h3 className="text-lg font-semibold text-ink">No meeting insights yet</h3>
              <p className="text-[14px] text-ink-63 text-sm mt-2 max-w-md mx-auto">
                Add recurring meetings to see which ones could be replaced with async updates.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-light">
              {meetingInsights.map((m) => (
                <div key={m.id} className="px-6 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${RECOMMENDATION_COLORS[m.recommendation] ?? RECOMMENDATION_COLORS.keep} font-feature-lig`}
                        >
                          {m.recommendation}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${m.isAiGenerated ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"} font-feature-lig`}
                        >
                          {m.isAiGenerated ? "AI suggestion" : "Verified"}
                        </span>
                      </div>
                      <div className="font-medium text-ink">{m.title}</div>
                      <div className="text-sm text-ink-52 mt-1">
                        {m.minutesPerWeek}m/wk &bull; {m.attendeeCount} attendees
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <span className="text-[10px] text-ink-52">Async score: {m.asyncScore}/100</span>
                        <span className="w-[1px] h-3 bg-light mx-1" />
                        <span className="text-[10px] text-ink-52">
                          {m.status.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                    {m.status === "identified" && isLead && (
                      <Link
                        href={`/meeting-insights/${m.id}`}
                        className="text-[13px] border border-dark rounded-[3px] text-ink-63 hover:bg-dark-brown transition-colors px-3 py-1 whitespace-nowrap font-feature-lig"
                      >
                        Review
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-light rounded-[5px] overflow-hidden">
          <div className="px-6 py-5 border-b border-light flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-ink">Integrations</h2>
              <p className="text-[14px] text-ink-63">
                Connect the tools your team already uses.
              </p>
            </div>
          </div>
          <div className="divide-y divide-light">
            {integrations.map((int) => <IntegrationRow key={int.id} int={int} />)}
          </div>
        </section>
      </main>

      {openCreateUpdate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-sm" onClick={() => setOpenCreateUpdate(false)}>
          <div className="bg-white rounded-[8px] p-6 md:p-8 w-full max-w-md mx-4 shadow-[0_18px_44px_rgba(0,0,0,0.28)]" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold text-ink mb-4 font-feature-lig">Create Async Update</h3>
            <form onSubmit={(e) => { e.preventDefault(); createAsyncUpdate(); }} className="space-y-4">
              <div>
                <label className="block text-[10px] font-medium text-ink-70 mb-1 font-feature-lig">Title</label>
                <input
                  required
                  value={createForm.title}
                  onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                  className="w-full border border-light rounded-[5px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dark font-feature-lig"
                  placeholder="e.g. Daily standup"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-ink-70 mb-1 font-feature-lig">Description / Prompt</label>
                <textarea
                  required
                  rows={3}
                  value={createForm.description}
                  onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                  className="w-full border border-light rounded-[5px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dark font-feature-lig"
                  placeholder="e.g. What did you ship yesterday? What are you working on today? Any blockers?"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-ink-70 mb-1 font-feature-lig">Type</label>
                <select
                  value={createForm.type}
                  onChange={(e) => setCreateForm({ ...createForm, type: e.target.value as "standup" | "status_checkin" | "custom" })}
                  className="w-full border border-light rounded-[5px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dark font-feature-lig"
                >
                  <option value="standup">Daily Standup</option>
                  <option value="status_checkin">Status Check-in</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-dark text-white px-4 py-2 rounded-[5px] text-sm font-semibold hover:bg-dark-brown disabled:opacity-60 font-feature-lig whitespace-nowrap"
                >
                  {loading ? "Creating…" : "Create Update"}
                </button>
                <button
                  type="button"
                  onClick={() => setOpenCreateUpdate(false)}
                  className="flex-1 text-ink-600 px-4 py-2 rounded-[5px] text-sm hover:bg-dark/5 font-feature-lig whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  description,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  description: string;
  icon: typeof Clock;
  color: string;
}) {
  return (
    <div className="bg-white border border-light rounded-[5px] p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">{label}</div>
          <div className="text-[20px] font-bold text-ink mt-1">{value}</div>
          <div className="text-[10px] text-ink-52 mt-1">{description}</div>
        </div>
        <div className={`w-10 h-10 rounded-[5px] ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
