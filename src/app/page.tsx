"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Sparkles,
  CalendarCheck,
  X,
  Accessibility,
  Users,
  Wind,
} from "lucide-react";
import { useSufra } from "@/context/SufraProvider";
import { CUISINE_LIST, COLLECTIONS } from "@/lib/data/kuwait-restaurants";
import { t, priceTierLabel } from "@/lib/i18n";
import { distanceKm } from "@/lib/format";
import { RestaurantCard } from "@/components/RestaurantCard";
import type { PriceTier } from "@/lib/types";

export default function DiscoverPage() {
  const {
    locale,
    restaurants,
    userCoords,
    reservations,
    runtimeModes,
    requestGeolocation,
    locating,
  } = useSufra();

  const [query, setQuery] = useState("");
  const [cuisine, setCuisine] = useState("All");
  const [openOnly, setOpenOnly] = useState(false);
  const [freeNowOnly, setFreeNowOnly] = useState(false);
  const [priceTier, setPriceTier] = useState<PriceTier | "all">("all");
  const [minRating, setMinRating] = useState<number>(0);
  const [maxDistance, setMaxDistance] = useState<number>(50);
  const [familyOnly, setFamilyOnly] = useState(false);
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [shishaFreeOnly, setShishaFreeOnly] = useState(false);
  const [sortBy, setSortBy] = useState<
    "recommended" | "nearest" | "rating" | "price_low" | "price_high"
  >("recommended");
  const [activeCollection, setActiveCollection] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const upcomingBooking = useMemo(
    () => reservations.find((r) => r.status === "confirmed"),
    [reservations]
  );

  const freeRightNowList = useMemo(
    () =>
      restaurants
        .filter((r) => r.availability.status === "free_now")
        .sort(
          (a, b) =>
            distanceKm(userCoords.lat, userCoords.lng, a.lat, a.lng) -
            distanceKm(userCoords.lat, userCoords.lng, b.lat, b.lng)
        ),
    [restaurants, userCoords]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const collectionObj = COLLECTIONS.find((c) => c.id === activeCollection);

    return restaurants
      .filter((r) => {
        if (collectionObj && !collectionObj.filter(r)) return false;
        if (cuisine !== "All" && r.cuisine !== cuisine) return false;
        if (openOnly && !r.openNow) return false;
        if (freeNowOnly && r.availability.status !== "free_now") return false;
        if (priceTier !== "all" && r.priceTier !== priceTier) return false;
        if (minRating > 0 && r.rating < minRating) return false;
        if (familyOnly && !r.amenities.familySection) return false;
        if (accessibleOnly && !r.amenities.wheelchairAccessible) return false;
        if (shishaFreeOnly && !r.amenities.shishaFree) return false;
        const km = distanceKm(userCoords.lat, userCoords.lng, r.lat, r.lng);
        if (maxDistance < 50 && km > maxDistance) return false;

        if (q) {
          const inName =
            r.name.en.toLowerCase().includes(q) || r.name.ar.toLowerCase().includes(q);
          const inCuisine = r.cuisine.toLowerCase().includes(q);
          const inArea =
            r.area.en.toLowerCase().includes(q) || r.area.ar.toLowerCase().includes(q);
          const inMenu = r.menu.some(
            (m) =>
              m.name.en.toLowerCase().includes(q) ||
              m.name.ar.toLowerCase().includes(q)
          );
          if (!inName && !inCuisine && !inArea && !inMenu) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "nearest") {
          return (
            distanceKm(userCoords.lat, userCoords.lng, a.lat, a.lng) -
            distanceKm(userCoords.lat, userCoords.lng, b.lat, b.lng)
          );
        }
        if (sortBy === "rating") return b.rating - a.rating;
        if (sortBy === "price_low") return a.avgSpendKwd - b.avgSpendKwd;
        if (sortBy === "price_high") return b.avgSpendKwd - a.avgSpendKwd;
        const aFree = a.availability.status === "free_now" ? 1 : 0;
        const bFree = b.availability.status === "free_now" ? 1 : 0;
        if (aFree !== bFree) return bFree - aFree;
        return b.rating - a.rating;
      });
  }, [
    restaurants,
    query,
    cuisine,
    openOnly,
    freeNowOnly,
    priceTier,
    minRating,
    maxDistance,
    familyOnly,
    accessibleOnly,
    shishaFreeOnly,
    sortBy,
    activeCollection,
    userCoords,
  ]);

  const activeFilterCount = [
    cuisine !== "All",
    openOnly,
    freeNowOnly,
    priceTier !== "all",
    minRating > 0,
    maxDistance < 50,
    familyOnly,
    accessibleOnly,
    shishaFreeOnly,
    activeCollection !== null,
  ].filter(Boolean).length;

  const clearAll = () => {
    setQuery("");
    setCuisine("All");
    setOpenOnly(false);
    setFreeNowOnly(false);
    setPriceTier("all");
    setMinRating(0);
    setMaxDistance(50);
    setFamilyOnly(false);
    setAccessibleOnly(false);
    setShishaFreeOnly(false);
    setActiveCollection(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 pt-8 space-y-9 animate-fade-up">
      {/* Subtle Torn Parchment Hero */}
      <section className="parchment-torn rounded-[30px] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="max-w-xl">
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#1D1B18] leading-[1.06]">
              {locale === "ar"
                ? "وين بنتعشى الليلة؟"
                : "Where are we eating tonight?"}
            </h1>
            <p className="text-sm sm:text-base text-[#5E574E] mt-2.5 leading-relaxed">
              {locale === "ar"
                ? "طاولات متاحة الآن، قوائم بالدينار، وتوصيات تناسب ذوقك."
                : "Live tables, bilingual KWD menus, and effortless discovery across Kuwait."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={requestGeolocation}
              disabled={locating}
              className="glass-pill inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold text-[#1D1B18]"
            >
              <MapPin className="w-3.5 h-3.5 text-[#B85A34]" />
              {locating ? t(locale, "locating") : t(locale, "nearMe")}
            </button>
            <Link
              href="/vouchers"
              className="glass-pill inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold text-[#9E4320]"
            >
              <span>{t(locale, "navVouchers")}</span>
            </Link>
            <Link
              href="/for-you"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#9E4320] hover:bg-[#833619] text-white text-xs font-semibold transition-all active:scale-95 shadow-[0_6px_18px_rgba(158,67,32,0.28)]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {locale === "ar" ? "مستشار Gemini" : "Gemini AI"}
            </Link>
          </div>
        </div>

        {/* Floating Liquid Glass Search Bar */}
        <div className="glass rounded-full p-1.5 flex items-center gap-1.5 max-w-3xl">
          <div className="relative flex-1 flex items-center">
            <Search className="w-4 h-4 text-[#8A8176] absolute start-4 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(locale, "searchPlaceholder")}
              className="w-full h-11 ps-11 pe-9 bg-transparent text-sm font-medium text-[#1D1B18] placeholder:text-[#8A8176] outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="p-1 rounded-full hover:bg-black/5 end-2 absolute"
                aria-label="Clear search"
              >
                <X className="w-4 h-4 text-[#8A8176]" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters((s) => !s)}
            className={`h-10 px-4 rounded-full flex items-center gap-2 text-xs font-semibold transition-all shrink-0 ${
              showFilters || activeFilterCount > 0
                ? "bg-[#1D1B18] text-white shadow-sm"
                : "bg-white/80 text-[#1D1B18] hover:bg-white"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {locale === "ar" ? "فلاتر" : "Filters"}
            </span>
            {activeFilterCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-[#B85A34] text-white text-[10px] flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Sleek Frosted Filters Panel */}
        {showFilters && (
          <div className="glass-strong rounded-[28px] p-5 space-y-4 animate-fade-up max-w-4xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8176] mb-2">
                  {t(locale, "filterPrice")}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(["all", 1, 2, 3, 4] as const).map((tier) => (
                    <button
                      key={tier}
                      onClick={() => setPriceTier(tier)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        priceTier === tier
                          ? "bg-[#B85A34] text-white shadow-sm"
                          : "bg-white/60 text-[#1D1B18] hover:bg-white"
                      }`}
                    >
                      {tier === "all" ? t(locale, "allCuisines") : priceTierLabel(tier, locale)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8176] mb-2">
                  {t(locale, "filterRating")}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[0, 4.5, 4.7, 4.8].map((r) => (
                    <button
                      key={r}
                      onClick={() => setMinRating(r)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        minRating === r
                          ? "bg-[#1D1B18] text-white shadow-sm"
                          : "bg-white/60 text-[#1D1B18] hover:bg-white"
                      }`}
                    >
                      {r === 0 ? t(locale, "allCuisines") : `${r}+ ★`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8176] mb-2">
                  {t(locale, "filterDistance")}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[3, 5, 10, 50].map((km) => (
                    <button
                      key={km}
                      onClick={() => setMaxDistance(km)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        maxDistance === km
                          ? "bg-[#1D1B18] text-white shadow-sm"
                          : "bg-white/60 text-[#1D1B18] hover:bg-white"
                      }`}
                    >
                      {km === 50 ? t(locale, "allCuisines") : `${km} km`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8176] mb-2">
                  {locale === "ar" ? "الترتيب" : "Sort"}
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="w-full px-3.5 py-2 rounded-full bg-white/80 border border-white text-xs font-semibold text-[#1D1B18] outline-none"
                >
                  <option value="recommended">{t(locale, "sortRecommended")}</option>
                  <option value="nearest">{t(locale, "sortNearest")}</option>
                  <option value="rating">{t(locale, "sortRating")}</option>
                  <option value="price_low">{t(locale, "sortPriceLow")}</option>
                  <option value="price_high">{t(locale, "sortPriceHigh")}</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#1D1B18]/[0.06]">
              <button
                onClick={() => setFamilyOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  familyOnly ? "bg-[#B85A34] text-white" : "bg-white/65 text-[#5E574E] hover:bg-white"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                {t(locale, "filterFamily")}
              </button>
              <button
                onClick={() => setAccessibleOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  accessibleOnly ? "bg-[#B85A34] text-white" : "bg-white/65 text-[#5E574E] hover:bg-white"
                }`}
              >
                <Accessibility className="w-3.5 h-3.5" />
                {t(locale, "filterAccessible")}
              </button>
              <button
                onClick={() => setShishaFreeOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  shishaFreeOnly ? "bg-[#B85A34] text-white" : "bg-white/65 text-[#5E574E] hover:bg-white"
                }`}
              >
                <Wind className="w-3.5 h-3.5" />
                {t(locale, "filterShishaFree")}
              </button>
              {activeFilterCount > 0 && (
                <button
                  onClick={clearAll}
                  className="ms-auto text-xs font-semibold text-[#B85A34] hover:underline"
                >
                  {t(locale, "clearFilters")}
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Subtle Floating Upcoming Booking Pill */}
      {upcomingBooking && (
        <Link
          href="/saved"
          className="glass rounded-[24px] p-4 flex items-center justify-between gap-4 hover:bg-white/80 transition-all group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/12 text-emerald-700 flex items-center justify-center shrink-0">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[#8A8176] font-bold">
                {t(locale, "upcomingBooking")} · {upcomingBooking.bookingCode}
              </p>
              <p className="font-display text-base font-bold text-[#1D1B18] truncate">
                {upcomingBooking.restaurantName[locale]} — {upcomingBooking.date},{" "}
                {upcomingBooking.timeSlot} ({upcomingBooking.partySize})
              </p>
            </div>
          </div>
          <span className="glass-pill shrink-0 text-xs font-semibold px-3.5 py-1.5 rounded-full text-[#1D1B18]">
            {locale === "ar" ? "عرض" : "View"}
          </span>
        </Link>
      )}

      {/* Cuisine Pill Rail */}
      <section className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          onClick={() => setFreeNowOnly((v) => !v)}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
            freeNowOnly
              ? "bg-emerald-700 text-white shadow-sm"
              : "glass-pill text-emerald-800"
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              freeNowOnly ? "bg-white" : "bg-emerald-600 animate-pulse"
            }`}
          />
          {t(locale, "freeRightNow")}
        </button>
        <button
          onClick={() => setOpenOnly((v) => !v)}
          className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
            openOnly ? "bg-[#1D1B18] text-white shadow-sm" : "glass-pill text-[#5E574E]"
          }`}
        >
          {t(locale, "openNow")}
        </button>
        <div className="h-5 w-px bg-[#1D1B18]/10 shrink-0 mx-0.5" />
        {CUISINE_LIST.map((c) => (
          <button
            key={c.id}
            onClick={() => setCuisine(c.id)}
            className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
              cuisine === c.id
                ? "bg-[#B85A34] text-white shadow-[0_4px_14px_rgba(184,90,52,0.25)]"
                : "glass-pill text-[#1D1B18]"
            }`}
          >
            {c[locale]}
          </button>
        ))}
      </section>

      {/* Free Right Now Rail */}
      {!query && cuisine === "All" && !activeCollection && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#1D1B18] flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
              {t(locale, "freeRightNow")}
            </h2>
            <Link
              href="/map"
              className="text-xs font-semibold text-[#B85A34] hover:underline"
            >
              {locale === "ar" ? "عرض الخريطة" : "Open map →"}
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 md:mx-0 md:px-0">
            {freeRightNowList.slice(0, 6).map((r) => (
              <RestaurantCard key={r.id} restaurant={r} compact />
            ))}
          </div>
        </section>
      )}

      {/* Curated Collections */}
      {!query && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1D1B18]">
            {t(locale, "collectionsTitle")}
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {COLLECTIONS.map((col) => {
              const selected = activeCollection === col.id;
              return (
                <button
                  key={col.id}
                  onClick={() =>
                    setActiveCollection((prev) => (prev === col.id ? null : col.id))
                  }
                  className={`text-start p-4 rounded-[24px] transition-all duration-300 ${
                    selected
                      ? "bg-[#1D1B18] text-white shadow-lg"
                      : "glass-card text-[#1D1B18]"
                  }`}
                >
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-full mb-2.5"
                    style={{ backgroundColor: selected ? "#fff" : col.accent }}
                  />
                  <p className="font-display text-base font-bold leading-snug">
                    {col.title[locale]}
                  </p>
                  <p
                    className={`text-[11px] mt-1 leading-relaxed ${
                      selected ? "text-stone-300" : "text-[#8A8176]"
                    }`}
                  >
                    {col.subtitle[locale]}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <div className="torn-divider" aria-hidden="true" />

      {/* Main Results Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[#1D1B18]">
            {activeCollection
              ? COLLECTIONS.find((c) => c.id === activeCollection)?.title[locale]
              : locale === "ar"
              ? "جميع المطاعم"
              : "All nearby"}
            <span className="text-sm font-sans font-medium text-[#8A8176] ms-2">
              {filtered.length} {t(locale, "resultsCount")}
            </span>
          </h2>
          {activeFilterCount > 0 && (
            <button
              onClick={clearAll}
              className="text-xs font-semibold text-[#B85A34] hover:underline"
            >
              {t(locale, "filterReset")}
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="glass rounded-[28px] p-10 text-center space-y-3">
            <p className="font-display text-xl font-bold text-[#1D1B18]">
              {t(locale, "noResults")}
            </p>
            <p className="text-sm text-[#8A8176]">{t(locale, "noResultsHint")}</p>
            <button
              onClick={clearAll}
              className="px-5 py-2.5 rounded-full bg-[#B85A34] text-white text-sm font-semibold hover:bg-[#9E4A28]"
            >
              {t(locale, "clearFilters")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((r) => (
              <RestaurantCard key={r.id} restaurant={r} />
            ))}
          </div>
        )}
      </section>

      {/* Subtle Attribution Footer */}
      <footer className="border-t border-[#1D1B18]/[0.07] pt-6 pb-2 text-[11px] text-[#8A8176] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p>
          {t(locale, "googleAttribution")} ·{" "}
          <span className="font-semibold text-[#5E574E]">
            {runtimeModes.googlePlaces === "live"
              ? t(locale, "liveBadge")
              : t(locale, "demoBadge")}
          </span>
        </p>
        <p>{t(locale, "privacyNote")}</p>
      </footer>
    </div>
  );
}
