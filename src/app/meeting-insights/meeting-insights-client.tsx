"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface MeetingInsight {
  id: string;
  title: string;
  minutesPerWeek: number;
  attendeeCount: number;
  asyncScore: number;
  recommendation: string;
  rationale: string | null;
  isAiGenerated: number;
  status: string;
  timeSavedMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}

interface Props {
  session: { workspaceId: string; role: string; sub: string };
  meetingInsights: MeetingInsight[];
}

const RECOMMENDATION_COLORS: Record<string, string> = {
  replace: "bg-red-50 text-red-700 border-red-100",
  shorten: "bg-amber-50 text-amber-700 border-amber-100",
  keep: "bg-green-50 text-green-700 border-green-100",
};

const STATUS_COLORS: Record<string, string> = {
  identified: "bg-light text-ink-70",
  approved_for_experiment: "bg-blue-100 text-blue-700",
  replaced: "bg-green-100 text-green-800",
  kept: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

export default function MeetingInsightsClient({ session, meetingInsights }: Props) {
  const router = useRouter();
  const [error] = useState("");
  const isLead = session.role === "lead";

  const totalTimeSaved = meetingInsights.reduce(
    (sum, m) => sum + (m.timeSavedMinutes ?? 0),
    0
  );

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <nav className="bg-white/80 backdrop-blur-md border-b border-light sticky top-0 z-20 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/dashboard" className="text-sm text-ink-63 hover:text-ink font-feature-lig">
            ← Dashboard
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[10px] text-ink-52 capitalize font-feature-lig">{session.role}</span>
          <button onClick={logout} className="text-sm text-ink-63 hover:text-ink transition-colors font-feature-lig">
            Sign out
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[32px] leading-[0.9] tracking-[-0.32px] text-ink font-feature-lig">Meeting Intelligence</h1>
            <p className="text-[14px] text-ink-63 mt-1">
              Identify meetings that could become async workflows. Scores are AI-generated — humans decide.
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-[5px] p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="bg-dark text-light-on-dark rounded-[8px] p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] text-gold-light uppercase tracking-wider mb-1 font-feature-lig">Time saved per week</div>
              <div className="text-[32px] font-bold text-white">{((totalTimeSaved || 0) / 60).toFixed(1)}h</div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gold-light">{meetingInsights.length} meetings tracked</div>
              <div className="text-[10px] text-gold-light mt-1">
                {meetingInsights.filter((m) => m.recommendation === "replace" && m.status === "identified").length} replace candidates
              </div>
            </div>
          </div>
        </div>

        {meetingInsights.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-4">📅</div>
            <h3 className="text-lg font-semibold text-ink">No meeting insights yet</h3>
            <p className="text-[14px] text-ink-63 text-sm mt-2 max-w-md mx-auto">
              Add recurring meetings to see which ones could be replaced with async workflows.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-light rounded-[5px] overflow-hidden">
            <div className="divide-y divide-light">
              {meetingInsights.map((m) => (
                <div key={m.id} className="px-6 py-5">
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
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[m.status] ?? STATUS_COLORS.identified} font-feature-lig`}
                        >
                          {m.status.replace("_", " ")}
                        </span>
                      </div>
                      <div className="font-medium text-ink">{m.title}</div>
                      <div className="text-sm text-ink-52 mt-1">
                        {m.minutesPerWeek}m/wk &bull; {m.attendeeCount} attendees
                      </div>
                      <div className="mt-3 flex items-center gap-3">
                        <span className="text-[10px] text-ink-52">Async score: {m.asyncScore}/100</span>
                        <span className="w-[1px] h-3 bg-light mx-1" />
                        <span className="text-[10px] text-ink-52">
                          {m.timeSavedMinutes > 0 ? `${m.timeSavedMinutes}m saved/wk` : ""}
                        </span>
                      </div>
                      {m.rationale && (
                        <p className="text-sm text-ink-63 mt-2 line-clamp-2">{m.rationale}</p>
                      )}
                    </div>
                    {m.status === "identified" && isLead && (
                      <div className="flex gap-2 flex-shrink-0">
                        <Link
                          href={`/meeting-insights/${m.id}`}
                          className="text-[13px] border border-dark rounded-[3px] text-ink-63 hover:bg-dark-brown transition-colors px-3 py-1 whitespace-nowrap font-feature-lig"
                        >
                          Review
                        </Link>
                        <button
                          onClick={() => {
                            const confirmed = window.confirm(
                              "Approve this meeting for async replacement experiment?"
                            );
                            if (confirmed) {
                              fetch(`/api/meeting-insights/${m.id}/lead-decision`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ action: "approve" }),
                              }).then(() => router.refresh());
                            }
                          }}
                          className="text-[13px] bg-dark text-white rounded-[3px] px-3 py-1.5 hover:bg-dark-brown whitespace-nowrap font-feature-lig"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => {
                            const confirmed = window.confirm(
                              "Reject this meeting insight?"
                            );
                            if (confirmed) {
                              fetch(`/api/meeting-insights/${m.id}/lead-decision`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ action: "reject" }),
                              }).then(() => router.refresh());
                            }
                          }}
                          className="text-[13px] border border-red-300 rounded-[3px] text-red-700 hover:bg-red-50 whitespace-nowrap font-feature-lig"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
