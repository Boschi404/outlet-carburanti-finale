import { getEventsStore } from "./store";
import { EVENT_TYPES, type EventType, type OpeningEvent } from "./types";

export const EVENT_WINDOW_DAYS = 30;

export async function getAllEvents(): Promise<OpeningEvent[]> {
  const state = await getEventsStore().read();
  return [...state.events].sort((a, b) => a.startIso.localeCompare(b.startIso));
}

export async function getUpcomingEvents(now = new Date()): Promise<OpeningEvent[]> {
  const events = await getAllEvents();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start.getTime() + EVENT_WINDOW_DAYS * 24 * 60 * 60 * 1000);
  return events.filter((event) => {
    const eventEnd = new Date(event.endIso);
    const eventStart = new Date(event.startIso);
    return eventEnd >= start && eventStart <= end;
  });
}

export async function saveEvent(input: {
  startIso: string;
  endIso: string;
  type: string;
  message: string;
}): Promise<OpeningEvent[]> {
  if (!EVENT_TYPES.includes(input.type as EventType)) {
    throw new Error("Tipo di evento non valido.");
  }
  if (!input.message.trim()) throw new Error("Inserire un messaggio.");
  const start = new Date(input.startIso);
  const end = new Date(input.endIso);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    throw new Error("Intervallo data/ora non valido.");
  }

  const store = getEventsStore();
  const state = await store.read();
  const event: OpeningEvent = {
    id: globalThis.crypto?.randomUUID?.() ?? `evt-${Date.now()}`,
    startIso: start.toISOString(),
    endIso: end.toISOString(),
    type: input.type as EventType,
    message: input.message.trim().slice(0, 500),
    createdAtIso: new Date().toISOString(),
  };
  await store.write({ events: [...state.events, event] });
  return getAllEvents();
}

export async function deleteEvent(id: string): Promise<OpeningEvent[]> {
  const store = getEventsStore();
  const state = await store.read();
  await store.write({ events: state.events.filter((e) => e.id !== id) });
  return getAllEvents();
}
