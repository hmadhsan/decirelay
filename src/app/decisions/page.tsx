import { requireServerSession } from "@/lib/server-session";
import { db, ensureDb } from "@/db";
import { decisionRequests, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import DecisionsClient from "./decisions-client";

interface DecisionSummary {
  id: string;
  title: string;
  status: string;
  decisionMakerId: string;
  requestedBy: string;
  createdAt: Date;
  updatedAt: Date;
  requesterName?: string | null;
  decisionMakerName?: string | null;
}

export default async function DecisionsPage() {
  const session = await requireServerSession();
  await ensureDb();

  const list = await db
    .select({
      id: decisionRequests.id,
      title: decisionRequests.title,
      status: decisionRequests.status,
      decisionMakerId: decisionRequests.decisionMakerId,
      requestedBy: decisionRequests.requestedBy,
      createdAt: decisionRequests.createdAt,
      updatedAt: decisionRequests.updatedAt,
      requesterName: users.name,
    })
    .from(decisionRequests)
    .leftJoin(users, eq(decisionRequests.requestedBy, users.id))
    .where(eq(decisionRequests.workspaceId, session.workspaceId))
    .orderBy(desc(decisionRequests.createdAt));

  return (
    <DecisionsClient
      session={session}
      decisions={list as DecisionSummary[]}
    />
  );
}
