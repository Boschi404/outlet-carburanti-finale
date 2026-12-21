import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/auth/admin-session";
import { getReviewsState, saveReviews } from "@/lib/reviews/service";
import { getReviewsStore } from "@/lib/reviews/store";
import { summarizeReviews } from "@/lib/reviews/service";

const Schema = z.object({
  umbria: z.object({ count: z.number().int().min(0), average: z.number().min(0).max(5) }),
  cervi: z.object({ count: z.number().int().min(0), average: z.number().min(0).max(5) }),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Non autorizzato." }, { status: 401 });
  const state = await getReviewsState();
  return NextResponse.json({ state, summary: summarizeReviews(state), backend: getReviewsStore().backendName });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Non autorizzato." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "JSON non valido." }, { status: 400 }); }
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Parametri non validi.", details: parsed.error.flatten() }, { status: 400 });
  try {
    const state = await saveReviews(parsed.data);
    revalidatePath("/it", "layout");
    revalidatePath("/en", "layout");
    revalidatePath("/sl", "layout");
    return NextResponse.json({ ok: true, state, summary: summarizeReviews(state) });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Errore." }, { status: 400 });
  }
}
