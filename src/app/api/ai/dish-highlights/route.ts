import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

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

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        mode: "demo",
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
    }

    const client = new Anthropic({ apiKey });
    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 500,
      messages: [
        {
          role: "user",
          content: `Analyze ONLY these Sufra diner reviews and extract the top praised dishes.
Language: ${locale === "ar" ? "Arabic" : "English"}.
Reviews: ${JSON.stringify(sufraOnlyReviews.map((r) => r.text))}
Return ONLY JSON:
{
  "highlights": [
    { "dishName": "Dish", "mentions": 2, "sentiment": "loved", "summary": { "en": "...", "ar": "..." } }
  ]
}`,
        },
      ],
    });

    const textBlock = response.content.find((c) => c.type === "text");
    const raw = textBlock && "text" in textBlock ? textBlock.text : "{}";
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : { highlights: [] };
    return NextResponse.json({ mode: "claude_live", highlights: parsed.highlights || [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to summarize reviews" },
      { status: 500 }
    );
  }
}
