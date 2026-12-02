import { requireServerSession } from "@/lib/server-session";
import { db, ensureDb } from "@/db";
import { campaigns, meetings, restoreRequests, blockers, actions, auditLogs, users } from "@/db/schema";
import { eq, and, desc, or } from "drizzle-orm";
import DashboardClient from "./dashboard-client";
import type { Meeting, RestoreRequest } from "@/db/schema";
import DashboardPrototype from "./prototype/dashboard-prototype";

interface Blocker {
  id: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  ownerId: string;
  createdBy: string;
  resolvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface Action {
  id: string;
  title: string;
  description: string;
  status: string;
  ownerId: string;
  deadline: Date | null;
  completedAt: Date | null;
  verifiedAt: Date | null;
  createdAt: Date;
}

interface ActivityLog {
  id: string;
  actorId: string | null;
  entityType: string;
  entityId: string;
  action: string;
  metadata: string | null;
  createdAt: Date;
  actorName?: string | null;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ variant?: string }>;
}) {
  const session = await requireServerSession();
  await ensureDb();
  const { variant } = await searchParams;

  // If a variant is requested, render the throwaway UI prototype instead.
  if (variant) {
    const activeCampaigns = await db
      .select()
      .from(campaigns)
      .where(eq(campaigns.workspaceId, session.workspaceId));

    const activeCampaign = activeCampaigns.find((c) => c.phase !== "completed") ?? null;

    let allMeetings: Meeting[] = [];
    let pendingRequests: RestoreRequest[] = [];

    if (activeCampaign) {
      allMeetings = await db
        .select()
        .from(meetings)
        .where(eq(meetings.campaignId, activeCampaign.id));

      pendingRequests = await db
        .select()
        .from(restoreRequests)
        .where(
          and(
            eq(restoreRequests.workspaceId, session.workspaceId),
            eq(restoreRequests.status, "pending")
          )
        );
    }

    const activeBlockers = await db
      .select()
      .from(blockers)
      .where(
        and(
          eq(blockers.workspaceId, session.workspaceId),
          or(eq(blockers.status, "open"), eq(blockers.status, "in_progress"))
        )
      )
      .orderBy(desc(blockers.updatedAt))
      .limit(5);

    const resolvedBlockers = await db
      .select()
      .from(blockers)
      .where(
        and(
          eq(blockers.workspaceId, session.workspaceId),
          or(eq(blockers.status, "resolved"), eq(blockers.status, "closed"))
        )
      )
      .orderBy(desc(blockers.resolvedAt))
      .limit(5);

    const actionsRequiringAttention = await db
      .select()
      .from(actions)
      .where(
        and(
          eq(actions.workspaceId, session.workspaceId),
          eq(actions.ownerId, session.sub),
          or(eq(actions.status, "todo"), eq(actions.status, "in_progress"))
        )
      )
      .orderBy(actions.deadline)
      .limit(5);

    const recentActivity = await db
      .select({
        id: auditLogs.id,
        actorId: auditLogs.actorId,
        entityType: auditLogs.entityType,
        entityId: auditLogs.entityId,
        action: auditLogs.action,
        metadata: auditLogs.metadata,
        createdAt: auditLogs.createdAt,
        actorName: users.name,
      })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.actorId, users.id))
      .where(eq(auditLogs.workspaceId, session.workspaceId))
      .orderBy(desc(auditLogs.createdAt))
      .limit(10);

    return (
      <DashboardPrototype
        variant={variant}
        session={{ workspaceId: session.workspaceId, role: session.role, sub: session.sub }}
        campaign={activeCampaign}
        meetings={allMeetings}
        pendingRequests={pendingRequests}
        activeBlockers={activeBlockers}
        resolvedBlockers={resolvedBlockers}
        actionsRequiringAttention={actionsRequiringAttention}
        recentActivity={recentActivity}
      />
    );
  }

  const activeCampaigns = await db
    .select()
    .from(campaigns)
    .where(eq(campaigns.workspaceId, session.workspaceId));

  const activeCampaign = activeCampaigns.find((c) => c.phase !== "completed") ?? null;

  let allMeetings: Meeting[] = [];
  let pendingRequests: RestoreRequest[] = [];

  if (activeCampaign) {
    allMeetings = await db
      .select()
      .from(meetings)
      .where(eq(meetings.campaignId, activeCampaign.id));

    pendingRequests = await db
      .select()
      .from(restoreRequests)
      .where(
        and(
          eq(restoreRequests.workspaceId, session.workspaceId),
          eq(restoreRequests.status, "pending")
        )
      );
  }

  const activeBlockers = await db
    .select()
    .from(blockers)
    .where(
      and(
        eq(blockers.workspaceId, session.workspaceId),
        or(eq(blockers.status, "open"), eq(blockers.status, "in_progress"))
      )
    )
    .orderBy(desc(blockers.updatedAt))
    .limit(5);

  const resolvedBlockers = await db
    .select()
    .from(blockers)
    .where(
      and(
        eq(blockers.workspaceId, session.workspaceId),
        or(eq(blockers.status, "resolved"), eq(blockers.status, "closed"))
      )
    )
    .orderBy(desc(blockers.resolvedAt))
    .limit(5);

  const actionsRequiringAttention = await db
    .select()
    .from(actions)
    .where(
      and(
        eq(actions.workspaceId, session.workspaceId),
        eq(actions.ownerId, session.sub),
        or(eq(actions.status, "todo"), eq(actions.status, "in_progress"))
      )
    )
    .orderBy(actions.deadline)
    .limit(5);

  const recentActivity = await db
    .select({
      id: auditLogs.id,
      actorId: auditLogs.actorId,
      entityType: auditLogs.entityType,
      entityId: auditLogs.entityId,
      action: auditLogs.action,
      metadata: auditLogs.metadata,
      createdAt: auditLogs.createdAt,
      actorName: users.name,
    })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.actorId, users.id))
    .where(eq(auditLogs.workspaceId, session.workspaceId))
    .orderBy(desc(auditLogs.createdAt))
    .limit(10);

  return (
    <DashboardClient
      session={{ workspaceId: session.workspaceId, role: session.role, sub: session.sub }}
      campaign={activeCampaign}
      meetings={allMeetings}
      pendingRequests={pendingRequests}
      activeBlockers={activeBlockers}
      resolvedBlockers={resolvedBlockers}
      actionsRequiringAttention={actionsRequiringAttention}
      recentActivity={recentActivity}
    />
  );
}
