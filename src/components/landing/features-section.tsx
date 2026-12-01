import {
  MessageSquare,
  Bot as BotIcon,
  ShieldCheck,
  Users as UsersIcon,
  Clock,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "Async team updates",
    description:
      "Replace routine meetings with structured async progress updates. Team members respond in their own time; AI summarizes and follows up on missing information.",
  },
  {
    icon: BotIcon,
    title: "AI follow-up questions",
    description:
      "AI identifies gaps in updates and asks targeted questions so nothing important slips through before a decision is made.",
  },
  {
    icon: ShieldCheck,
    title: "Human-led decisions",
    description:
      "AI investigates blockers and recommends decision-makers &mdash; but humans always approve, reject, or request more information.",
  },
  {
    icon: UsersIcon,
    title: "Blocker resolution",
    description:
      "Report blockers, let AI gather context, and route decisions to the right person. Every decision is recorded with an owner and outcome.",
  },
  {
    icon: Clock,
    title: "Meeting intelligence",
    description:
      "Identify which recurring meetings could be async workflows. Score, recommend, and track time saved &mdash; with human approval to act.",
  },
  {
    icon: Zap,
    title: "Integrations that work",
    description:
      "Connect Slack, Linear, Notion, and Google Calendar. Real connection status &mdash; never pretend an integration is connected.",
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="py-20 bg-white">
      <div className="max-w-[1386px] mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-[52px] leading-[1.02] tracking-[-1.04px] text-ink mb-4 font-feature-lig">
            Three ways DeciRelay gives time back
          </h2>
          <p className="text-lg text-ink-63 max-w-[700px] mx-auto leading-relaxed">
            Async communication, blocker &amp; decision resolution, and meeting intelligence.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="bg-cream-50 border border-light rounded-[5px] p-6 hover:border-gold transition-colors">
                <div className="w-10 h-10 rounded-[3px] bg-gold-light flex items-center justify-center text-gold-ui mb-4">
                  <Icon size={20} />
                </div>
                <h3 className="text-lg font-semibold text-ink mb-2 font-feature-lig">
                  {f.title}
                </h3>
                <p className="text-sm text-ink-70 leading-relaxed">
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
