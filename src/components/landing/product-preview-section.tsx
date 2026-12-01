import Link from "next/link";

const previewPanels = [
  {
    title: "Dashboard",
    description:
      "Time saved, async updates, pending decisions, unresolved blockers, meeting intelligence, and integration status at a glance.",
    image: "/preview/dashboard.png",
  },
  {
    title: "Async Update",
    description:
      "Structured progress update with AI follow-up questions and team responses &mdash; no meeting required.",
    image: "/preview/async-update.png",
  },
  {
    title: "Decision Request",
    description:
      "Structured decision with context, options, and AI recommendation. A human approves or rejects.",
    image: "/preview/decision.png",
  },
];

export default function ProductPreviewSection() {
  return (
    <section id="product-preview" className="py-20 bg-white border-t border-light border-b border-light">
      <div className="max-w-[1386px] mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-[52px] leading-[1.02] tracking-[-1.04px] text-ink mb-4 font-feature-lig">
            See the product in action
          </h2>
          <p className="text-lg text-ink-63 max-w-[700px] mx-auto leading-relaxed">
            Real application views &mdash; no mockups, no stock photography.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {previewPanels.map((panel) => (
            <div
              key={panel.title}
              className="relative group rounded-[5px] overflow-hidden border border-light bg-cream-50 aspect-video"
            >
              <div className="absolute inset-0 flex flex-col">
                <div className="h-[2px] bg-light flex items-center justify-center gap-1 px-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="w-3 h-3 rounded-full bg-ink/50" />
                  ))}
                </div>

                <div className="flex-1 p-6 bg-white">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-[3px] bg-dark flex items-center justify-center text-white text-xs font-bold font-feature-lig">D</div>
                      <span className="text-sm font-semibold text-ink tracking-tight">DeciRelay</span>
                    </div>
                    <span className="text-xs text-ink-52">Preview</span>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-[3px] bg-gold-light flex items-center justify-center text-gold-ui text-xs font-medium font-feature-lig mt-0.5">
                        {panel.title.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-ink leading-tight font-feature-lig">
                          {panel.title}
                        </div>
                        <p className="text-xs text-ink-70 mt-1 line-clamp-3">
                          {panel.description}
                        </p>
                        <div className="mt-3 flex items-center gap-2 text-xs text-ink-52">
                          <span>Workspace: Acme Inc</span>
                          <span className="w-[1px] h-3 bg-light mx-1" />
                          <span>Last updated: 2h ago</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-light grid grid-cols-2 gap-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-cream text-ink-70">
                        Active
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gold-light text-gold-ui">
                        Pending
                      </span>
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur border-t border-light">
                  <h3 className="font-semibold text-ink text-sm mb-1 font-feature-lig">{panel.title}</h3>
                  <p className="text-xs text-ink-52">{panel.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-8 py-3 bg-dark text-white font-semibold rounded-[5px] hover:bg-dark-brown transition-colors shadow-lg shadow-dark/20 font-feature-lig whitespace-nowrap"
          >
            Create your workspace &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}
