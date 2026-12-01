import { describe, it, expect } from "vitest";
import {
  canSubmitResponse,
  canClose,
  computeResponseRate,
  computeUpdatesClosed,
  computeTimeSavedMinutes,
} from "@/domain/async-update-engine";
import type { AsyncUpdateState } from "@/domain/async-update-engine";

function makeUpdate(
  status: AsyncUpdateState["status"],
  responseCount = 0,
  expiresAt: Date | null = null
): AsyncUpdateState {
  return {
    id: "u1",
    status,
    responseCount,
    expiresAt,
  };
}

describe("canSubmitResponse", () => {
  it("allows response when open and not expired", () => {
    expect(
      canSubmitResponse(makeUpdate("open", 0, new Date(Date.now() + 86400000)), new Date())
    ).toBe(true);
  });
  it("blocks response when closed", () => {
    expect(canSubmitResponse(makeUpdate("closed", 0), new Date())).not.toBe(true);
  });
  it("blocks response when expired", () => {
    expect(
      canSubmitResponse(
        makeUpdate("open", 0, new Date(Date.now() - 1000)),
        new Date()
      )
    ).not.toBe(true);
  });
});

describe("canClose", () => {
  it("allows closing an open update", () => {
    expect(canClose(makeUpdate("open"))).toBe(true);
  });
  it("blocks closing an already closed update", () => {
    expect(canClose(makeUpdate("closed"))).not.toBe(true);
  });
});

describe("computeResponseRate", () => {
  it("returns 0 when no updates", () => {
    expect(computeResponseRate([], 5)).toBe(0);
  });
  it("caps at 100", () => {
    const updates = [
      makeUpdate("closed", 5),
      makeUpdate("closed", 5),
    ];
    expect(computeResponseRate(updates, 5)).toBe(100);
  });
});

describe("computeUpdatesClosed", () => {
  it("counts closed updates", () => {
    const updates = [
      makeUpdate("closed"),
      makeUpdate("open"),
      makeUpdate("closed"),
    ];
    expect(computeUpdatesClosed(updates)).toBe(2);
  });
});

describe("computeTimeSavedMinutes", () => {
  it("sums minutes per week", () => {
    expect(
      computeTimeSavedMinutes([{ minutesPerWeek: 60 }, { minutesPerWeek: 45 }])
    ).toBe(105);
  });
});
