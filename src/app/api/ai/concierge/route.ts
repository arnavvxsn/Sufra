import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { INITIAL_RESTAURANTS } from "@/lib/data/kuwait-restaurants";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      query = "",
      locale = "en",
      profile = {},
      savedIds = [],
    } = body;

    const apiKey = process.env.ANTHROPIC_API_KEY;
    const candidates = INITIAL_RESTAURANTS.map((r) => ({
      id: r.id,
      name: r.name.en,
      nameAr: r.name.ar,
      cuisine: r.cuisine,
      area: r.area.en,
      priceTier: r.priceTier,
      avgSpendKwd: r.avgSpendKwd,
      rating: r.rating,
      familySection: r.amenities.familySection,
      privateRoom: r.amenities.privateRoom,
      shishaFree: r.amenities.shishaFree,
      wheelchairAccessible: r.amenities.wheelchairAccessible,
      freeNow: r.availability.status === "free_now",
      signatureDishes: r.menu.slice(0, 3).map((m) => m.name.en),
    }));

    if (!apiKey) {
      // Smart deterministic Kuwait taste concierge when ANTHROPIC_API_KEY is not set
      const q = String(query).toLowerCase();
      const scored = candidates
        .map((c) => {
          let score = c.rating * 10;
          const reasons: string[] = [];
          if (q.includes("salmiya") || q.includes("السالمية")) {
            if (c.area.toLowerCase().includes("salmiya")) {
              score += 35;
              reasons.push(locale === "ar" ? "في قلب السالمية كما طلبت" : "Right in Salmiya as requested");
            }
          }
          if (q.includes("quiet") || q.includes("business") || q.includes("هادي") || q.includes("هادئ") || q.includes("عمل")) {
            if (c.shishaFree && c.privateRoom) {
              score += 28;
              reasons.push(locale === "ar" ? "أجواء هادئة بدون شيشة وغرف خاصة" : "Calm shisha-free vibe with private seating");
            } else if (c.shishaFree) {
              score += 15;
            }
          }
          if (q.includes("family") || q.includes("kids") || q.includes("عائل") || q.includes("أطفال")) {
            if (c.familySection) {
              score += 30;
              reasons.push(locale === "ar" ? "يضم قسم عائلات مريح" : "Dedicated family section & group tables");
            }
          }
          if (q.includes("cheap") || q.includes("budget") || q.includes("lunch") || q.includes("رخيص") || q.includes("غداء")) {
            if (c.avgSpendKwd <= 5.5) {
              score += 30;
              reasons.push(locale === "ar" ? `قيمة ممتازة (${c.avgSpendKwd.toFixed(3)} د.ك تقريباً)` : `Great value around KD ${c.avgSpendKwd.toFixed(3)}/person`);
            }
          }
          if (q.includes("coffee") || q.includes("cafe") || q.includes("قهوة")) {
            if (c.cuisine === "Specialty Coffee") {
              score += 40;
              reasons.push(locale === "ar" ? "قهوة مختصة مميزة" : "Top specialty coffee spot in Kuwait");
            }
          }
          if (Array.isArray(profile.preferredCuisines) && profile.preferredCuisines.includes(c.cuisine)) {
            score += 22;
            reasons.push(locale === "ar" ? `يطابق حبك للمطبخ ${c.cuisine}` : `Matches your love for ${c.cuisine}`);
          }
          if (savedIds.includes(c.id)) {
            score += 12;
          }
          if (c.freeNow) score += 8;

          return {
            restaurantId: c.id,
            score,
            reason:
              reasons[0] ||
              (locale === "ar"
                ? `تقييم ${c.rating} ومشهور بـ ${c.signatureDishes[0] || "أطباقه المميزة"}`
                : `Rated ${c.rating} · loved for ${c.signatureDishes[0] || "its signature plates"}`),
          };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 4);

      return NextResponse.json({
        mode: "demo",
        summary:
          locale === "ar"
            ? `أفضل الترشيحات لك بناءً على ذوقك وطلبك: "${query || "مختارات اليوم"}"`
            : `Top Kuwait picks matched to your taste${query ? ` for "${query}"` : ""}:`,
        picks: scored,
      });
    }

    const client = new Anthropic({ apiKey });
    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 700,
      messages: [
        {
          role: "user",
          content: `You are Sufra's Kuwait dine-in AI taste concierge.
Language: ${locale === "ar" ? "Arabic" : "English"}.
User query: "${query || "Recommend great dine-in spots near me"}"
User taste profile: ${JSON.stringify(profile)}
Available restaurants: ${JSON.stringify(candidates)}

Return ONLY valid JSON:
{
  "summary": "Warm 1-sentence intro in ${locale === "ar" ? "Arabic" : "English"}",
  "picks": [
    { "restaurantId": "id", "reason": "One punchy personalized line referencing their taste/query" }
  ]
}
Select 3 to 4 best matches.`,
        },
      ],
    });

    const textBlock = response.content.find((c) => c.type === "text");
    const raw = textBlock && "text" in textBlock ? textBlock.text : "{}";
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : { summary: "", picks: [] };

    return NextResponse.json({
      mode: "claude_live",
      summary: parsed.summary,
      picks: parsed.picks || [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Concierge failed" },
      { status: 500 }
    );
  }
}
