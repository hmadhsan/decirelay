import { describe, it, expect, beforeEach, beforeAll } from "vitest";
import { db, ensureDb } from "@/db";
import { workspaces, users, blockers, blockerComments, actions } from "@/db/schema";
import { eq, and, lt } from "drizzle-orm";

beforeAll(async () => {
  await ensureDb();
});

function makeId() {
  return crypto.randomUUID();
}

async function seedWorkspace() {
  const wsId = makeId();
  await db.insert(workspaces).values({ id: wsId, name: "Test Workspace", slug: `test-ws-${wsId.slice(0, 6)}` });
  return wsId;
}

async function seedUser(workspaceId: string, role: "lead" | "member" = "member") {
  const userId = makeId();
  await db.insert(users).values({
    id: userId,
    workspaceId,
    email: `user-${userId.slice(0, 6)}@example.com`,
    name: "Test User",
    passwordHash: "hash",
    role,
  });
  return userId;
}

describe("Blocker domain operations", () => {
  let wsId: string;
  let leadId: string;
  let memberId: string;

  beforeEach(async () => {
    wsId = await seedWorkspace();
    leadId = await seedUser(wsId, "lead");
    memberId = await seedUser(wsId, "member");
  });

  it("creates a blocker with default status open", async () => {
    const blockerId = makeId();
    await db.insert(blockers).values({
      id: blockerId,
      workspaceId: wsId,
      title: "API rate limiting",
      description: "Third-party API is rate limiting our requests, causing timeouts.",
      priority: "high",
      status: "open",
      ownerId: memberId,
      createdBy: leadId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const [blocker] = await db.select().from(blockers).where(eq(blockers.id, blockerId));
    expect(blocker).toBeDefined();
    expect(blocker.status).toBe("open");
    expect(blocker.priority).toBe("high");
    expect(blocker.workspaceId).toBe(wsId);
  });

  it("transitions blocker from open to resolved", async () => {
    const blockerId = makeId();
    await db.insert(blockers).values({
      id: blockerId,
      workspaceId: wsId,
      title: "Test blocker",
      description: "Test description",
      priority: "medium",
      status: "open",
      ownerId: memberId,
      createdBy: leadId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await db.update(blockers).set({ status: "resolved", resolvedAt: new Date(), updatedAt: new Date() }).where(eq(blockers.id, blockerId));

    const [blocker] = await db.select().from(blockers).where(eq(blockers.id, blockerId));
    expect(blocker.status).toBe("resolved");
    expect(blocker.resolvedAt).not.toBeNull();
  });

  it("enforces workspace isolation - cannot see another workspace's blockers", async () => {
    const otherWsId = await seedWorkspace();
    const otherUserId = await seedUser(otherWsId);

    const blockerId = makeId();
    await db.insert(blockers).values({
      id: blockerId,
      workspaceId: wsId,
      title: "Workspace A blocker",
      description: "Desc",
      priority: "low",
      status: "open",
      ownerId: leadId,
      createdBy: leadId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const otherBlockerId = makeId();
    await db.insert(blockers).values({
      id: otherBlockerId,
      workspaceId: otherWsId,
      title: "Workspace B blocker",
      description: "Desc",
      priority: "low",
      status: "open",
      ownerId: otherUserId,
      createdBy: otherUserId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const wsABlockers = await db.select().from(blockers).where(eq(blockers.workspaceId, wsId));
    const wsBBlockers = await db.select().from(blockers).where(eq(blockers.workspaceId, otherWsId));

    expect(wsABlockers).toHaveLength(1);
    expect(wsBBlockers).toHaveLength(1);
    expect(wsABlockers[0].title).toBe("Workspace A blocker");
    expect(wsBBlockers[0].title).toBe("Workspace B blocker");
  });

  it("adds comments to a blocker", async () => {
    const blockerId = makeId();
    await db.insert(blockers).values({
      id: blockerId,
      workspaceId: wsId,
      title: "Test blocker",
      description: "Desc",
      priority: "medium",
      status: "open",
      ownerId: memberId,
      createdBy: leadId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const commentId = makeId();
    await db.insert(blockerComments).values({
      id: commentId,
      blockerId,
      workspaceId: wsId,
      authorId: leadId,
      content: "This is a comment on the blocker.",
      createdAt: new Date(),
    });

    const comments = await db
      .select()
      .from(blockerComments)
      .where(and(eq(blockerComments.blockerId, blockerId), eq(blockerComments.workspaceId, wsId)));

    expect(comments).toHaveLength(1);
    expect(comments[0].content).toBe("This is a comment on the blocker.");
    expect(comments[0].authorId).toBe(leadId);
  });
});

describe("Action domain operations", () => {
  let wsId: string;
  let ownerId: string;

  beforeEach(async () => {
    wsId = await seedWorkspace();
    ownerId = await seedUser(wsId, "member");
  });

  it("creates an action linked to a blocker", async () => {
    const blockerId = makeId();
    await db.insert(blockers).values({
      id: blockerId,
      workspaceId: wsId,
      title: "Source blocker",
      description: "Desc",
      priority: "medium",
      status: "open",
      ownerId,
      createdBy: ownerId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const actionId = makeId();
    await db.insert(actions).values({
      id: actionId,
      workspaceId: wsId,
      title: "Fix API rate limiting",
      description: "Implement exponential backoff for API calls.",
      ownerId,
      status: "todo",
      sourceType: "blocker",
      sourceId: blockerId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const [action] = await db.select().from(actions).where(eq(actions.id, actionId));
    expect(action).toBeDefined();
    expect(action.status).toBe("todo");
    expect(action.sourceType).toBe("blocker");
    expect(action.sourceId).toBe(blockerId);
  });

  it("transitions action from todo to verified", async () => {
    const actionId = makeId();
    await db.insert(actions).values({
      id: actionId,
      workspaceId: wsId,
      title: "Test action",
      description: "Desc",
      ownerId,
      status: "todo",
      sourceType: "blocker",
      sourceId: makeId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await db.update(actions).set({ status: "in_progress", updatedAt: new Date() }).where(eq(actions.id, actionId));
    await db.update(actions).set({ status: "completed", completedAt: new Date(), updatedAt: new Date() }).where(eq(actions.id, actionId));
    await db.update(actions).set({ status: "verified", verifiedBy: ownerId, verifiedAt: new Date(), updatedAt: new Date() }).where(eq(actions.id, actionId));

    const [action] = await db.select().from(actions).where(eq(actions.id, actionId));
    expect(action.status).toBe("verified");
    expect(action.verifiedBy).toBe(ownerId);
    expect(action.verifiedAt).not.toBeNull();
  });

  it("identifies overdue actions", async () => {
    const pastDate = new Date(Date.now() - 86400000);
    const futureDate = new Date(Date.now() + 86400000);

    await db.insert(actions).values({
      id: makeId(),
      workspaceId: wsId,
      title: "Overdue action",
      description: "Desc",
      ownerId,
      status: "todo",
      deadline: pastDate,
      sourceType: "blocker",
      sourceId: makeId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await db.insert(actions).values({
      id: makeId(),
      workspaceId: wsId,
      title: "Future action",
      description: "Desc",
      ownerId,
      status: "todo",
      deadline: futureDate,
      sourceType: "blocker",
      sourceId: makeId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const overdue = await db
      .select()
      .from(actions)
      .where(
        and(
          eq(actions.workspaceId, wsId),
          lt(actions.deadline, new Date())
        )
      );

    expect(overdue.length).toBe(1);
    expect(overdue[0].title).toBe("Overdue action");
  });
});
