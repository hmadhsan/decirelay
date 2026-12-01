"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Send } from "lucide-react";

interface Submission {
  id: string;
  content: string;
  userId: string;
  aiProcessed: number;
  submittedAt: Date;
  userName?: string | null;
  userEmail?: string | null;
}

interface AsyncUpdate {
  id: string;
  title: string;
  description: string;
  type: string;
  status: string;
  responseCount: number;
  aiSummary: string | null;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  creatorName?: string | null;
}

interface Props {
  session: { workspaceId: string; role: string; sub: string };
  update: AsyncUpdate;
  submissions: Submission[];
}

const STATUS_COLORS: Record<string, string> = {
  open: "bg-light text-ink-70",
  collecting: "bg-blue-100 text-blue-700",
  closed: "bg-green-100 text-green-800",
};

export default function AsyncUpdateClient({
  session,
  update,
  submissions,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [replyContent, setReplyContent] = useState("");

  const hasSubmitted = submissions.some((s) => s.userId === session.sub);

  async function submitReply() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/async-updates/${update.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: replyContent }),
      });
      const data = await res.json() as { error?: { message: string } };
      if (!res.ok) {
        setError(data.error?.message ?? "Failed to submit response.");
        return;
      }
      setReplyContent("");
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  async function closeUpdate() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/async-updates/${update.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "closed" }),
      });
      if (!res.ok) {
        const d = await res.json() as { error?: { message: string } };
        setError(d.error?.message ?? "Failed to close update.");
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

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[update.type] ?? STATUS_COLORS.open} font-feature-lig`}
              >
                {update.type}
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[update.status] ?? STATUS_COLORS.open} font-feature-lig`}
              >
                {update.status}
              </span>
            </div>
            <h1 className="text-[32px] leading-[0.9] tracking-[-0.32px] text-ink font-feature-lig">{update.title}</h1>
            <p className="text-[14px] text-ink-63 mt-1 line-clamp-2">{update.description}</p>
          </div>
          <Link href="/dashboard" className="text-sm text-ink-63 hover:text-ink font-feature-lig">
            Back to dashboard
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white border border-light rounded-[5px] p-4">
            <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">Responses</div>
            <div className="text-[20px] font-bold text-ink mt-1">{update.responseCount}</div>
          </div>
          <div className="bg-white border border-light rounded-[5px] p-4">
            <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">Created by</div>
            <div className="text-sm font-medium text-ink mt-1">{update.creatorName ?? "You"}</div>
          </div>
          <div className="bg-white border border-light rounded-[5px] p-4">
            <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">Created</div>
            <div className="text-sm text-ink-63 mt-1">{new Date(update.createdAt).toLocaleDateString()}</div>
          </div>
          {update.expiresAt && (
            <div className="bg-white border border-light rounded-[5px] p-4">
              <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">Expires</div>
              <div className="text-sm text-ink-63 mt-1">{new Date(update.expiresAt).toLocaleDateString()}</div>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-[5px] p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* AI Summary */}
        {update.aiSummary && (
          <div className="bg-amber-50 border border-amber-100 rounded-[5px] p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[10px] font-semibold text-amber-800 uppercase tracking-wider font-feature-lig">AI Summary</span>
              <span className="text-[10px] text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">AI-generated</span>
            </div>
            <p className="text-amber-900 text-sm leading-relaxed">{update.aiSummary}</p>
          </div>
        )}

        {/* Submit Response */}
        {!hasSubmitted && update.status !== "closed" && (
          <div className="bg-white border border-light rounded-[5px] p-6">
            <h3 className="font-semibold text-ink mb-4 font-feature-lig">Your Response</h3>
            <form onSubmit={(e) => { e.preventDefault(); submitReply(); }} className="space-y-3">
              <div>
                <label className="block text-[10px] font-medium text-ink-70 mb-1 font-feature-lig">Update</label>
                <textarea
                  required
                  rows={4}
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  className="w-full border border-light rounded-[5px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dark font-feature-lig"
                  placeholder="Share your update here…"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading || !replyContent.trim()}
                  className="flex-1 bg-dark text-white px-4 py-2 rounded-[5px] text-sm font-semibold hover:bg-dark-brown disabled:opacity-60 font-feature-lig whitespace-nowrap"
                >
                  {loading ? "Submitting…" : (
                    <>
                      <Send className="mr-2 h-4 w-4" /> Submit Response
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {hasSubmitted && update.status !== "closed" && (
          <div className="bg-green-50 border border-green-200 rounded-[5px] p-4">
            <div className="flex items-center gap-2">
              <span className="text-green-700 font-medium text-sm font-feature-lig">Response submitted</span>
              <span className="text-[10px] text-green-500 bg-green-100 px-2 py-0.5 rounded-full">Thank you</span>
            </div>
          </div>
        )}

        {/* Responses List */}
        {submissions.length > 0 && (
          <div className="bg-white border border-light rounded-[5px] overflow-hidden">
            <div className="px-6 py-4 border-b border-light flex items-center justify-between">
              <h2 className="font-semibold text-ink font-feature-lig">Responses ({submissions.length})</h2>
            </div>
            <div className="divide-y divide-light">
              {submissions.map((s) => (
                <div key={s.id} className="px-6 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-ink-70 font-feature-lig">
                          {s.userName ?? s.userEmail?.split("@")[0] ?? "Anonymous"}
                        </span>
                        {s.aiProcessed && (
                          <span className="text-[10px] text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full font-feature-lig">AI processed</span>
                        )}
                      </div>
                      <p className="text-sm text-ink-70 leading-relaxed">{s.content}</p>
                      <div className="text-[10px] text-ink-52 mt-2">
                        {new Date(s.submittedAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {submissions.length === 0 && !hasSubmitted && update.status !== "closed" && (
          <div className="text-center py-12 text-ink-52">
            No responses yet. Be the first to share your update.
          </div>
        )}

        <div className="flex justify-end">
          <button
            onClick={closeUpdate}
            disabled={loading}
            className="text-[13px] border border-dark rounded-[3px] text-ink-63 hover:bg-dark-brown transition-colors px-3 py-1.5 whitespace-nowrap font-feature-lig disabled:opacity-60"
          >
            {loading ? "Closing…" : "Close Update"}
          </button>
        </div>
      </main>
    </div>
  );
}
