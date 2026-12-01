/**
 * MeetingIntelligenceEngine — Pure domain logic.
 * Zero framework, DB, or HTTP imports.
 * Scores meetings by async-replaceability and computes time saved.
 * All scores are AI-generated recommendations — humans make the final call.
 */

export type MeetingRecommendation = "replace" | "shorten" | "keep";
export type MeetingInsightStatus =
  | "identified"
  | "approved_for_experiment"
  | "replaced"
  | "kept"
  | "rejected";

export interface MeetingInsightState {
  id: string;
  title: string;
  minutesPerWeek: number;
  attendeeCount: number;
  asyncScore: number; // 0-100
  recommendation: MeetingRecommendation;
  status: MeetingInsightStatus;
  timeSavedMinutes: number;
  isAiGenerated: boolean;
}

export function computeAsyncScore(params: {
  minutesPerWeek: number;
  attendeeCount: number;
  hasClearAgenda: boolean;
  producesDecisions: boolean;
  recurring: boolean;
}): number {
  let score = 0;

  // More attendees = harder to justify real-time = higher async score
  if (params.attendeeCount >= 5) score += 25;
  else if (params.attendeeCount >= 3) score += 15;
  else score += 5;

  // Longer meetings = higher async score
  if (params.minutesPerWeek >= 120) score += 25;
  else if (params.minutesPerWeek >= 60) score += 15;
  else if (params.minutesPerWeek >= 30) score += 10;
  else score += 5;

  // No clear agenda = higher async score
  if (!params.hasClearAgenda) score += 20;
  else score += 5;

  // No decisions produced = higher async score
  if (!params.producesDecisions) score += 20;
  else score += 5;

  // Recurring = higher async score
  if (params.recurring) score += 10;
  else score += 2;

  return Math.min(100, score);
}

export function recommendFromScore(score: number): MeetingRecommendation {
  if (score >= 70) return "replace";
  if (score >= 40) return "shorten";
  return "keep";
}

export function computeTimeSavedPerWeek(
  insights: MeetingInsightState[]
): number {
  return insights.reduce((sum, m) => {
    if (
      m.status === "replaced" ||
      m.status === "approved_for_experiment"
    ) {
      return sum + m.minutesPerWeek;
    }
    return sum;
  }, 0);
}

export function countByStatus(
  insights: MeetingInsightState[]
): Record<MeetingInsightStatus, number> {
  return insights.reduce(
    (acc, m) => {
      acc[m.status] = (acc[m.status] ?? 0) + 1;
      return acc;
    },
    {
      identified: 0,
      approved_for_experiment: 0,
      replaced: 0,
      kept: 0,
      rejected: 0,
    } as Record<MeetingInsightStatus, number>
  );
}

export function countReplaceCandidates(insights: MeetingInsightState[]): number {
  return insights.filter(
    (m) => m.recommendation === "replace" && m.status === "identified"
  ).length;
}
