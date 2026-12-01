"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Decision {
  id: string;
  title: string;
  description: string;
  options: string;
  recommendedOption: string | null;
  context: string | null;
  status: string;
  requestedBy: string;
  decisionMakerId: string;
  reviewReason: string | null;
  reviewedBy: string | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  requesterName?: string | null;
}

interface Props {
  session: { workspaceId: string; role: string; sub: string };
  decision: Decision;
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  more_info: "bg-purple-100 text-purple-800",
};

export default function DecisionDetailClient({ session, decision }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reviewAction, setReviewAction] = useState<"approve" | "reject" | "more_info">("approve");
  const [reviewReason, setReviewReason] = useState("");

  const isDecisionMaker = decision.decisionMakerId === session.sub;
  const isPending = decision.status === "pending";

  async function reviewDecision() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/decision-requests/${decision.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: reviewAction, reason: reviewReason }),
      });
      const data = await res.json() as { error?: { message: string } };
      if (!res.ok) {
        setError(data.error?.message ?? "Review failed.");
        return;
      }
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

  const options = (() => {
    try {
      return JSON.parse(decision.options);
    } catch {
      return [decision.options];
    }
  })();

  return (
    <div className="min-h-screen bg-cream text-ink">
      <nav className="bg-white/80 backdrop-blur-md border-b border-light sticky top-0 z-20 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/decisions" className="text-sm text-ink-63 hover:text-ink font-feature-lig">
            ← Decisions
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[10px] text-ink-52 capitalize font-feature-lig">{session.role}</span>
          <button onClick={logout} className="text-sm text-ink-63 hover:text-ink transition-colors font-feature-lig">
            Sign out
          </button>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[decision.status] ?? STATUS_COLORS.pending} font-feature-lig`}
              >
                {decision.status}
              </span>
            </div>
            <h1 className="text-[32px] leading-[0.9] tracking-[-0.32px] text-ink font-feature-lig">{decision.title}</h1>
            <p className="text-[14px] text-ink-63 mt-1 line-clamp-2">{decision.description}</p>
          </div>
          <Link href="/decisions" className="text-sm text-ink-63 hover:text-ink font-feature-lig">
            Back to all decisions
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-[5px] p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* AI Context */}
        {decision.context && (
          <div className="bg-amber-50 border border-amber-100 rounded-[5px] p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[10px] font-semibold text-amber-800 uppercase tracking-wider font-feature-lig">AI Investigation Context</span>
              <span className="text-[10px] text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full font-feature-lig">AI-generated — not verified facts</span>
            </div>
            <p className="text-amber-900 text-sm leading-relaxed">{decision.context}</p>
          </div>
        )}

        {/* AI Recommendation */}
        {decision.recommendedOption && (
          <div className="bg-blue-50 border border-blue-200 rounded-[5px] p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[10px] font-semibold text-blue-800 uppercase tracking-wider font-feature-lig">AI Recommendation</span>
              <span className="text-[10px] text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full font-feature-lig">Human must decide</span>
            </div>
            <p className="text-blue-900 text-sm leading-relaxed">
              Recommended: <strong className="font-semibold">{decision.recommendedOption}</strong>
            </p>
          </div>
        )}

        {/* Options */}
        <div className="bg-white border border-light rounded-[5px] p-5">
          <h3 className="font-semibold text-ink mb-3 font-feature-lig">Options</h3>
          <div className="space-y-2">
            {options.map((opt: string, i: number) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-[5px] border border-light bg-cream-50">
                <span className="text-[10px] font-medium text-ink-52 shrink-0 font-feature-lig">Option {i + 1}</span>
                <p className="text-sm text-ink-70 leading-relaxed">{opt}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Review Action */}
        {isPending && isDecisionMaker && (
          <div className="bg-white border border-light rounded-[5px] p-5">
            <h3 className="font-semibold text-ink mb-4 font-feature-lig">Your Decision</h3>
            <form onSubmit={(e) => { e.preventDefault(); reviewDecision(); }} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-medium text-ink-70 font-feature-lig">Action</label>
                <div className="flex gap-3">
                  <label className="flex items-center gap-2 cursor-pointer font-feature-lig">
                    <input
                      type="radio"
                      name="action"
                      value="approve"
                      checked={reviewAction === "approve"}
                      onChange={() => setReviewAction("approve")}
                      className="text-dark focus:ring-dark"
                    />
                    Approve
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-feature-lig">
                    <input
                      type="radio"
                      name="action"
                      value="reject"
                      checked={reviewAction === "reject"}
                      onChange={() => setReviewAction("reject")}
                      className="text-red-600 focus:ring-red-500"
                    />
                    Reject
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-feature-lig">
                    <input
                      type="radio"
                      name="action"
                      value="more_info"
                      checked={reviewAction === "more_info"}
                      onChange={() => setReviewAction("more_info")}
                      className="text-purple-600 focus:ring-purple-500"
                    />
                    Request More Info
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-medium text-ink-70 mb-1 font-feature-lig">Reason (optional)</label>
                <textarea
                  rows={3}
                  value={reviewReason}
                  onChange={(e) => setReviewReason(e.target.value)}
                  className="w-full border border-light rounded-[5px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dark font-feature-lig"
                  placeholder="Explain your decision…"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-dark text-white px-4 py-2 rounded-[5px] text-sm font-semibold hover:bg-dark-brown disabled:opacity-60 font-feature-lig whitespace-nowrap"
              >
                {loading ? "Submitting…" : "Submit Decision"}
              </button>
            </form>
          </div>
        )}

        {!isPending && (
          <div className="bg-green-50 border border-green-200 rounded-[5px] p-5">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-700 font-medium text-sm font-feature-lig">Decision recorded</span>
              {decision.reviewedBy && (
                <span className="text-[10px] text-ink-52">Reviewed by {decision.reviewedBy.slice(0, 8)}…</span>
              )}
            </div>
            {decision.reviewReason && (
              <p className="text-sm text-ink-70">{decision.reviewReason}</p>
            )}
            {decision.reviewedAt && (
              <p className="text-[10px] text-ink-52 mt-2">
                {new Date(decision.reviewedAt).toLocaleString()}
              </p>
            )}
          </div>
        )}

        {(!isDecisionMaker || !isPending) && (
          <div className="text-sm text-ink-52 text-center font-feature-lig">
            {isPending ? (
              "Only the assigned decision-maker can review this decision."
            ) : (
              "This decision has already been reviewed."
            )}
          </div>
        )}
      </main>
    </div>
  );
}
