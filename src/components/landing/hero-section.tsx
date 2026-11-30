"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function HeroSection({ session }: { session?: { role: string } | null }) {
  const router = useRouter();

  const handleGetStarted = () => {
    if (session) {
      router.push("/dashboard");
    } else {
      router.push("/register");
    }
  };

  return (
    <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-slate-50/30" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[800px] -mt-32 -z-10">
        <div className="bg-slate-100 rounded-2xl shadow-lg border border-slate-200 overflow-hidden relative">
          <div className="absolute inset-0 bg-blue-600/10 blur-[80px] rounded-full -z-10" />
          {/* Dashboard preview */}
          <div className="px-6 py-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white text-xs font-bold">D</div>
                <span className="font-medium text-slate-900">DeciRelay</span>
                <span className="text-slate-300 mx-1 text-xs">|</span>
                <span className="text-xs text-slate-500">Dashboard</span>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400">Active workspace</div>
                <div className="text-xs font-medium text-slate-900">Acme Inc</div>
              </div>
            </div>

            {/* Stats bar */}
            <div className="grid grid-cols-4 gap-4 mb-8">
              <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Active blockers</div>
                <div className="text-2xl font-bold text-slate-900">3</div>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Pending decisions</div>
                <div className="text-2xl font-bold text-slate-900">2</div>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Actions due</div>
                <div className="text-2xl font-bold text-slate-900">5</div>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Hours saved/wk</div>
                <div className="text-2xl font-bold text-slate-900">12.5h</div>
              </div>
            </div>

            {/* Blockers list preview */}
            <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider">Active blockers</h3>
              </div>
              <div className="divide-y divide-slate-100">
                <div className="px-5 py-4 flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                        High
                      </span>
                    </div>
                    <div className="font-medium text-slate-900 text-sm">Database connection pool exhausted</div>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      Production database running out of connections during peak traffic.
                    </p>
                    <div className="text-xs text-slate-400 mt-2">Owner: Jane Doe • Updated 2h ago</div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                    In progress
                  </span>
                </div>
                <div className="px-5 py-4 flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        Medium
                      </span>
                    </div>
                    <div className="font-medium text-slate-900 text-sm">API rate limiting causing timeouts</div>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      Third-party API rate limits causing intermittent request failures.
                    </p>
                    <div className="text-xs text-slate-400 mt-2">Owner: John Smith • Updated 5h ago</div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                    Open
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-xs font-medium text-blue-700 mb-6">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          Live on workspace — no setup required
        </div>
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-slate-900 tracking-tight leading-tight mb-6">
          Resolve blockers.<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-500">Move decisions forward.</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
          DeciRelay helps teams resolve blockers without unnecessary meetings. AI investigates problems,
          gathers missing information, prepares decisions, and routes them to the right people for human approval.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={handleGetStarted}
            className="w-full sm:w-auto px-8 py-4 bg-blue-600 text-white text-base font-semibold rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all shadow-lg shadow-blue-600/20"
          >
            Get Started
          </button>
          <Link
            href="#how-it-works"
            className="w-full sm:w-auto px-8 py-4 bg-white text-slate-700 text-base font-semibold rounded-xl border border-slate-200 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 transition-all"
          >
            See How It Works
          </Link>
        </div>
      </div>
    </section>
  );
}
