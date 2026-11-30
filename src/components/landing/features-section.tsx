import {
  Activity,
  Clock,
  ShieldCheck,
  Users as UsersIcon,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "AI blocker investigation",
    description:
      "AI analyzes blockers, identifies missing information, suggests follow-up questions, and prepares decision recommendations — clearly flagged as AI-generated, never as verified facts.",
  },
  {
    icon: ShieldCheck,
    title: "Structured decision requests",
    description:
      "Create decisions with context, options, trade-offs, and recommendations. Route them to authorized decision-makers for approval, rejection, or requests for more information.",
  },
  {
    icon: UsersIcon,
    title: "Human approval workflows",
    description:
      "AI investigates and recommends; humans decide. Every approval, rejection, and reason is recorded in an immutable audit log with actor and timestamp.",
  },
  {
    icon: Activity,
    title: "Action and ownership tracking",
    description:
      "Approved decisions spawn actions with owners and deadlines. Track progress from todo to verified completion before blockers are resolved.",
  },
  {
    icon: ShieldCheck,
    title: "Decision history and accountability",
    description:
      "Complete audit trail of every state transition, who made it, when, and why. Workspace isolation ensures teams only see their own data.",
  },
  {
    icon: Clock,
    title: "Verification before resolution",
    description:
      "Blockers are not marked resolved merely because a decision was approved — follow-up actions must be verified complete first.",
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight mb-4">
            Built for team decisions
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Everything a team needs to move from blocker to resolution —
            transparently and accountably.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="bg-slate-50 border border-slate-100 rounded-xl p-6 hover:border-slate-200 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 mb-4">
                  <Icon size={20} />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  {f.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {f.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
