"use client";

import React, { useMemo, useState } from "react";
import { Sparkles, Send, Sliders, Check } from "lucide-react";
import { useSufra } from "@/context/SufraProvider";
import { CUISINE_LIST } from "@/lib/data/kuwait-restaurants";
import { RestaurantCard } from "@/components/RestaurantCard";
import { t } from "@/lib/i18n";

const QUICK_PROMPTS = {
  en: [
    "Quiet spot in Salmiya for a business lunch",
    "Family Friday dinner with kids area",
    "Great value lunch under KD 5",
    "Late night specialty coffee in Kuwait City",
  ],
  ar: [
    "مكان هادئ في السالمية لغداء عمل",
    "عشاء عائلي يوم الجمعة مع منطقة أطفال",
    "غداء بسعر ممتاز أقل من 5 د.ك",
    "قهوة مختصة مفتوحة ليلاً في مدينة الكويت",
  ],
};

export default function ForYouPage() {
  const {
    locale,
    restaurants,
    userProfile,
    updateProfile,
    savedIds,
    dishRatings,
    runtimeModes,
  } = useSufra();

  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiPicks, setAiPicks] = useState<{ restaurantId: string; reason: string }[]>([]);
  const [showQuiz, setShowQuiz] = useState(false);

  const defaultRanked = useMemo(() => {
    return restaurants
      .map((r) => {
        let score = r.rating * 10;
        let reason =
          locale === "ar"
            ? `تقييم ${r.rating} ومميز في ${r.area.ar}`
            : `Rated ${r.rating} · standout in ${r.area.en}`;

        if (userProfile.preferredCuisines.includes(r.cuisine)) {
          score += 25;
          reason =
            locale === "ar"
              ? `يطابق حبك للمطبخ ${r.cuisine}`
              : `Matches your taste for ${r.cuisine} dining`;
        }
        const likedDish = dishRatings.find(
          (d) => d.restaurantId === r.id && d.rating >= 4
        );
        if (likedDish) {
          score += 30;
          reason =
            locale === "ar"
              ? `أعجبك طبق ${likedDish.dishName} (${likedDish.rating}/5)`
              : `Because you rated ${likedDish.dishName} ${likedDish.rating}/5`;
        }
        if (savedIds.includes(r.id)) score += 15;
        if (r.availability.status === "free_now") score += 8;
        return { restaurant: r, score, reason };
      })
      .sort((a, b) => b.score - a.score);
  }, [restaurants, userProfile.preferredCuisines, dishRatings, savedIds, locale]);

  const askConcierge = async (queryText: string) => {
    const q = queryText.trim();
    if (!q) return;
    setLoading(true);
    try {
      const res = await fetch("/api/ai/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: q,
          locale,
          profile: userProfile,
          savedIds,
        }),
      });
      const data = await res.json();
      setAiSummary(data.summary || null);
      setAiPicks(data.picks || []);
    } catch {
      setAiSummary(
        locale === "ar" ? "حدث خطأ مؤقت، حاول مجدداً." : "Could not reach concierge right now."
      );
    } finally {
      setLoading(false);
    }
  };

  const togglePreferredCuisine = (c: string) => {
    const exists = userProfile.preferredCuisines.includes(c);
    const next = exists
      ? userProfile.preferredCuisines.filter((x) => x !== c)
      : [...userProfile.preferredCuisines, c];
    updateProfile({ preferredCuisines: next, onboardingComplete: true });
  };

  const displayedPicks =
    aiPicks.length > 0
      ? (aiPicks
          .map((p) => {
            const rest = restaurants.find((r) => r.id === p.restaurantId);
            return rest ? { restaurant: rest, reason: p.reason } : null;
          })
          .filter(Boolean) as { restaurant: typeof restaurants[number]; reason: string }[])
      : defaultRanked.slice(0, 6);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 pt-8 space-y-8 animate-fade-up">
      {/* Light Beige Liquid Glass AI Concierge Hero */}
      <section className="glass-strong rounded-[32px] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#B85A34]/10 text-[#B85A34] px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              {runtimeModes.geminiAi === "live"
                ? "Gemini AI Live"
                : locale === "ar"
                ? "مستشار Gemini الذكي"
                : "Gemini Taste Concierge"}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1D1B18] mt-3">
              {t(locale, "forYouTitle")}
            </h1>
            <p className="text-sm text-[#5E574E] mt-1 max-w-xl">
              {t(locale, "forYouSubtitle")}
            </p>
          </div>
          <button
            onClick={() => setShowQuiz((s) => !s)}
            className="glass-pill self-start inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold text-[#1D1B18]"
          >
            <Sliders className="w-3.5 h-3.5 text-[#B85A34]" />
            {t(locale, "tasteQuiz")}
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askConcierge(prompt);
          }}
          className="bg-white/80 backdrop-blur-md border border-white rounded-full p-1.5 flex items-center gap-1.5 shadow-[0_4px_18px_rgba(72,54,34,0.06)]"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={t(locale, "conciergePlaceholder")}
            className="flex-1 h-11 px-4 bg-transparent text-[#1D1B18] placeholder:text-[#8A8176] text-sm font-medium outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-10 px-5 rounded-full bg-[#B85A34] hover:bg-[#9E4A28] disabled:opacity-60 text-white font-semibold text-xs flex items-center gap-1.5 transition-all active:scale-95 shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{loading ? "..." : t(locale, "conciergeSend")}</span>
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS[locale].map((qp) => (
            <button
              key={qp}
              onClick={() => {
                setPrompt(qp);
                askConcierge(qp);
              }}
              className="glass-pill text-xs px-3.5 py-1.5 rounded-full text-[#5E574E] hover:text-[#1D1B18]"
            >
              {qp}
            </button>
          ))}
        </div>
      </section>

      {showQuiz && (
        <section className="glass rounded-[28px] p-5 sm:p-6 space-y-5 animate-fade-up">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1D1B18]">
              {locale === "ar" ? "تخصيص ملف ذوقك" : "Tune your taste profile"}
            </h2>
            <p className="text-xs text-[#8A8176] mt-0.5">
              {locale === "ar"
                ? "اختر المطابخ المفضلة لديك وسنعيد ترتيب الاقتراحات فوراً."
                : "Select your favorite cuisines — rankings update immediately."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {CUISINE_LIST.filter((c) => c.id !== "All").map((c) => {
              const active = userProfile.preferredCuisines.includes(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => togglePreferredCuisine(c.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
                    active
                      ? "bg-[#B85A34] text-white shadow-sm"
                      : "glass-pill text-[#1D1B18]"
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5" />}
                  {c[locale]}
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-[#1D1B18]">
            {aiSummary ||
              (locale === "ar"
                ? "أعلى التطابقات مع ذوقك اليوم"
                : "Top matches for your taste")}
          </h2>
          {aiPicks.length > 0 && (
            <button
              onClick={() => {
                setAiPicks([]);
                setAiSummary(null);
                setPrompt("");
              }}
              className="text-xs font-semibold text-[#B85A34] hover:underline shrink-0"
            >
              {locale === "ar" ? "إعادة التعيين" : "Reset"}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedPicks.map(({ restaurant, reason }) => (
            <RestaurantCard
              key={restaurant.id}
              restaurant={restaurant}
              reason={reason}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
