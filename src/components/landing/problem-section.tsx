import { AlertCircle, Clock, Users as UsersIcon, XCircle } from "lucide-react";

const problems = [
  {
    Icon: AlertCircle,
    title: "Blockers remain unresolved",
    description:
      "Issues surface in chats and emails but never get tracked to completion. Critical blockers languish without an owner or deadline.",
  },
  {
    Icon: Clock,
    title: "Decisions get lost in conversation",
    description:
      "Important decisions are buried in Slack threads and meeting notes. There's no single place to see what was decided, why, and by whom.",
  },
  {
    Icon: UsersIcon,
    title: "Meetings replace decisions",
    description:
      "Teams schedule meetings just to get answers that could be made asynchronously. Calendar time is spent on status updates instead of deep work.",
  },
  {
    Icon: XCircle,
    title: "Nobody owns the next action",
    description:
      "Even after a decision is made, follow-up actions lack clear ownership and verification. Work falls through the cracks.",
  },
];

export default function ProblemSection() {
  return (
    <section id="the-problem" className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight mb-4">
            Why teams stay stuck
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
             The cost of unresolved work isn&apos;t just delayed projects &mdash; it&apos;s
            burned-out teams and endless meetings that could have been emails.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {problems.map((p) => {
            const Icon = p.Icon;
            return (
              <div
                key={p.title}
                className="bg-slate-50 border border-slate-100 rounded-xl p-6 hover:border-slate-200 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 mb-4">
                  <Icon size={20} />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  {p.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {p.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
