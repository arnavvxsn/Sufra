import { NextResponse } from "next/server";
import { cacheStats } from "@/lib/cache";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: "Sufra (سفرة)",
    modes: {
      googlePlaces: process.env.GOOGLE_MAPS_API_KEY ? "live" : "catalog",
      googleMapsJs: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ? "live" : "catalog",
      geminiAi: process.env.GEMINI_API_KEY ? "live" : "demo",
      firebaseAuth: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? "live" : "demo",
      supabase: process.env.NEXT_PUBLIC_SUPABASE_URL ? "configured" : "local_persistence",
    },
    cache: cacheStats(),
  });
}
