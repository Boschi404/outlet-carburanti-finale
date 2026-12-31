import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/auth/admin-session";
import {
  getPriceStateWithRevalidate,
  getPublicPrices,
  refreshPricesFromProvider,
  updateFuelOverride,
} from "@/lib/prices/service";
import type { PriceProvider } from "@/lib/prices/types";

const AdminActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("update"),
    fuel: z.enum(["petrol", "diesel"]),
    mode: z.enum(["auto", "manual"]),
    manualPrice: z.number().nullable().optional(),
  }),
  z.object({
    action: z.literal("refresh"),
  }),
  z.object({
    action: z.literal("simulate_failure"),
  }),
]);

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorizzato." }, { status: 401 });
  }

  const { state, storeBackend } = await getPriceStateWithRevalidate();
  const effective = await getPublicPrices();

  return NextResponse.json({ state, effective, storeBackend });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorizzato." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON non valido." }, { status: 400 });
  }

  const parsed = AdminActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Parametri non validi.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    let state;
    if (parsed.data.action === "update") {
      state = await updateFuelOverride({
        fuel: parsed.data.fuel,
        mode: parsed.data.mode,
        manualPrice: parsed.data.manualPrice,
      });
    } else if (parsed.data.action === "refresh") {
      state = await refreshPricesFromProvider({ forceFresh: true });
    } else {
      const failingProvider: PriceProvider = {
        name: "mimit-simulated-failure",
        async fetchLatestPrices() {
          throw new Error(
            "Test stale-while-error: risposta simulata non raggiungibile da MIMIT"
          );
        },
      };
      state = await refreshPricesFromProvider({ provider: failingProvider });
    }

    revalidatePath("/[locale]", "page");
    revalidatePath("/it");
    revalidatePath("/en");
    revalidatePath("/sl");

    const effective = await getPublicPrices();
    return NextResponse.json({ ok: true, state, effective });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Errore aggiornamento." },
      { status: 400 }
    );
  }
}
