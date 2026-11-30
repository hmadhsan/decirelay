import { requireServerSession } from "@/lib/server-session";
import { db, ensureDb } from "@/db";
import { blockers, blockerComments, actions, users } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import BlockerDetailClient from "./blocker-detail-client";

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
  ownerName?: string | null;
}

interface Comment {
  id: string;
  content: string;
  authorId: string;
  createdAt: Date;
  authorName?: string | null;
}

interface Action {
  id: string;
  title: string;
  description: string;
  status: string;
  ownerId: string;
  deadline: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  ownerName?: string | null;
}

export default async function BlockerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireServerSession();
  await ensureDb();
  const { id } = await params;

  const [blocker] = await db
    .select({
      id: blockers.id,
      title: blockers.title,
      description: blockers.description,
      priority: blockers.priority,
      status: blockers.status,
      ownerId: blockers.ownerId,
      createdBy: blockers.createdBy,
      resolvedAt: blockers.resolvedAt,
      createdAt: blockers.createdAt,
      updatedAt: blockers.updatedAt,
      ownerName: users.name,
    })
    .from(blockers)
    .leftJoin(users, eq(blockers.ownerId, users.id))
    .where(and(eq(blockers.id, id), eq(blockers.workspaceId, session.workspaceId)))
    .limit(1);

  if (!blocker) {
    return new Response("Not found", { status: 404 });
  }

  const comments = await db
    .select({
      id: blockerComments.id,
      content: blockerComments.content,
      authorId: blockerComments.authorId,
      createdAt: blockerComments.createdAt,
      authorName: users.name,
    })
    .from(blockerComments)
    .leftJoin(users, eq(blockerComments.authorId, users.id))
    .where(
      and(
        eq(blockerComments.blockerId, id),
        eq(blockerComments.workspaceId, session.workspaceId)
      )
    )
    .orderBy(blockerComments.createdAt);

  const relatedActions = await db
    .select({
      id: actions.id,
      title: actions.title,
      description: actions.description,
      status: actions.status,
      ownerId: actions.ownerId,
      deadline: actions.deadline,
      completedAt: actions.completedAt,
      createdAt: actions.createdAt,
      ownerName: users.name,
    })
    .from(actions)
    .leftJoin(users, eq(actions.ownerId, users.id))
    .where(
      and(
        eq(actions.sourceType, "blocker"),
        eq(actions.sourceId, id),
        eq(actions.workspaceId, session.workspaceId)
      )
    )
    .orderBy(actions.createdAt);

  return (
    <BlockerDetailClient
      session={session}
      blocker={blocker as Blocker}
      comments={comments as Comment[]}
      relatedActions={relatedActions as Action[]}
    />
  );
}
