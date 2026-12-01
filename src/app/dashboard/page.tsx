import { requireServerSession } from "@/lib/server-session";
import { db, ensureDb } from "@/db";
import {
  asyncUpdates,
  decisionRequests,
  meetingInsights,
  blockers,
  integrations,
  users,
} from "@/db/schema";
import { eq, and, or, desc, sql } from "drizzle-orm";
import DashboardClient from "./dashboard-client";

export interface AsyncUpdateSummary {
  id: string;
  title: string;
  description: string;
  type: string;
  status: string;
  responseCount: number;
  expiresAt: Date | null;
  createdAt: Date;
  creatorName?: string | null;
}

export interface DecisionSummary {
  id: string;
  title: string;
  status: string;
  decisionMakerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BlockerSummary {
  id: string;
  title: string;
  priority: string;
  status: string;
  updatedAt: Date;
}

export interface MeetingInsightSummary {
  id: string;
  title: string;
  minutesPerWeek: number;
  attendeeCount: number;
  asyncScore: number;
  recommendation: string;
  status: string;
  timeSavedMinutes: number;
  isAiGenerated: number;
}

export interface IntegrationSummary {
  id: string;
  provider: string;
  status: string;
  connectedAt: Date | null;
}

export default async function DashboardPage() {
  const session = await requireServerSession();
  await ensureDb();

  const timeSavedResult = await db
    .select({ total: sql<number>`COALESCE(SUM(${meetingInsights.timeSavedMinutes}), 0)` })
    .from(meetingInsights)
    .where(
      and(
        eq(meetingInsights.workspaceId, session.workspaceId),
        or(
          eq(meetingInsights.status, "replaced"),
          eq(meetingInsights.status, "approved_for_experiment")
        )
      )
    );
  const timeSavedMinutes = Number(timeSavedResult[0]?.total ?? 0);

  const asyncUpdatesList = await db
    .select({
      id: asyncUpdates.id,
      title: asyncUpdates.title,
      description: asyncUpdates.description,
      type: asyncUpdates.type,
      status: asyncUpdates.status,
      responseCount: asyncUpdates.responseCount,
      expiresAt: asyncUpdates.expiresAt,
      createdAt: asyncUpdates.createdAt,
      creatorName: users.name,
    })
    .from(asyncUpdates)
    .leftJoin(users, eq(asyncUpdates.createdBy, users.id))
    .where(eq(asyncUpdates.workspaceId, session.workspaceId))
    .orderBy(desc(asyncUpdates.createdAt))
    .limit(5);

  const pendingDecisions = await db
    .select({
      id: decisionRequests.id,
      title: decisionRequests.title,
      status: decisionRequests.status,
      decisionMakerId: decisionRequests.decisionMakerId,
      createdAt: decisionRequests.createdAt,
      updatedAt: decisionRequests.updatedAt,
    })
    .from(decisionRequests)
    .where(
      and(
        eq(decisionRequests.workspaceId, session.workspaceId),
        eq(decisionRequests.decisionMakerId, session.sub),
        eq(decisionRequests.status, "pending")
      )
    )
    .orderBy(desc(decisionRequests.createdAt))
    .limit(5);

  const unresolvedBlockers = await db
    .select({
      id: blockers.id,
      title: blockers.title,
      priority: blockers.priority,
      status: blockers.status,
      updatedAt: blockers.updatedAt,
    })
    .from(blockers)
    .where(
      and(
        eq(blockers.workspaceId, session.workspaceId),
        or(eq(blockers.status, "open"), eq(blockers.status, "in_progress"))
      )
    )
    .orderBy(desc(blockers.updatedAt))
    .limit(5);

  const meetingInsightsList = await db
    .select({
      id: meetingInsights.id,
      title: meetingInsights.title,
      minutesPerWeek: meetingInsights.minutesPerWeek,
      attendeeCount: meetingInsights.attendeeCount,
      asyncScore: meetingInsights.asyncScore,
      recommendation: meetingInsights.recommendation,
      status: meetingInsights.status,
      timeSavedMinutes: meetingInsights.timeSavedMinutes,
      isAiGenerated: meetingInsights.isAiGenerated,
    })
    .from(meetingInsights)
    .where(eq(meetingInsights.workspaceId, session.workspaceId))
    .orderBy(desc(meetingInsights.createdAt))
    .limit(6);

  const integrationList = await db
    .select({
      id: integrations.id,
      provider: integrations.provider,
      status: integrations.status,
      connectedAt: integrations.connectedAt,
    })
    .from(integrations)
    .where(eq(integrations.workspaceId, session.workspaceId))
    .orderBy(integrations.provider);

  const openUpdatesCount = asyncUpdatesList.filter(
    (u) => u.status === "open" || u.status === "collecting"
  ).length;

  const pendingDecisionCount = pendingDecisions.length;
  const unresolvedBlockerCount = unresolvedBlockers.length;
  const replaceCandidates = meetingInsightsList.filter(
    (m) => m.recommendation === "replace" && m.status === "identified"
  ).length;

  return (
    <DashboardClient
      session={{ workspaceId: session.workspaceId, role: session.role, sub: session.sub }}
      timeSavedMinutes={timeSavedMinutes}
      asyncUpdates={asyncUpdatesList as AsyncUpdateSummary[]}
      pendingDecisions={pendingDecisions as DecisionSummary[]}
      unresolvedBlockers={unresolvedBlockers as BlockerSummary[]}
      meetingInsights={meetingInsightsList as MeetingInsightSummary[]}
      integrations={integrationList as IntegrationSummary[]}
      stats={{
        openUpdates: openUpdatesCount,
        pendingDecisions: pendingDecisionCount,
        unresolvedBlockers: unresolvedBlockerCount,
        replaceCandidates,
      }}
    />
  );
}
