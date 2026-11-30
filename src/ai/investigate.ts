/**
 * AI Assistant module — ISOLATED from core business logic.
 * Returns structured suggestions. Humans approve all actions.
 * Falls back to mock data when OPENAI_API_KEY is not configured.
 */

export interface AiInvestigation {
  summary: string;
  followUpQuestions: string[];
  missingInfo: string[];
  suggestedActions: string[];
  asyncAlternative: string | null;
  confidence: "low" | "medium" | "high";
  isAiGenerated: true; // Always flagged — never presented as verified facts
}

const MOCK_INVESTIGATION: AiInvestigation = {
  summary:
    "This recurring meeting may be replaceable with an async update. The key signals are: recurring with 5+ attendees, no clear agenda structure, and no time-bound decisions.",
  followUpQuestions: [
    "What specific decisions require real-time discussion?",
    "Who actually needs to be present vs. informed afterward?",
    "Could a weekly written update achieve the same outcome?",
  ],
  missingInfo: [
    "Whether an agenda or outcomes are tracked for this meeting.",
    "Whether all attendees are active participants or passive listeners.",
  ],
  suggestedActions: [
    "Try a 2-week async experiment: replace with a shared doc update.",
    "If restored, reduce to 20 minutes and require a pre-read agenda.",
    "Assign a single decision-owner to reduce the attendee count.",
  ],
  asyncAlternative:
    "A shared Notion/Docs page with weekly owner updates and a 48-hour comment window.",
  confidence: "medium",
  isAiGenerated: true,
};

export async function investigateMeeting(params: {
  meetingTitle: string;
  attendeeCount: number;
  minutesPerWeek: number;
  goal?: string;
  whyNotAsync?: string;
}): Promise<AiInvestigation> {
  // If OpenAI API key is configured, use the real API.
  if (process.env.OPENAI_API_KEY) {
    return callOpenAI(params);
  }

  // Graceful fallback — clearly marked as mock.
  return {
    ...MOCK_INVESTIGATION,
    summary: `[DEMO — configure OPENAI_API_KEY for real AI] "${params.meetingTitle}" runs ${params.minutesPerWeek}m/week with ${params.attendeeCount} attendees. Consider whether a written async update could replace it.`,
  };
}

async function callOpenAI(params: {
  meetingTitle: string;
  attendeeCount: number;
  minutesPerWeek: number;
  goal?: string;
  whyNotAsync?: string;
}): Promise<AiInvestigation> {
  const prompt = `You are helping a team assess whether a recurring meeting is necessary.

Meeting: "${params.meetingTitle}"
Attendees: ${params.attendeeCount}
Duration: ${params.minutesPerWeek} minutes/week
${params.goal ? `Stated goal: ${params.goal}` : ""}
${params.whyNotAsync ? `Why organizer says it cannot be async: ${params.whyNotAsync}` : ""}

Respond ONLY with valid JSON matching this shape:
{
  "summary": "1-2 sentence assessment",
  "followUpQuestions": ["question1", "question2", "question3"],
  "missingInfo": ["info1", "info2"],
  "suggestedActions": ["action1", "action2", "action3"],
  "asyncAlternative": "concrete async alternative or null",
  "confidence": "low" | "medium" | "high"
}`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.3,
    }),
  });

  if (!res.ok) {
    console.error("[AI] OpenAI request failed:", res.status);
    return MOCK_INVESTIGATION;
  }

  const data = await res.json() as {
    choices: Array<{ message: { content: string } }>;
  };

  try {
    const content = JSON.parse(data.choices[0].message.content) as Omit<
      AiInvestigation,
      "isAiGenerated"
    >;
    return { ...content, isAiGenerated: true };
  } catch {
    console.error("[AI] Failed to parse structured response — using fallback.");
    return MOCK_INVESTIGATION;
  }
}
