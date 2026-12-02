import { beforeEach, describe, expect, it } from "vitest";
import { checkRateLimit, resetRateLimitsForTest } from "@/lib/rateLimit";

describe("per-user sliding-window rate limiter", () => {
  beforeEach(() => {
    resetRateLimitsForTest();
  });

  it("allows requests up to the limit and blocks excess requests until window expires", () => {
    const t0 = 1_000_000;
    for (let i = 0; i < 3; i++) {
      const res = checkRateLimit("user-1", 3, 60_000, t0 + i * 100);
      expect(res.allowed).toBe(true);
    }

    const blocked = checkRateLimit("user-1", 3, 60_000, t0 + 500);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // Separate user has independent quota
    const otherUser = checkRateLimit("user-2", 3, 60_000, t0 + 500);
    expect(otherUser.allowed).toBe(true);

    // After window passes, user-1 can ask again
    const afterWindow = checkRateLimit("user-1", 3, 60_000, t0 + 61_000);
    expect(afterWindow.allowed).toBe(true);
  });
});
