import { NextRequest, NextResponse } from "next/server";
import { getCached, setCached } from "@/lib/cache";
import { INITIAL_RESTAURANTS } from "@/lib/data/kuwait-restaurants";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = parseFloat(searchParams.get("lat") || "29.3339");
  const lng = parseFloat(searchParams.get("lng") || "48.0761");
  const radius = Math.min(parseInt(searchParams.get("radius") || "5000", 10), 15000);

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      mode: "demo",
      cached: false,
      attribution: "Kuwait demo dataset — add GOOGLE_MAPS_API_KEY in .env.local for live Google Places API (New)",
      results: INITIAL_RESTAURANTS,
    });
  }

  // Cost-saving cache key rounded to ~200m grid to reuse nearby searches
  const gridLat = lat.toFixed(3);
  const gridLng = lng.toFixed(3);
  const cacheKey = `places:nearby:${gridLat}:${gridLng}:${radius}`;
  const cached = getCached<unknown[]>(cacheKey);
  if (cached) {
    return NextResponse.json({
      mode: "google_live",
      cached: true,
      attribution: "Data via Google Places API (New)",
      results: cached,
    });
  }

  try {
    // Minimal FieldMask: only load list-view fields (saves Enterprise/Atmosphere SKU costs!)
    // Load reviews & extra photos ONLY when a user opens a restaurant detail page.
    const res = await fetch("https://places.googleapis.com/v1/places:searchNearby", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": [
          "places.id",
          "places.displayName",
          "places.formattedAddress",
          "places.location",
          "places.rating",
          "places.userRatingCount",
          "places.priceLevel",
          "places.currentOpeningHours.openNow",
          "places.primaryTypeDisplayName",
          "places.photos.name",
          "places.googleMapsUri",
        ].join(","),
      },
      body: JSON.stringify({
        includedTypes: ["restaurant", "cafe"],
        maxResultCount: 15,
        locationRestriction: {
          circle: {
            center: { latitude: lat, longitude: lng },
            radius,
          },
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { mode: "demo", error: `Google Places error (${res.status})`, details: errText, results: INITIAL_RESTAURANTS },
        { status: 200 }
      );
    }

    const data = await res.json();
    const places = data.places || [];
    // Short TTL (5 min) to respect Google Maps Terms: never store full Google data long-term
    setCached(cacheKey, places, 300);

    return NextResponse.json({
      mode: "google_live",
      cached: false,
      attribution: "Data via Google Places API (New)",
      results: places,
    });
  } catch (err) {
    return NextResponse.json(
      { mode: "demo", error: err instanceof Error ? err.message : "Network error", results: INITIAL_RESTAURANTS },
      { status: 200 }
    );
  }
}
