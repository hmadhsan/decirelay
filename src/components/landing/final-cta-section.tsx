import Link from "next/link";

export default function FinalCtaSection({ session }: { session?: { role: string } | null }) {
  const isAuthenticated = Boolean(session);

  return (
    <section id="final-cta" className="py-24 bg-blue-600">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <div className="relative overflow-hidden rounded-2xl bg-blue-700/90 p-8 md:p-12 border border-blue-500/30 shadow-2xl shadow-blue-900/20">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-400/50 to-transparent" />

          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-6">
            Ready to stop unnecessary meetings?
          </h2>
          <p className="text-blue-100 text-lg max-w-xl mx-auto mb-10 leading-relaxed">
            Create your workspace and start resolving blockers today. AI investigates,
            humans decide — no meetings required.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => {
                if (isAuthenticated) {
                  window.location.href = "/dashboard";
                } else {
                  window.location.href = "/register";
                }
              }}
              className="w-full sm:w-auto px-8 py-4 bg-white text-blue-600 font-semibold rounded-xl hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-700 transition-all shadow-xl"
            >
              {isAuthenticated ? "Go to Dashboard" : "Create Workspace"}
            </button>
            {!isAuthenticated && (
              <Link
                href="/login"
                className="w-full sm:w-auto px-8 py-4 border border-blue-300 text-white font-semibold rounded-xl hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-700 transition-all"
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
