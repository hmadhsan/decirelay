import { AlertCircle, Clock, Users as UsersIcon, XCircle } from "lucide-react";

const problems = [
  {
    Icon: Clock,
    title: "Too many meetings, too little deep work",
    description:
      "Recurring status meetings and standups eat up the calendar, leaving teams without uninterrupted time to do their actual work.",
  },
  {
    Icon: AlertCircle,
    title: "Blockers stay unresolved",
    description:
      "Issues surface in chats but never get tracked to completion. Critical blockers languish without an owner, decision, or deadline.",
  },
  {
    Icon: UsersIcon,
    title: "Decisions get lost in conversation",
    description:
      "Important decisions are buried in Slack threads and meeting notes. There's no single place to see what was decided, why, and by whom.",
  },
  {
    Icon: XCircle,
    title: "Meetings that could be async",
    description:
      "Teams meet just to share status updates that could be written down. Calendar time is spent on information sharing instead of decisions.",
  },
];

export default function ProblemSection() {
  return (
    <section id="the-problem" className="py-20 bg-white">
      <div className="max-w-[1386px] mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-[52px] leading-[1.02] tracking-[-1.04px] text-ink mb-4 font-feature-lig">
            Why teams stay stuck
          </h2>
          <p className="text-lg text-ink-63 max-w-[700px] mx-auto leading-relaxed">
            The cost isn&apos;t just delayed projects &mdash; it&apos;s burned-out teams and
            endless meetings that could have been async updates.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {problems.map((p) => {
            const Icon = p.Icon;
            return (
              <div
                key={p.title}
                className="bg-cream-50 border border-light rounded-[5px] p-6 hover:border-gold transition-colors"
              >
                <div className="w-10 h-10 rounded-[3px] bg-cream flex items-center justify-center text-ink-63 mb-4">
                  <Icon size={20} />
                </div>
                <h3 className="text-lg font-semibold text-ink mb-2 font-feature-lig">
                  {p.title}
                </h3>
                <p className="text-sm text-ink-70 leading-relaxed">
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
