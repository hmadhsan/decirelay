import { Bot, CheckCircle, Users as UsersIcon } from "lucide-react";

const steps = [
  {
    step: "1",
    title: "Report a blocker",
    description:
      "Any team member can report a blocker with context, priority, and an owner. Blockers are tracked from discovery to resolution.",
  },
  {
    step: "2",
    title: "AI investigates",
    description:
      "AI analyzes the blocker, identifies missing information, suggests follow-up questions, and prepares a decision recommendation — clearly separated from verified facts.",
  },
  {
    step: "3",
    title: "The right person decides",
    description:
      "Structured decision requests are routed to authorized decision-makers. Approve, reject, or request more information — every decision is recorded.",
  },
  {
    step: "4",
    title: "Actions tracked to completion",
    description:
      "Approved decisions create actions with owners and deadlines. Progress is tracked and verified before blockers are marked resolved.",
  },
];

const stepIcons: Record<string, typeof Bot> = {
  "1": Bot,
  "2": Bot,
  "3": UsersIcon,
  "4": CheckCircle,
};

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 bg-slate-50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight mb-4">
            How DeciRelay works
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            From blocker to resolution, without unnecessary meetings.
          </p>
        </div>

        <div className="relative">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 h-full w-px bg-slate-200" />
          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((step) => {
              const Icon = stepIcons[step.step];
              return (
                <div key={step.step} className="text-center relative z-10">
                  <div className="mx-auto mb-6">
                    <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20 mb-3">
                      <Icon size={24} />
                    </div>
                    <div className="w-8 h-8 rounded-full bg-white border-2 border-blue-600 flex items-center justify-center text-blue-600 font-bold text-sm shadow-sm">
                      {step.step}
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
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
