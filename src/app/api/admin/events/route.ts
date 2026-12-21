import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/auth/admin-session";
import { deleteEvent, getAllEvents, saveEvent } from "@/lib/events/service";
import { getEventsStore } from "@/lib/events/store";
import { romeLocalToIso } from "@/lib/events/time";
import { EVENT_TYPES } from "@/lib/events/types";

const CreateSchema = z.object({
  action: z.literal("create"),
  startLocal: z.string().min(16),
  endLocal: z.string().min(16),
  type: z.enum(EVENT_TYPES),
  message: z.string().min(1).max(500),
});
const DeleteSchema = z.object({ action: z.literal("delete"), id: z.string().min(1) });
const BodySchema = z.discriminatedUnion("action", [CreateSchema, DeleteSchema]);

async function guard() {
  return (await isAdminAuthenticated()) ? null : NextResponse.json({ error: "Non autorizzato." }, { status: 401 });
}

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  return NextResponse.json({ events: await getAllEvents(), backend: getEventsStore().backendName });
}

export async function POST(request: Request) {
  const denied = await guard();
  if (denied) return denied;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "JSON non valido." }, { status: 400 }); }
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Parametri non validi.", details: parsed.error.flatten() }, { status: 400 });
  try {
    let events;
    if (parsed.data.action === "create") {
      events = await saveEvent({
        startIso: romeLocalToIso(parsed.data.startLocal),
        endIso: romeLocalToIso(parsed.data.endLocal),
        type: parsed.data.type,
        message: parsed.data.message,
      });
    } else {
      events = await deleteEvent(parsed.data.id);
    }
    revalidatePath("/it", "layout");
    revalidatePath("/en", "layout");
    revalidatePath("/sl", "layout");
    return NextResponse.json({ ok: true, events });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Errore." }, { status: 400 });
  }
}
