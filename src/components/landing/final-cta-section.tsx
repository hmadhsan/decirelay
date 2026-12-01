"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function FinalCtaSection({ session }: { session?: { role: string } | null }) {
  const router = useRouter();
  const isAuthenticated = Boolean(session);

  return (
    <section id="final-cta" className="py-24 bg-dark">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <div className="relative overflow-hidden rounded-[8px] bg-dark-brown/90 p-8 md:p-12 border border-dark/30 shadow-2xl shadow-dark/20">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-gold/50 to-transparent" />

          <h2 className="text-[44px] leading-[48px] tracking-[-0.44px] text-light-on-dark font-feature-lig mb-6">
            Ready to give your team their time back?
          </h2>
          <p className="text-gold-light text-lg max-w-[700px] mx-auto mb-10 leading-relaxed">
            Replace unnecessary meetings with AI-managed async workflows. Create your
            workspace and start resolving blockers today.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => router.push(isAuthenticated ? "/dashboard" : "/register")}
              className="w-full sm:w-auto px-8 py-4 bg-white text-dark font-semibold rounded-[5px] hover:bg-cream-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-dark-brown transition-all shadow-xl font-feature-lig whitespace-nowrap"
            >
              {isAuthenticated ? "Go to Dashboard" : "Create Workspace"}
            </button>
            {!isAuthenticated && (
              <Link
                href="/login"
                className="w-full sm:w-auto px-8 py-4 border border-gold-light text-white font-semibold rounded-[5px] hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-dark-brown transition-all font-feature-lig whitespace-nowrap"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
