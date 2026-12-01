import { Bot, MessageSquare, Users as UsersIcon, CheckCircle } from "lucide-react";

const steps = [
  {
    step: "1",
    title: "Run async updates",
    description:
      "Replace status meetings with written updates. Team members respond in their own time &mdash; no meeting required.",
  },
  {
    step: "2",
    title: "AI follows up",
    description:
      "AI reviews submissions, spots missing information, and asks relevant follow-up questions before decisions are needed.",
  },
  {
    step: "3",
    title: "Resolve blockers & decisions",
    description:
      "Report a blocker, AI investigates and routes a decision request to the right person. A human approves or rejects.",
  },
  {
    step: "4",
    title: "Track actions to completion",
    description:
      "Approved decisions create actions with owners and deadlines. Work is verified before blockers are marked resolved.",
  },
];

const stepIcons: Record<string, typeof Bot> = {
  "1": MessageSquare,
  "2": Bot,
  "3": UsersIcon,
  "4": CheckCircle,
};

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 bg-cream-50">
      <div className="max-w-[1386px] mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-[52px] leading-[1.02] tracking-[-1.04px] text-ink mb-4 font-feature-lig">
            How DeciRelay works
          </h2>
          <p className="text-lg text-ink-63 max-w-[700px] mx-auto leading-relaxed">
            Replace meetings with async workflows. Keep decisions moving.
          </p>
        </div>

        <div className="relative">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 h-full w-[1px] bg-light" />
          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((step) => {
              const Icon = stepIcons[step.step];
              return (
                <div key={step.step} className="text-center relative z-10">
                  <div className="mx-auto mb-6">
                    <div className="w-14 h-14 rounded-full bg-dark flex items-center justify-center text-white shadow-lg shadow-dark/20 mb-3">
                      <Icon size={24} />
                    </div>
                    <div className="w-8 h-8 rounded-full bg-white border-2 border-dark flex items-center justify-center text-dark font-bold text-sm shadow-sm">
                      {step.step}
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-ink mb-2 font-feature-lig">{step.title}</h3>
                  <p className="text-sm text-ink-70 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
