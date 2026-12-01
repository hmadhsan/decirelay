"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Decision {
  id: string;
  title: string;
  status: string;
  decisionMakerId: string;
  requestedBy: string;
  createdAt: Date;
  updatedAt: Date;
  requesterName?: string | null;
}

interface Props {
  session: { workspaceId: string; role: string; sub: string };
  decisions: Decision[];
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  more_info: "bg-purple-100 text-purple-800",
};

export default function DecisionsClient({ session, decisions }: Props) {
  const router = useRouter();
  const [error] = useState("");
  const pendingCount = decisions.filter((d) => d.status === "pending").length;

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
            <h1 className="text-[32px] leading-[0.9] tracking-[-0.32px] text-ink font-feature-lig">Decisions</h1>
            <p className="text-[14px] text-ink-63 mt-1">
              AI investigates and recommends. Humans decide. Every decision is recorded.
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-[5px] p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="bg-white border border-light rounded-[5px] p-4 mb-6">
          <div className="text-[10px] text-ink-52 uppercase tracking-wider font-feature-lig">Pending decisions</div>
          <div className="text-[20px] font-bold text-amber-800 mt-1">{pendingCount}</div>
        </div>

        {decisions.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-4">⚖️</div>
            <h3 className="text-lg font-semibold text-ink">No decisions yet</h3>
            <p className="text-[14px] text-ink-63 text-sm mt-2 max-w-md mx-auto">
              Decision requests appear here when AI routes a blocker to you for approval.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-light rounded-[5px] overflow-hidden">
            <div className="divide-y divide-light">
              {decisions.map((d) => (
                <div key={d.id} className="px-6 py-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[d.status] ?? STATUS_COLORS.pending} font-feature-lig`}
                        >
                          {d.status}
                        </span>
                      </div>
                      <Link
                        href={`/decisions/${d.id}`}
                        className="font-medium text-ink hover:text-dark hover:underline font-feature-lig"
                      >
                        {d.title}
                      </Link>
                      <div className="text-sm text-ink-52 mt-1">
                        Requested by {d.requesterName ?? "Unknown"} &bull; {new Date(d.createdAt).toLocaleDateString()}
                      </div>
                      {d.status === "pending" && d.decisionMakerId === session.sub && (
                        <div className="text-xs text-dark mt-2 font-feature-lig">
                          A decision is awaiting your review.
                        </div>
                      )}
                    </div>
                    <Link
                      href={`/decisions/${d.id}`}
                      className={`text-[13px] px-3 py-1.5 rounded-[3px] text-sm font-medium whitespace-nowrap ${
                        d.status === "pending" && d.decisionMakerId === session.sub
                          ? "bg-amber-600 text-white hover:bg-amber-700"
                          : "border border-dark text-ink-63 hover:bg-dark/5"
                      } font-feature-lig`}
                    >
                      {d.status === "pending" && d.decisionMakerId === session.sub ? "Review" : "View"}
                    </Link>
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
