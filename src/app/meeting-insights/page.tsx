import { requireServerSession } from "@/lib/server-session";
import { db, ensureDb } from "@/db";
import { meetingInsights } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import MeetingInsightsClient from "./meeting-insights-client";

interface MeetingInsightSummary {
  id: string;
  title: string;
  minutesPerWeek: number;
  attendeeCount: number;
  asyncScore: number;
  recommendation: string;
  rationale: string | null;
  isAiGenerated: number;
  status: string;
  timeSavedMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}

export default async function MeetingInsightsPage() {
  const session = await requireServerSession();
  await ensureDb();

  const list = await db
    .select({
      id: meetingInsights.id,
      title: meetingInsights.title,
      minutesPerWeek: meetingInsights.minutesPerWeek,
      attendeeCount: meetingInsights.attendeeCount,
      asyncScore: meetingInsights.asyncScore,
      recommendation: meetingInsights.recommendation,
      rationale: meetingInsights.rationale,
      isAiGenerated: meetingInsights.isAiGenerated,
      status: meetingInsights.status,
      timeSavedMinutes: meetingInsights.timeSavedMinutes,
      createdAt: meetingInsights.createdAt,
      updatedAt: meetingInsights.updatedAt,
    })
    .from(meetingInsights)
    .where(eq(meetingInsights.workspaceId, session.workspaceId))
    .orderBy(desc(meetingInsights.createdAt));

  return (
    <MeetingInsightsClient
      session={session}
      meetingInsights={list as MeetingInsightSummary[]}
    />
  );
}
