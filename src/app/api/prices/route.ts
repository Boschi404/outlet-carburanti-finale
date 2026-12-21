import { NextResponse } from "next/server";
import { getPublicPrices } from "@/lib/prices/service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const prices = await getPublicPrices();
    return NextResponse.json(prices, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to load fuel prices",
      },
      { status: 500 }
    );
  }
}
