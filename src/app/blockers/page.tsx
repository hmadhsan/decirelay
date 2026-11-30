import { requireServerSession } from "@/lib/server-session";
import { db, ensureDb } from "@/db";
import { blockers } from "@/db/schema";
import { eq } from "drizzle-orm";
import BlockersClient from "./blockers-client";

type BlockersClientProps = React.ComponentProps<typeof BlockersClient>;

export default async function BlockersPage() {
  const session = await requireServerSession();
  await ensureDb();

  const list = await db
    .select()
    .from(blockers)
    .where(eq(blockers.workspaceId, session.workspaceId))
    .orderBy(blockers.updatedAt);

  return <BlockersClient session={session} blockers={list as unknown as BlockersClientProps["blockers"]} />;
}
