import { requireServerSession } from "@/lib/server-session";
import { db, ensureDb } from "@/db";
import { actions } from "@/db/schema";
import { eq } from "drizzle-orm";
import ActionsClient from "./actions-client";

type ActionsClientProps = React.ComponentProps<typeof ActionsClient>;

export default async function ActionsPage() {
  const session = await requireServerSession();
  await ensureDb();

  const list = await db
    .select()
    .from(actions)
    .where(eq(actions.workspaceId, session.workspaceId))
    .orderBy(actions.createdAt);

  return <ActionsClient session={session} actions={list as unknown as ActionsClientProps["actions"]} />;
}
