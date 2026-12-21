export interface StationReview {
  count: number;
  average: number;
}

export interface ReviewsState {
  umbria: StationReview;
  cervi: StationReview;
  updatedAtIso: string | null;
}

export const EMPTY_REVIEWS: ReviewsState = {
  umbria: { count: 0, average: 0 },
  cervi: { count: 0, average: 0 },
  updatedAtIso: null,
};

export interface ReviewsSummary {
  total: number;
  weightedAverage: number | null;
  state: ReviewsState;
}
