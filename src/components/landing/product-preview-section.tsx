import Link from "next/link";

const previewPanels = [
  {
    title: "Dashboard",
    description:
      "Overview of active blockers, pending decisions, actions requiring attention, and recently resolved work.",
    image: "/preview/dashboard.png",
  },
  {
    title: "Blocker detail",
    description:
      "Full context for each blocker — comments, related actions, priority, and status transitions.",
    image: "/preview/blocker.png",
  },
  {
    title: "Action tracking",
    description:
      "Follow-up actions with owners, deadlines, and verification before blockers are closed.",
    image: "/preview/actions.png",
  },
];

export default function ProductPreviewSection() {
  return (
    <section id="product-preview" className="py-20 bg-white border-t border-slate-200 border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight mb-4">
            See the product in action
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Real application views — no mockups, no stock photography.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {previewPanels.map((panel) => (
            <div
              key={panel.title}
              className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-50 aspect-video"
            >
              <div className="absolute inset-0 flex flex-col">
                {/* Device frame top bar */}
                <div className="h-2 bg-slate-200 flex items-center justify-center gap-1 px-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="w-3 h-3 rounded-full bg-slate-300/50"
                    />
                  ))}
                </div>

                {/* Preview content placeholder using actual UI styling */}
                <div className="flex-1 p-6 bg-white">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white text-xs">D</div>
                      <span className="text-sm font-semibold text-slate-900">DeciRelay</span>
                    </div>
                    <span className="text-xs text-slate-400">Preview</span>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-medium mt-0.5">
                        {panel.title.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-slate-900 leading-tight">
                          {panel.title}
                        </div>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-3">
                          {panel.description}
                        </p>
                        <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                          <span>Workspace: Acme Inc</span>
                          <span className="w-px h-3 bg-slate-300 mx-1" />
                          <span>Last updated: 2h ago</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                        Active
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                        In progress
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur border-t border-slate-200">
                <h3 className="font-semibold text-slate-900 text-sm mb-1">{panel.title}</h3>
                <p className="text-xs text-slate-500">{panel.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-8 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20"
          >
            Create your workspace →
          </Link>
        </div>
      </div>
    </section>
  );
}
