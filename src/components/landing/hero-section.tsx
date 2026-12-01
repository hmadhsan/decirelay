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
    <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-cream">
      <div className="max-w-[1386px] mx-auto px-6 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cream-50 border border-gold text-xs font-medium text-gold-ui mb-6 font-feature-lig">
          Async-managed workflows &bull; Human approval required
        </div>
        <h1 className="title-display text-ink mb-6 font-feature-lig text-balance">
          Give teams their<br />
          <span className="text-transparent bg-[linear-gradient(97deg,#ffe792_2.89%,#cfb77d_104.03%)] bg-clip-text">
            working time back.
          </span>
        </h1>
        <p className="text-[14px] text-ink-70 mb-10 max-w-[700px] mx-auto leading-[1.28] text-balance font-feature-lig">
          Replace unnecessary meetings with AI-managed asynchronous workflows. Keep decisions
          moving, resolve blockers, and give your team more time to focus.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={handleGetStarted}
            className="w-full sm:w-auto px-8 py-4 bg-dark text-white text-base font-semibold rounded-[5px] hover:bg-dark-brown focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-cream transition-all font-feature-lig whitespace-nowrap"
          >
            Get Started
          </button>
          <Link
            href="#how-it-works"
            className="w-full sm:w-auto px-8 py-4 bg-white text-ink text-base font-semibold rounded-[5px] border border-light hover:bg-cream-50 focus:outline-none focus:ring-2 focus:ring-light focus:ring-offset-2 focus:ring-offset-cream transition-all font-feature-lig whitespace-nowrap"
          >
            See How It Works
          </Link>
        </div>
      </div>

      {/* Dashboard preview card */}
      <div className="absolute inset-0 -z-10">
        <div className="bg-dark panel rounded-[8px] shadow-[0_18px_44px_rgba(0,0,0,0.28)] overflow-hidden w-[700px] mx-auto -mt-20">
          <div className="px-6 py-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-[3px] bg-gold flex items-center justify-center text-white text-xs font-bold font-feature-lig">D</div>
                <span className="font-medium text-light-on-dark">DeciRelay</span>
                <span className="text-gold-light mx-1 text-xs">|</span>
                <span className="text-xs text-gold-light">Dashboard</span>
              </div>
              <div className="text-right">
                <div className="text-xs text-gold-light uppercase tracking-wider">Active workspace</div>
                <div className="text-xs font-medium text-light-on-dark">Acme Inc</div>
              </div>
            </div>

            {/* Stats bar */}
            <div className="grid grid-cols-4 gap-4 mb-8">
              <div className="bg-panel border border-dark rounded-[5px] p-4">
                <div className="text-xs text-gold-light uppercase tracking-wider mb-1">Time saved / wk</div>
                <div className="text-2xl font-bold text-light-on-dark">12.5h</div>
              </div>
              <div className="bg-panel border border-dark rounded-[5px] p-4">
                <div className="text-xs text-gold-light uppercase tracking-wider mb-1">Open async updates</div>
                <div className="text-2xl font-bold text-light-on-dark">3</div>
              </div>
              <div className="bg-panel border border-dark rounded-[5px] p-4">
                <div className="text-xs text-gold-light uppercase tracking-wider mb-1">Pending decisions</div>
                <div className="text-2xl font-bold text-light-on-dark">2</div>
              </div>
              <div className="bg-panel border border-dark rounded-[5px] p-4">
                <div className="text-xs text-gold-light uppercase tracking-wider mb-1">Unresolved blockers</div>
                <div className="text-2xl font-bold text-light-on-dark">1</div>
              </div>
            </div>

            {/* Async updates preview */}
            <div className="bg-panel border border-dark rounded-[5px] shadow-[0_4px_4px_4px_rgba(0,0,0,0.25)] overflow-hidden">
              <div className="px-5 py-4 border-b border-dark">
                <h3 className="text-xs font-semibold text-light-on-dark uppercase tracking-wider">Async updates</h3>
              </div>
              <div className="divide-y divide-dark">
                <div className="px-5 py-4 flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] text-[10px] font-medium bg-gold-ui text-light-on-dark">
                        Standup
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] text-[10px] font-medium bg-gold-ui text-light-on-dark">
                        Collecting
                      </span>
                    </div>
                    <div className="font-medium text-light-on-dark text-sm">Daily standup</div>
                    <p className="text-xs text-gold-light mt-1 line-clamp-2">
                      What did you ship yesterday? What are you working on today? Any blockers?
                    </p>
                    <div className="text-xs text-gold-light mt-2">4 of 6 responses &bull; Expires in 12h</div>
                  </div>
                </div>
                <div className="px-5 py-4 flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] text-[10px] font-medium bg-gold-ui text-light-on-dark">
                        Status Check-in
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] text-[10px] font-medium bg-gold-ui text-light-on-dark">
                        Open
                      </span>
                    </div>
                    <div className="font-medium text-light-on-dark text-sm">Weekly status</div>
                    <p className="text-xs text-gold-light mt-1 line-clamp-2">
                      Progress on current sprint goals and any risks to delivery.
                    </p>
                    <div className="text-xs text-gold-light mt-2">2 of 8 responses &bull; Expires in 2d</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
