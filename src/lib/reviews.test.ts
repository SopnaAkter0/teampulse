import { describe, expect, it } from "vitest";
import { guestNameSchema, REVIEW_BODY_MAX, reviewSchema, timeAgo } from "./reviews";

describe("reviewSchema", () => {
  const body = "Really useful simulator.";

  it("accepts form values and trims the text", () => {
    expect(reviewSchema.parse({ rating: "4", body: `  ${body}  ` })).toEqual({ rating: 4, body });
  });

  it.each([undefined, "", "0", "6", "3.5", "abc"])("rejects rating %s", (rating) => {
    expect(reviewSchema.safeParse({ rating, body }).success).toBe(false);
  });

  it("rejects text that is missing, blank, too short or too long", () => {
    for (const bad of [undefined, " ".repeat(20), "Nice", "x".repeat(REVIEW_BODY_MAX + 1)]) {
      expect(reviewSchema.safeParse({ rating: "5", body: bad }).success).toBe(false);
    }
  });

  it("counts a submitted line break as one character", () => {
    const text = `${"x".repeat(REVIEW_BODY_MAX - 2)}\r\ny`;
    expect(reviewSchema.parse({ rating: "5", body: text }).body).toHaveLength(REVIEW_BODY_MAX);
  });

  it("rejects a blank guest name", () => {
    expect(guestNameSchema.safeParse("   ").success).toBe(false);
  });
});

describe("timeAgo", () => {
  const now = Date.parse("2027-01-01T12:00:00Z");

  it("uses the largest whole unit", () => {
    expect(timeAgo("2027-01-01T11:59:30Z", now)).toBe("Just now");
    expect(timeAgo("2027-01-01T11:59:00Z", now)).toBe("1 minute ago");
    expect(timeAgo("2027-01-01T09:00:00Z", now)).toBe("3 hours ago");
    expect(timeAgo("2026-12-30T12:00:00Z", now)).toBe("2 days ago");
  });

  it("treats a clock that runs behind the server as now", () => {
    expect(timeAgo("2027-01-01T12:00:10Z", now)).toBe("Just now");
  });
});
