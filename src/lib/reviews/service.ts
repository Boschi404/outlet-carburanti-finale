import { getReviewsStore } from "./store";
import { EMPTY_REVIEWS, type ReviewsState, type ReviewsSummary, type StationReview } from "./types";

export async function getReviewsState(): Promise<ReviewsState> {
  try { return await getReviewsStore().read(); }
  catch { return { ...EMPTY_REVIEWS }; }
}

export function summarizeReviews(state: ReviewsState): ReviewsSummary {
  const total = Math.max(0, state.umbria.count || 0) + Math.max(0, state.cervi.count || 0);
  const weighted =
    state.umbria.average * Math.max(0, state.umbria.count || 0) +
    state.cervi.average * Math.max(0, state.cervi.count || 0);
  return {
    total,
    weightedAverage: total > 0 ? Number((weighted / total).toFixed(2)) : null,
    state,
  };
}

export async function getPublicReviews(): Promise<ReviewsSummary> {
  return summarizeReviews(await getReviewsState());
}

export async function saveReviews(input: {
  umbria: StationReview;
  cervi: StationReview;
}): Promise<ReviewsState> {
  for (const value of [input.umbria, input.cervi]) {
    if (!Number.isInteger(value.count) || value.count < 0 || value.count > 100000) {
      throw new Error("Numero di recensioni non valido.");
    }
    if (!Number.isFinite(value.average) || value.average < 0 || value.average > 5) {
      throw new Error("Media stelle non valida.");
    }
  }
  const state: ReviewsState = {
    umbria: { count: input.umbria.count, average: Number(input.umbria.average.toFixed(2)) },
    cervi: { count: input.cervi.count, average: Number(input.cervi.average.toFixed(2)) },
    updatedAtIso: new Date().toISOString(),
  };
  await getReviewsStore().write(state);
  return state;
}
