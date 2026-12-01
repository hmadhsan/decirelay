/**
 * AsyncUpdateEngine — Pure domain logic.
 * Zero framework, DB, or HTTP imports.
 * Models the async update lifecycle: open → collecting → closed.
 */

export type AsyncUpdateStatus = "open" | "collecting" | "closed";

export interface AsyncUpdateState {
  id: string;
  status: AsyncUpdateStatus;
  responseCount: number;
  expiresAt: Date | null;
}

export interface CanStartResult {
  ok: true;
  message: string;
}

export function canSubmitResponse(
  update: AsyncUpdateState,
  now: Date
): true | string {
  if (update.status === "closed")
    return "This async update is closed and no longer accepting responses.";
  if (update.expiresAt !== null && update.expiresAt <= now)
    return "This async update has expired.";
  return true;
}

export function canClose(update: AsyncUpdateState): true | string {
  if (update.status === "closed")
    return "This async update is already closed.";
  return true;
}

export function computeResponseRate(
  updates: AsyncUpdateState[],
  teamSize: number
): number {
  if (teamSize <= 0 || updates.length === 0) return 0;
  const totalExpected = updates.length * teamSize;
  const totalReceived = updates.reduce((sum, u) => sum + u.responseCount, 0);
  return Math.min(100, Math.round((totalReceived / totalExpected) * 100));
}

export function computeUpdatesClosed(updates: AsyncUpdateState[]): number {
  return updates.filter((u) => u.status === "closed").length;
}

export function computeTimeSavedMinutes(
  meetingsReplaced: { minutesPerWeek: number }[]
): number {
  return meetingsReplaced.reduce(
    (sum, m) => sum + m.minutesPerWeek,
    0
  );
}
