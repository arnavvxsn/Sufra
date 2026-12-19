import { NextResponse } from "next/server";
import { cacheStats } from "@/lib/cache";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: "Sufra (سفرة)",
    modes: {
      googlePlaces: process.env.GOOGLE_MAPS_API_KEY ? "live" : "demo",
      googleMapsJs: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ? "live" : "demo",
      claudeAi: process.env.ANTHROPIC_API_KEY ? "live" : "demo",
      supabase: process.env.NEXT_PUBLIC_SUPABASE_URL ? "configured" : "local_persistence",
    },
    cache: cacheStats(),
  });
}
