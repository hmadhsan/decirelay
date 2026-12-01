import { requireServerSession } from "@/lib/server-session";
import { db, ensureDb } from "@/db";
import { asyncUpdates, updateSubmissions, users } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import AsyncUpdateClient from "./async-update-client";

interface Submission {
  id: string;
  content: string;
  userId: string;
  aiProcessed: number;
  submittedAt: Date;
  userName?: string | null;
  userEmail?: string | null;
}

export default async function AsyncUpdatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireServerSession();
  await ensureDb();
  const { id } = await params;

  const [update] = await db
    .select({
      id: asyncUpdates.id,
      title: asyncUpdates.title,
      description: asyncUpdates.description,
      type: asyncUpdates.type,
      status: asyncUpdates.status,
      responseCount: asyncUpdates.responseCount,
      aiSummary: asyncUpdates.aiSummary,
      expiresAt: asyncUpdates.expiresAt,
      createdAt: asyncUpdates.createdAt,
      updatedAt: asyncUpdates.updatedAt,
      createdBy: asyncUpdates.createdBy,
      creatorName: users.name,
    })
    .from(asyncUpdates)
    .leftJoin(users, eq(asyncUpdates.createdBy, users.id))
    .where(
      and(
        eq(asyncUpdates.id, id),
        eq(asyncUpdates.workspaceId, session.workspaceId)
      )
    )
    .limit(1);

  if (!update) {
    return new Response("Not found", { status: 404 });
  }

  const submissions = await db
    .select({
      id: updateSubmissions.id,
      content: updateSubmissions.content,
      userId: updateSubmissions.userId,
      aiProcessed: updateSubmissions.aiProcessed,
      aiFollowUpQuestions: updateSubmissions.aiFollowUpQuestions,
      submittedAt: updateSubmissions.submittedAt,
      createdAt: updateSubmissions.createdAt,
      userName: users.name,
      userEmail: users.email,
    })
    .from(updateSubmissions)
    .leftJoin(users, eq(updateSubmissions.userId, users.id))
    .where(
      and(
        eq(updateSubmissions.asyncUpdateId, id),
        eq(updateSubmissions.workspaceId, session.workspaceId)
      )
    )
    .orderBy(desc(updateSubmissions.submittedAt));

  return (
    <AsyncUpdateClient
      session={session}
      update={{
        id: update.id,
        title: update.title,
        description: update.description,
        type: update.type,
        status: update.status,
        responseCount: update.responseCount,
        aiSummary: update.aiSummary,
        expiresAt: update.expiresAt ? new Date(update.expiresAt) : null,
        createdAt: new Date(update.createdAt),
        updatedAt: new Date(update.updatedAt),
        createdBy: update.createdBy,
        creatorName: update.creatorName,
      }}
      submissions={submissions as Submission[]}
    />
  );
}
