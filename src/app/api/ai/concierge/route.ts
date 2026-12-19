import { NextRequest, NextResponse } from "next/server";
import { callGemini, extractJson } from "@/lib/gemini";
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

    const candidates = INITIAL_RESTAURANTS.map((r) => ({
      id: r.id,
      name: r.name.en,
      nameAr: r.name.ar,
      cuisine: r.cuisine,
      area: r.area.en,
      governorate: r.governorate,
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

    const hasGemini = Boolean(process.env.GEMINI_API_KEY);
    if (hasGemini) {
      const prompt = `You are Sufra's Kuwait dine-in AI taste concierge.
Language: ${locale === "ar" ? "Arabic" : "English"}.
User query: "${query || "Recommend great dine-in spots across Kuwait"}"
User taste profile: ${JSON.stringify(profile)}
Available restaurants: ${JSON.stringify(candidates)}

Return ONLY valid JSON with this exact shape:
{
  "summary": "Warm 1-sentence recommendation intro in ${locale === "ar" ? "Arabic" : "English"}",
  "picks": [
    { "restaurantId": "id", "reason": "One punchy personalized line referencing their taste/query" }
  ]
}
Select 4 to 6 best matching restaurants from the list above (use exact restaurantId values).`;

      const raw = await callGemini([{ text: prompt }], { jsonMode: true, temperature: 0.45 });
      const parsed = raw ? extractJson<{ summary: string; picks: { restaurantId: string; reason: string }[] }>(raw) : null;
      if (parsed && Array.isArray(parsed.picks) && parsed.picks.length > 0) {
        return NextResponse.json({
          mode: "gemini_live",
          summary: parsed.summary,
          picks: parsed.picks,
        });
      }
    }

    // Smart deterministic fallback when GEMINI_API_KEY is not configured yet
    const q = String(query).toLowerCase();
    const scored = candidates
      .map((c) => {
        let score = c.rating * 10;
        const reasons: string[] = [];
        if (q.includes(c.area.toLowerCase()) || q.includes(c.governorate.toLowerCase())) {
          score += 38;
          reasons.push(locale === "ar" ? `في ${c.area} كما طلبت` : `Right in ${c.area} as requested`);
        }
        if (q.includes(c.cuisine.toLowerCase())) {
          score += 40;
          reasons.push(locale === "ar" ? `مطبخ ${c.cuisine} أصيل` : `Authentic ${c.cuisine} spot`);
        }
        if (q.includes("quiet") || q.includes("business") || q.includes("هادئ") || q.includes("هادي") || q.includes("عمل")) {
          if (c.shishaFree && c.privateRoom) {
            score += 28;
            reasons.push(locale === "ar" ? "أجواء هادئة بدون شيشة وغرف خاصة" : "Calm shisha-free vibe with private seating");
          } else if (c.shishaFree) {
            score += 14;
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
            score += 32;
            reasons.push(locale === "ar" ? `قيمة ممتازة (${c.avgSpendKwd.toFixed(3)} د.ك تقريباً)` : `Great value around KD ${c.avgSpendKwd.toFixed(3)}/person`);
          }
        }
        if (q.includes("coffee") || q.includes("cafe") || q.includes("قهوة") || q.includes("breakfast") || q.includes("فطور")) {
          if (c.cuisine === "Specialty Coffee" || c.cuisine === "Turkish" || c.cuisine === "Breakfast") {
            score += 36;
            reasons.push(locale === "ar" ? "مثالي للقهوة أو الفطور" : "Ideal for specialty coffee & morning plates");
          }
        }
        if (Array.isArray(profile.preferredCuisines) && profile.preferredCuisines.includes(c.cuisine)) {
          score += 22;
          reasons.push(locale === "ar" ? `يطابق ذوقك في المطبخ ${c.cuisine}` : `Matches your love for ${c.cuisine}`);
        }
        if (savedIds.includes(c.id)) score += 12;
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
      .slice(0, 6);

    return NextResponse.json({
      mode: "fallback",
      summary:
        locale === "ar"
          ? `أفضل الترشيحات لك${query ? ` لـ "${query}"` : ""} (أضف GEMINI_API_KEY لتفعيل Gemini المباشر)`
          : `Top Kuwait matches${query ? ` for "${query}"` : ""} (add GEMINI_API_KEY for live Gemini AI)`,
      picks: scored,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Concierge failed" },
      { status: 500 }
    );
  }
}
