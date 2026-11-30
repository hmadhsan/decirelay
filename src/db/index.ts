import { randomUUID } from "crypto";
import { db, initDb } from "./client";
import { auditLogs } from "./schema";

// Initialize DB tables on first import (server-side only)
let dbReady: Promise<void> | null = null;
export function ensureDb(): Promise<void> {
  if (!dbReady) dbReady = initDb();
  return dbReady;
}

export { db };

export function newId(): string {
  return randomUUID();
}

export async function writeAudit(params: {
  workspaceId: string;
  actorId?: string;
  entityType: string;
  entityId: string;
  action: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  await ensureDb();
  await db.insert(auditLogs).values({
    id: newId(),
    workspaceId: params.workspaceId,
    actorId: params.actorId ?? null,
    entityType: params.entityType,
    entityId: params.entityId,
    action: params.action,
    metadata: params.metadata ? JSON.stringify(params.metadata) : undefined,
  });
}
