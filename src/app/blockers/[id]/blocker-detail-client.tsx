"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Blocker {
  id: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  ownerId: string;
  createdBy: string;
  resolvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  ownerName?: string | null;
}

interface Comment {
  id: string;
  content: string;
  authorId: string;
  createdAt: Date;
  authorName?: string | null;
}

interface Action {
  id: string;
  title: string;
  description: string;
  status: string;
  ownerId: string;
  deadline: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  ownerName?: string | null;
}

interface Props {
  session: { workspaceId: string; role: string; sub: string };
  blocker: Blocker;
  comments: Comment[];
  relatedActions: Action[];
}

const STATUS_COLORS: Record<string, string> = {
  open: "bg-slate-100 text-slate-700",
  in_progress: "bg-blue-100 text-blue-700",
  resolved: "bg-green-100 text-green-800",
  closed: "bg-slate-200 text-slate-500",
};

const ACTION_STATUS_COLORS: Record<string, string> = {
  todo: "bg-slate-100 text-slate-700",
  in_progress: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-800",
  verified: "bg-purple-100 text-purple-800",
};

export default function BlockerDetailClient({ session, blocker, comments, relatedActions }: Props) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [openComment, setOpenComment] = useState(false);
  const [commentContent, setCommentContent] = useState("");
  const [openAction, setOpenAction] = useState(false);
  const [actionForm, setActionForm] = useState({ title: "", description: "", ownerId: session.sub, deadline: "" });

  async function addComment() {
    if (!commentContent.trim()) return;
    setError("");
    try {
      const res = await fetch(`/api/blockers/${blocker.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentContent }),
      });
      if (!res.ok) { const d = await res.json() as { error?: { message: string } }; setError(d.error?.message ?? "Failed to add comment."); return; }
      setCommentContent("");
      setOpenComment(false);
      router.refresh();
    } catch { setError("Network error."); }
  }

  async function updateBlockerStatus(status: string) {
    try {
      const res = await fetch(`/api/blockers/${blocker.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) { const d = await res.json() as { error?: { message: string } }; setError(d.error?.message ?? "Update failed."); return; }
      router.refresh();
    } catch { setError("Network error."); }
  }

  async function createAction() {
    setError("");
    try {
      const res = await fetch("/api/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...actionForm, sourceType: "blocker", sourceId: blocker.id, deadline: actionForm.deadline || undefined }),
      });
      if (!res.ok) { const d = await res.json() as { error?: { message: string } }; setError(d.error?.message ?? "Failed to create action."); return; }
      setOpenAction(false);
      setActionForm({ title: "", description: "", ownerId: session.sub, deadline: "" });
      router.refresh();
    } catch { setError("Network error."); }
  }

  async function updateActionStatus(actionId: string, status: string) {
    try {
      const res = await fetch(`/api/actions/${actionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) { const d = await res.json() as { error?: { message: string } }; setError(d.error?.message ?? "Update failed."); return; }
      router.refresh();
    } catch { setError("Network error."); }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">D</div>
          <span className="font-semibold text-slate-900">DeciRelay</span>
          <span className="text-slate-300 mx-1">|</span>
          <span className="text-sm text-slate-500">Blocker Detail</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/blockers" className="text-sm text-slate-500 hover:text-slate-900">← Back to Blockers</Link>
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
            <h1 className="text-2xl font-bold text-slate-900">{blocker.title}</h1>
            <p className="text-slate-500 text-sm mt-0.5">Blocker #{blocker.id.slice(0, 8)}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => updateBlockerStatus("open")}
              className={`text-xs border rounded px-2.5 py-1 ${blocker.status === "open" ? "bg-blue-100 text-blue-700 border-blue-300" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`}
            >
              Open
            </button>
            <button
              onClick={() => updateBlockerStatus("in_progress")}
              className={`text-xs border rounded px-2.5 py-1 ${blocker.status === "in_progress" ? "bg-blue-100 text-blue-700 border-blue-300" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`}
            >
              In Progress
            </button>
            <button
              onClick={() => updateBlockerStatus("resolved")}
              className={`text-xs border rounded px-2.5 py-1 ${blocker.status === "resolved" ? "bg-green-100 text-green-800 border-green-300" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`}
            >
              Resolved
            </button>
            {session.role === "lead" && (
              <button
                onClick={() => updateBlockerStatus("closed")}
                className={`text-xs border rounded px-2.5 py-1 ${blocker.status === "closed" ? "bg-slate-200 text-slate-500 border-slate-300" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`}
              >
                Close
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${PRIORITY_COLORS(blocker.priority)}`}>
                    {blocker.priority}
                  </span>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[blocker.status] ?? STATUS_COLORS.open}`}>
                    {blocker.status.replace("_", " ")}
                  </span>
                </div>
                <div className="text-xs text-slate-400">
                  Owner: {blocker.ownerName ?? blocker.ownerId.slice(0, 8)}…
                </div>
              </div>
              <div className="prose prose-sm text-slate-700 max-w-none">{blocker.description}</div>
              <div className="mt-4 text-xs text-slate-400 space-y-1">
                <div>Created: {blocker.createdAt.toLocaleString()}</div>
                {blocker.resolvedAt && <div>Resolved: {blocker.resolvedAt.toLocaleString()}</div>}
                <div>Updated: {blocker.updatedAt.toLocaleString()}</div>
              </div>
            </div>

            {/* Comments */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-semibold text-slate-900">Comments ({comments.length})</h3>
                <button
                  onClick={() => setOpenComment(!openComment)}
                  className="text-xs border border-slate-300 rounded px-2.5 py-1 text-slate-600 hover:bg-slate-50"
                >
                  {openComment ? "Cancel" : "Add Comment"}
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {comments.length === 0 ? (
                  <div className="px-5 py-8 text-center text-slate-400 text-sm">
                    No comments yet. Start the discussion.
                  </div>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="px-5 py-4">
                      <div className="text-xs font-medium text-slate-700">{c.authorName ?? c.authorId.slice(0, 8)}…</div>
                      <div className="text-sm text-slate-700 mt-1">{c.content}</div>
                      <div className="text-xs text-slate-400 mt-1">{c.createdAt.toLocaleString()}</div>
                    </div>
                  ))
                )}
              </div>
              {openComment && (
                <div className="px-5 py-4 border-t border-slate-100">
                  <textarea
                    value={commentContent}
                    onChange={(e) => setCommentContent(e.target.value)}
                    rows={3}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Write a comment…"
                  />
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={addComment}
                      disabled={!commentContent.trim()}
                      className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-blue-700 disabled:opacity-60"
                    >
                      Post
                    </button>
                    <button
                      onClick={() => setOpenComment(false)}
                      className="text-slate-600 px-3 py-1.5 rounded-lg text-xs hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                  </div>
                  {error && <div className="mt-2 text-sm text-red-600">{error}</div>}
                </div>
              )}
            </div>

            {/* Related Actions */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-semibold text-slate-900">Related Actions</h3>
                <button
                  onClick={() => setOpenAction(!openAction)}
                  className="text-xs border border-slate-300 rounded px-2.5 py-1 text-slate-600 hover:bg-slate-50"
                >
                  {openAction ? "Cancel" : "Add Action"}
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {relatedActions.length === 0 ? (
                  <div className="px-5 py-8 text-center text-slate-400 text-sm">
                    No actions yet. Create one to track follow-up work.
                  </div>
                ) : (
                  relatedActions.map((a) => (
                    <div key={a.id} className="px-5 py-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="font-medium text-slate-900">{a.title}</div>
                          <div className="text-sm text-slate-500 mt-0.5 line-clamp-2">{a.description}</div>
                          <div className="mt-2 flex items-center gap-3 text-xs text-slate-400">
                            <span>Owner: {a.ownerName ?? a.ownerId.slice(0, 8)}…</span>
                            {a.deadline && (
  <span>• Deadline: {a.deadline.toLocaleDateString()}</span>
)}
                          </div>
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${ACTION_STATUS_COLORS[a.status] ?? ACTION_STATUS_COLORS.todo}`}>
                          {a.status.replace("_", " ")}
                        </span>
                      </div>
                      <div className="mt-2 flex gap-2">
                        {a.status !== "completed" && a.status !== "verified" && (
                          <button
                            onClick={() => updateActionStatus(a.id, "in_progress")}
                            className="text-xs border border-blue-300 rounded px-2 py-1 text-blue-600 hover:bg-blue-50"
                          >
                            Start
                          </button>
                        )}
                        {a.status === "in_progress" && (
                          <button
                            onClick={() => updateActionStatus(a.id, "completed")}
                            className="text-xs border border-green-300 rounded px-2 py-1 text-green-600 hover:bg-green-50"
                          >
                            Mark Complete
                          </button>
                        )}
                        {session.role === "lead" && a.status === "completed" && (
                          <button
                            onClick={() => updateActionStatus(a.id, "verified")}
                            className="text-xs border border-purple-300 rounded px-2 py-1 text-purple-600 hover:bg-purple-50"
                          >
                            Verify
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
              {openAction && (
                <div className="px-5 py-4 border-t border-slate-100 space-y-3">
                  <h4 className="font-semibold text-slate-900 text-sm">Create Follow-up Action</h4>
                  <div className="space-y-2">
                    <input
                      value={actionForm.title}
                      onChange={(e) => setActionForm({ ...actionForm, title: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Action title"
                    />
                    <textarea
                      value={actionForm.description}
                      onChange={(e) => setActionForm({ ...actionForm, description: e.target.value })}
                      rows={2}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Description"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        value={actionForm.ownerId}
                        onChange={(e) => setActionForm({ ...actionForm, ownerId: e.target.value })}
                        className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Owner ID"
                      />
                      <input
                        type="date"
                        value={actionForm.deadline}
                        onChange={(e) => setActionForm({ ...actionForm, deadline: e.target.value })}
                        className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={createAction}
                      className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-blue-700"
                    >
                      Create
                    </button>
                    <button
                      onClick={() => setOpenAction(false)}
                      className="text-slate-600 px-3 py-1.5 rounded-lg text-xs hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                  </div>
                  {error && <div className="text-sm text-red-600">{error}</div>}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h3 className="font-semibold text-slate-900 mb-3">Blocker Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Status</span>
                  <span className={`font-medium ${STATUS_COLORS[blocker.status]?.split(" ")[1] ?? "text-slate-700"}`}>
                    {blocker.status.replace("_", " ")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Priority</span>
                  <span className={`font-medium ${PRIORITY_COLORS(blocker.priority)?.split(" ")[1] ?? "text-slate-700"}`}>
                    {blocker.priority}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Related Actions</span>
                  <span className="font-medium">{relatedActions.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Comments</span>
                  <span className="font-medium">{comments.length}</span>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
              <p className="mb-2">Actions marked &quot;verified&quot; by a lead confirm the follow-up work is complete.</p>
              <p>Only verified actions count as resolved follow-ups for this blocker.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function PRIORITY_COLORS(priority: string): string {
  const map: Record<string, string> = {
    low: "text-slate-700",
    medium: "text-blue-700",
    high: "text-amber-800",
    critical: "text-red-800",
  };
  return map[priority] ?? "text-slate-700";
}
