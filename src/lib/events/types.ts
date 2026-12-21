export const EVENT_TYPES = ["early_close", "half_day", "gates_closed", "special_hours"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export interface OpeningEvent {
  id: string;
  startIso: string;
  endIso: string;
  type: EventType;
  message: string;
  createdAtIso: string;
}

export interface PersistedEventsState {
  events: OpeningEvent[];
}

export function createInitialEventsState(): PersistedEventsState {
  return { events: [] };
}
