import { requireServerSession } from "@/lib/server-session";
import { db, ensureDb } from "@/db";
import { decisionRequests, users } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import DecisionDetailClient from "./decision-detail-client";

export default async function DecisionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireServerSession();
  await ensureDb();
  const { id } = await params;

  const [decision] = await db
    .select({
      id: decisionRequests.id,
      title: decisionRequests.title,
      description: decisionRequests.description,
      options: decisionRequests.options,
      recommendedOption: decisionRequests.recommendedOption,
      context: decisionRequests.context,
      status: decisionRequests.status,
      requestedBy: decisionRequests.requestedBy,
      decisionMakerId: decisionRequests.decisionMakerId,
      reviewReason: decisionRequests.reviewReason,
      reviewedBy: decisionRequests.reviewedBy,
      reviewedAt: decisionRequests.reviewedAt,
      createdAt: decisionRequests.createdAt,
      updatedAt: decisionRequests.updatedAt,
      requesterName: users.name,
    })
    .from(decisionRequests)
    .leftJoin(users, eq(decisionRequests.requestedBy, users.id))
    .where(
      and(
        eq(decisionRequests.id, id),
        eq(decisionRequests.workspaceId, session.workspaceId)
      )
    )
    .limit(1);

  if (!decision) {
    return new Response("Not found", { status: 404 });
  }

  return (
    <DecisionDetailClient
      session={session}
      decision={{
        id: decision.id,
        title: decision.title,
        description: decision.description,
        options: decision.options,
        recommendedOption: decision.recommendedOption,
        context: decision.context,
        status: decision.status,
        requestedBy: decision.requestedBy,
        decisionMakerId: decision.decisionMakerId,
        reviewReason: decision.reviewReason,
        reviewedBy: decision.reviewedBy,
        reviewedAt: decision.reviewedAt ? new Date(decision.reviewedAt) : null,
        createdAt: new Date(decision.createdAt),
        updatedAt: new Date(decision.updatedAt),
        requesterName: decision.requesterName,
      }}
    />
  );
}
