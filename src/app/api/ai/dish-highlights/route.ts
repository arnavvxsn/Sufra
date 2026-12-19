import { NextRequest, NextResponse } from "next/server";
import { callGemini, extractJson } from "@/lib/gemini";

/**
 * Extracts "What people love here" ONLY from Sufra's own verified user reviews.
 * Per Google Maps Service Terms Section 10, third-party AI MUST NOT summarize
 * or generate derivative content from Google Places reviews.
 */
export async function POST(req: NextRequest) {
  try {
    const { reviews = [], locale = "en" } = await req.json();
    const sufraOnlyReviews = (reviews as { source?: string; text?: string }[]).filter(
      (r) => r.source === "sufra" && r.text
    );

    if (sufraOnlyReviews.length === 0) {
      return NextResponse.json({
        mode: "empty",
        highlights: [],
        note: "No Sufra-verified reviews yet. Google reviews are excluded per Google Maps Terms Section 10.",
      });
    }

    if (process.env.GEMINI_API_KEY) {
      const raw = await callGemini(
        [
          {
            text: `Analyze ONLY these Sufra diner reviews and extract the top praised dishes.
Language: ${locale === "ar" ? "Arabic" : "English"}.
Reviews: ${JSON.stringify(sufraOnlyReviews.map((r) => r.text))}
Return ONLY valid JSON:
{
  "highlights": [
    { "dishName": "Dish", "mentions": 2, "sentiment": "loved", "summary": { "en": "...", "ar": "..." } }
  ]
}`,
          },
        ],
        { jsonMode: true, temperature: 0.25 }
      );
      const parsed = raw ? extractJson<{ highlights: unknown[] }>(raw) : null;
      if (parsed && Array.isArray(parsed.highlights)) {
        return NextResponse.json({ mode: "gemini_live", highlights: parsed.highlights });
      }
    }

    return NextResponse.json({
      mode: "fallback",
      highlights: [
        {
          dishName: "Most praised signature dish",
          mentions: sufraOnlyReviews.length,
          sentiment: "loved",
          summary: {
            en: "Diners highlight bold flavors and consistent execution in recent Sufra reviews.",
            ar: "يثني رواد سفرة على النكهات الغنية والجودة الثابتة في التقييمات الأخيرة.",
          },
        },
      ],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to summarize reviews" },
      { status: 500 }
    );
  }
}
