"use client";

import React, { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Star,
  Phone,
  Navigation,
  Heart,
  Share2,
  Clock,
  Sparkles,
  Instagram,
  ExternalLink,
  CheckCircle2,
  Users,
  Accessibility,
  Car,
  Wind,
  Plus,
  UtensilsCrossed,
} from "lucide-react";
import { useSufra } from "@/context/SufraProvider";
import { formatKwd, distanceKm } from "@/lib/format";
import { priceTierLabel, t } from "@/lib/i18n";
import { AvailabilityBadge } from "@/components/AvailabilityBadge";
import { BookingModal } from "@/components/BookingModal";

export default function RestaurantDetailPage() {
  const params = useParams<{ id: string }>();
  const {
    locale,
    restaurants,
    userCoords,
    savedIds,
    toggleSave,
    dishRatings,
    rateDish,
    addReview,
    addSocialEmbed,
    showToast,
    userProfile,
  } = useSufra();

  const restaurant = restaurants.find((r) => r.id === params.id);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [menuCategory, setMenuCategory] = useState<string>("All");
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [newEmbedUrl, setNewEmbedUrl] = useState("");
  const [newEmbedHandle, setNewEmbedHandle] = useState("@kuwaitfood");
  const [newEmbedPlatform, setNewEmbedPlatform] = useState<"instagram" | "tiktok">("instagram");

  const categories = useMemo(() => {
    if (!restaurant) return ["All"];
    const unique = Array.from(new Set(restaurant.menu.map((m) => m.category)));
    return ["All", ...unique];
  }, [restaurant]);

  if (!restaurant) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#1C1917]">
          {locale === "ar" ? "المطعم غير موجود" : "Restaurant not found"}
        </h1>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1C1917] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          {locale === "ar" ? "العودة للاستكشاف" : "Back to Discover"}
        </Link>
      </div>
    );
  }

  const isSaved = savedIds.includes(restaurant.id);
  const km = distanceKm(userCoords.lat, userCoords.lng, restaurant.lat, restaurant.lng);
  const visibleMenu =
    menuCategory === "All"
      ? restaurant.menu
      : restaurant.menu.filter((m) => m.category === menuCategory);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    const author = userProfile.name || "Kuwait Diner";
    addReview(restaurant.id, {
      authorName: author,
      authorInitials: author.slice(0, 2).toUpperCase(),
      rating: reviewRating,
      text: reviewText.trim(),
    });
    setReviewText("");
  };

  const handleEmbedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmbedUrl.trim()) return;
    addSocialEmbed(restaurant.id, {
      platform: newEmbedPlatform,
      url: newEmbedUrl.trim(),
      creatorHandle: newEmbedHandle.trim() || "@creator",
      caption: {
        en: `Curated ${newEmbedPlatform} feature for ${restaurant.name.en}.`,
        ar: `منشور مختار على ${newEmbedPlatform} لمطعم ${restaurant.name.ar}.`,
      },
      dateLabel: locale === "ar" ? "الآن" : "Just now",
    });
    setNewEmbedUrl("");
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 pt-4 pb-12 space-y-8">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#57534E] hover:text-[#1C1917]"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        {locale === "ar" ? "العودة للمطاعم" : "Back to Discover"}
      </Link>

      {/* Hero Photo & Core Header */}
      <section className="glass-strong rounded-[32px] overflow-hidden">
        <div className="relative h-64 sm:h-80 md:h-96 w-full">
          <img
            src={restaurant.heroPhoto}
            alt={restaurant.name[locale]}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute top-4 start-4 flex flex-wrap gap-2">
            <AvailabilityBadge
              status={restaurant.availability.status}
              locale={locale}
              freeTablesCount={restaurant.availability.freeTablesCount}
              nextSlot={restaurant.availability.nextSlot}
              waitlistMinutes={restaurant.availability.waitlistMinutes}
              size="md"
            />
          </div>
          <div className="absolute bottom-5 start-5 end-5 text-white">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-stone-200 mb-1.5">
              <span>{restaurant.cuisine}</span>
              <span>·</span>
              <span>{restaurant.area[locale]}</span>
              <span>·</span>
              <span>{priceTierLabel(restaurant.priceTier, locale)}</span>
              <span>·</span>
              <span>{km} km</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              {restaurant.name[locale]}
            </h1>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm">
              <span className="inline-flex items-center gap-1 bg-white/15 backdrop-blur-sm px-2.5 py-1 rounded-full font-bold">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {restaurant.rating.toFixed(1)} ({restaurant.reviewCount.toLocaleString()})
              </span>
              <span className="text-stone-200">
                {t(locale, "approx")} {formatKwd(restaurant.avgSpendKwd, locale)} /{" "}
                {t(locale, "perPerson")}
              </span>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
            {restaurant.description[locale]}
          </p>

          {/* Primary Action Row */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <button
              onClick={() => setBookingOpen(true)}
              className="col-span-2 sm:col-span-2 py-3 rounded-2xl bg-[#C2592B] hover:bg-[#A84920] text-white font-bold text-sm shadow-sm transition-colors"
            >
              {t(locale, "bookTable")}
            </button>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${restaurant.lat},${restaurant.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 py-3 rounded-2xl border border-[#E8E2DA] bg-[#FAF8F5] hover:bg-[#F3EFEA] text-xs font-semibold text-[#1C1917]"
            >
              <Navigation className="w-4 h-4" />
              {t(locale, "directions")}
            </a>
            <a
              href={`tel:${restaurant.phone}`}
              className="flex items-center justify-center gap-1.5 py-3 rounded-2xl border border-[#E8E2DA] bg-[#FAF8F5] hover:bg-[#F3EFEA] text-xs font-semibold text-[#1C1917]"
            >
              <Phone className="w-4 h-4" />
              {t(locale, "call")}
            </a>
            <div className="col-span-2 sm:col-span-1 flex gap-2">
              <button
                onClick={() => toggleSave(restaurant.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-3 rounded-2xl border text-xs font-semibold transition-colors ${
                  isSaved
                    ? "bg-[#FDF2EC] border-[#C2592B] text-[#C2592B]"
                    : "bg-[#FAF8F5] border-[#E8E2DA] text-[#1C1917]"
                }`}
              >
                <Heart className={`w-4 h-4 ${isSaved ? "fill-[#C2592B]" : ""}`} />
              </button>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  showToast(locale === "ar" ? "تم نسخ الرابط" : "Link copied");
                }}
                className="flex-1 flex items-center justify-center py-3 rounded-2xl border border-[#E8E2DA] bg-[#FAF8F5] text-[#1C1917]"
                aria-label="Share"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Info & Amenities Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#F3EFEA] text-xs text-[#57534E]">
            <div className="space-y-1.5">
              <p className="flex items-center gap-2 font-medium text-[#1C1917]">
                <Clock className="w-4 h-4 text-[#C2592B]" />
                {restaurant.hoursLabel[locale]}
              </p>
              {restaurant.fridayBreak && (
                <p className="text-amber-700 ps-6">
                  {t(locale, "fridayBreakLabel")}: {restaurant.fridayBreak[locale]}
                </p>
              )}
              <p className="ps-6">
                {restaurant.address[locale]} ·{" "}
                <strong className="text-[#1C1917]">
                  {t(locale, "paciLabel")} {restaurant.paciNumber}
                </strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-2 items-start">
              {restaurant.amenities.familySection && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#E8E2DA] font-semibold">
                  <Users className="w-3.5 h-3.5 text-[#C2592B]" />
                  {t(locale, "filterFamily")}
                </span>
              )}
              {restaurant.amenities.wheelchairAccessible && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#E8E2DA] font-semibold">
                  <Accessibility className="w-3.5 h-3.5 text-emerald-700" />
                  {t(locale, "filterAccessible")}
                </span>
              )}
              {restaurant.amenities.valetParking && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#E8E2DA] font-semibold">
                  <Car className="w-3.5 h-3.5 text-stone-700" />
                  {locale === "ar" ? "خدمة صف السيارات" : "Valet parking"}
                </span>
              )}
              {restaurant.amenities.shishaFree && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#E8E2DA] font-semibold">
                  <Wind className="w-3.5 h-3.5 text-sky-700" />
                  {t(locale, "filterShishaFree")}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* What People Love Here (AI Dish Highlights) */}
      <section className="glass rounded-[28px] p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1C1917] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#C2592B]" />
              {t(locale, "whatPeopleLove")}
            </h2>
            <p className="text-xs text-[#57534E] mt-1">
              {t(locale, "whatPeopleLoveNote")}
            </p>
          </div>
        </div>
        {restaurant.dishHighlights.length === 0 ? (
          <p className="text-sm text-[#8C857D]">
            {locale === "ar"
              ? "كن أول من يقيم أطباق هذا المطعم لبناء الملخص الذكي."
              : "Be the first to review a dish here to build AI highlights."}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {restaurant.dishHighlights.map((dh) => (
              <div
                key={dh.dishName}
                className="bg-white border border-[#E8E2DA] rounded-2xl p-4 space-y-1.5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-[#1C1917]">{dh.dishName}</h3>
                  <span className="text-[11px] font-semibold text-[#C2592B] bg-[#FDF2EC] px-2 py-0.5 rounded-full shrink-0">
                    {dh.mentions} {locale === "ar" ? "إشارة" : "mentions"}
                  </span>
                </div>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  {dh.summary[locale]}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bilingual Menu Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-[#1C1917] flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-[#C2592B]" />
            {t(locale, "menu")}
          </h2>
          <Link
            href="/host"
            className="text-xs font-semibold text-[#C2592B] hover:underline"
          >
            {locale === "ar"
              ? "صاحب المطعم؟ ارفع صورة المنيو للذكاء الاصطناعي ←"
              : "Owner? Upload menu photo with AI →"}
          </Link>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setMenuCategory(cat)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all ${
                menuCategory === cat
                  ? "bg-[#1C1917] text-white border-[#1C1917]"
                  : "bg-white text-[#57534E] border-[#E8E2DA]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visibleMenu.map((item) => {
            const existingRating = dishRatings.find(
              (d) =>
                d.restaurantId === restaurant.id && d.dishName === item.name.en
            )?.rating;

            return (
              <div
                key={item.id}
                className="bg-white border border-[#E8E2DA] rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-sm text-[#1C1917]">
                      {item.name[locale]}
                    </h3>
                    <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                      {item.description[locale]}
                    </p>
                    {item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[#FAF8F5] border border-[#E8E2DA] text-[#57534E]"
                          >
                            {tag.replace("_", " ")}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="font-bold text-sm text-[#1C1917] whitespace-nowrap bg-[#FAF8F5] border border-[#E8E2DA] px-2.5 py-1 rounded-xl">
                    {formatKwd(item.priceKwd, locale)}
                  </span>
                </div>

                {/* Inline dish rating to train the AI Taste Profile */}
                <div className="flex items-center justify-between pt-2.5 border-t border-[#F3EFEA]">
                  <span className="text-[11px] font-medium text-[#8C857D]">
                    {existingRating
                      ? locale === "ar"
                        ? `تقييمك: ${existingRating}/5`
                        : `Your rating: ${existingRating}/5`
                      : t(locale, "addDishRating")}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => rateDish(restaurant.id, item.name.en, star)}
                        aria-label={`Rate ${item.name.en} ${star} stars`}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            (existingRating || 0) >= star
                              ? "fill-amber-500 text-amber-500"
                              : "text-stone-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Social Buzz (Official Instagram & TikTok Embeds — No Scraping!) */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1C1917] flex items-center gap-2">
            <Instagram className="w-5 h-5 text-[#C2592B]" />
            {t(locale, "socialBuzz")}
          </h2>
          <p className="text-xs text-[#8C857D] mt-1">{t(locale, "socialBuzzNote")}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {restaurant.socialEmbeds.map((se) => (
            <div
              key={se.id}
              className="bg-white border border-[#E8E2DA] rounded-2xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#1C1917] inline-flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-[#FAF8F5] border border-[#E8E2DA] uppercase text-[10px]">
                    {se.platform}
                  </span>
                  {se.creatorHandle}
                </span>
                <span className="text-[#8C857D]">{se.dateLabel}</span>
              </div>
              <p className="text-sm text-[#57534E] leading-relaxed">
                {se.caption[locale]}
              </p>
              <a
                href={se.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2592B] hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {locale === "ar" ? "فتح المنشور الرسمي" : "View official embed post"}
              </a>
            </div>
          ))}
        </div>

        {/* Curate new official embed link */}
        <form
          onSubmit={handleEmbedSubmit}
          className="bg-[#FAF8F5] border border-[#E8E2DA] rounded-2xl p-4 flex flex-col sm:flex-row gap-2.5"
        >
          <select
            value={newEmbedPlatform}
            onChange={(e) => setNewEmbedPlatform(e.target.value as "instagram" | "tiktok")}
            className="px-3 py-2 rounded-xl border border-[#E8E2DA] bg-white text-xs font-semibold"
          >
            <option value="instagram">Instagram</option>
            <option value="tiktok">TikTok</option>
          </select>
          <input
            type="text"
            value={newEmbedHandle}
            onChange={(e) => setNewEmbedHandle(e.target.value)}
            placeholder="@handle"
            className="px-3 py-2 rounded-xl border border-[#E8E2DA] bg-white text-xs sm:w-36"
          />
          <input
            type="url"
            value={newEmbedUrl}
            onChange={(e) => setNewEmbedUrl(e.target.value)}
            placeholder={
              locale === "ar"
                ? "الصق رابط منشور إنستغرام أو تيك توك الرسمي..."
                : "Paste official Instagram or TikTok post URL..."
            }
            className="flex-1 px-3 py-2 rounded-xl border border-[#E8E2DA] bg-white text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1C1917] text-white text-xs font-semibold shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            {locale === "ar" ? "إضافة" : "Curate"}
          </button>
        </form>
      </section>

      {/* Reviews Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1C1917]">
              {t(locale, "reviews")}
            </h2>
            <p className="text-xs text-[#8C857D] mt-0.5">
              {t(locale, "googleReviewsNotice")}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleReviewSubmit}
          className="bg-white border border-[#E8E2DA] rounded-2xl p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#1C1917]">
              {t(locale, "writeReview")}
            </span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setReviewRating(s)}
                >
                  <Star
                    className={`w-4 h-4 ${
                      reviewRating >= s ? "fill-amber-500 text-amber-500" : "text-stone-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            rows={2}
            placeholder={
              locale === "ar"
                ? "شاركنا تجربتك والأطباق التي أعجبتك..."
                : "Share what you loved (helps train Sufra's AI highlights)..."
            }
            className="w-full px-3 py-2 rounded-xl border border-[#E8E2DA] bg-[#FAF8F5] text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#C2592B] hover:bg-[#A84920] text-white text-xs font-semibold"
          >
            {t(locale, "submitReview")}
          </button>
        </form>

        <div className="space-y-3">
          {restaurant.reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white border border-[#E8E2DA] rounded-2xl p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#F3EFEA] text-[#1C1917] font-bold text-xs flex items-center justify-center">
                    {rev.authorInitials}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#1C1917] flex items-center gap-1.5">
                      {rev.authorName}
                      {rev.source === "sufra" ? (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          Sufra verified
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-stone-500 bg-stone-100 px-1.5 py-0.5 rounded-full">
                          Google
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-[#8C857D]">{rev.createdAt}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-0.5 text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  {rev.rating}
                </span>
              </div>
              <p className="text-sm text-[#57534E] leading-relaxed">{rev.text}</p>
            </div>
          ))}
        </div>
      </section>

      {bookingOpen && (
        <BookingModal restaurant={restaurant} onClose={() => setBookingOpen(false)} />
      )}
    </div>
  );
}
