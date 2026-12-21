import { describe, expect, it } from "vitest";
import { summarizeReviews } from "./service";
import { EMPTY_REVIEWS } from "./types";

describe("summarizeReviews", () => {
  it("returns no average when there are no reviews", () => {
    const summary = summarizeReviews(EMPTY_REVIEWS);
    expect(summary.total).toBe(0);
    expect(summary.weightedAverage).toBeNull();
  });

  it("computes the weighted average across the two stations", () => {
    const summary = summarizeReviews({
      umbria: { count: 10, average: 4 },
      cervi: { count: 30, average: 5 },
      updatedAtIso: null,
    });
    expect(summary.total).toBe(40);
    expect(summary.weightedAverage).toBe(4.75);
  });
});
