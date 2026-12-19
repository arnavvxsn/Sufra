"use client";

import React, { useState } from "react";
import {
  Store,
  UploadCloud,
  Sparkles,
  CheckCircle2,
  CalendarCheck,
  Tag,
  Plus,
} from "lucide-react";
import { useSufra } from "@/context/SufraProvider";
import type { HostTable, MenuItem } from "@/lib/types";
import { formatKwd } from "@/lib/format";
import { t } from "@/lib/i18n";

export default function HostDashboardPage() {
  const {
    locale,
    restaurants,
    cycleTableStatus,
    claimRestaurant,
    reservations,
    addMenuItems,
    runtimeModes,
  } = useSufra();

  const [selectedId, setSelectedId] = useState(restaurants[0]?.id || "mais-alghanim");
  const restaurant = restaurants.find((r) => r.id === selectedId) || restaurants[0];

  const [extracting, setExtracting] = useState(false);
  const [extractedItems, setExtractedItems] = useState<Omit<MenuItem, "id">[]>([]);
  const [extractNote, setExtractNote] = useState<string | null>(null);

  const tableStyles: Record<HostTable["status"], string> = {
    free: "bg-emerald-50 border-emerald-300 text-emerald-900",
    booked_soon: "bg-blue-50 border-blue-300 text-blue-900",
    occupied: "bg-red-50 border-red-300 text-red-900",
    blocked: "bg-stone-100 border-stone-300 text-stone-600",
  };

  const tableLabels: Record<HostTable["status"], string> = {
    free: t(locale, "tablesStatusFree"),
    booked_soon: t(locale, "tablesStatusSoon"),
    occupied: t(locale, "tablesStatusOccupied"),
    blocked: t(locale, "tablesStatusBlocked"),
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExtracting(true);
    setExtractNote(null);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch("/api/ai/menu-extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: reader.result,
            mediaType: file.type || "image/jpeg",
            fileName: file.name,
          }),
        });
        const data = await res.json();
        setExtractedItems(data.items || []);
        setExtractNote(data.message || (data.mode === "claude_live" ? "Parsed live by Claude Vision!" : null));
      } catch {
        setExtractNote("Failed to parse menu photo. Please try again.");
      } finally {
        setExtracting(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const hostBookings = reservations.filter((b) => b.restaurantId === restaurant.id);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 pt-6 space-y-8">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#C2592B] bg-[#FDF2EC] px-3 py-1 rounded-full">
            <Store className="w-3.5 h-3.5" />
            {t(locale, "hostTitle")}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1C1917] mt-2">
            {restaurant.name[locale]}
          </h1>
          <p className="text-sm text-[#57534E] mt-1">{t(locale, "hostSubtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="px-4 py-2.5 rounded-2xl border border-[#E8E2DA] bg-white text-sm font-semibold"
          >
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name[locale]} ({r.area[locale]})
              </option>
            ))}
          </select>
          {!restaurant.isClaimed ? (
            <button
              onClick={() => claimRestaurant(restaurant.id)}
              className="px-4 py-2.5 rounded-2xl bg-[#C2592B] hover:bg-[#A84920] text-white text-sm font-bold"
            >
              {t(locale, "claimRestaurant")}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" />
              {locale === "ar" ? "مطعم موثق" : "Claimed"}
            </span>
          )}
        </div>
      </section>

      {/* One-Tap Live Floor Map */}
      <section className="glass-strong rounded-[32px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1C1917]">
              {t(locale, "floorMap")}
            </h2>
            <p className="text-xs text-[#8C857D]">
              {locale === "ar"
                ? "اضغط على أي طاولة لتغيير حالتها فوراً في تطبيق الرواد."
                : "Tap any table tile to cycle status — updates live badges across the diner app immediately."}
            </p>
          </div>
          <span className="text-xs font-bold bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1.5 rounded-full self-start sm:self-auto">
            {restaurant.availability.freeTablesCount} {t(locale, "tablesStatusFree")}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {restaurant.tables.map((tbl) => (
            <button
              key={tbl.id}
              onClick={() => cycleTableStatus(restaurant.id, tbl.id)}
              className={`p-4 rounded-2xl border-2 text-start transition-all active:scale-95 hover:shadow-md ${tableStyles[tbl.status]}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-xl font-bold">{tbl.label}</span>
                <span className="text-xs font-semibold opacity-75">{tbl.seats}p</span>
              </div>
              <p className="text-[11px] uppercase tracking-wider opacity-70 mt-1">
                {tbl.section}
              </p>
              <p className="text-xs font-bold mt-2">{tableLabels[tbl.status]}</p>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Menu Photo Reader */}
        <section className="glass rounded-[28px] p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1C1917] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#C2592B]" />
              {t(locale, "uploadMenuPhoto")}
            </h2>
            <p className="text-xs text-[#57534E] mt-1">
              {t(locale, "uploadMenuDesc")}{" "}
              <span className="text-[#8C857D]">
                ({runtimeModes.geminiAi === "live" ? "Gemini Vision Live" : "Demo parser ready"})
              </span>
            </p>
          </div>

          <label className="flex flex-col items-center justify-center gap-2 p-8 rounded-2xl border-2 border-dashed border-[#D6CFC5] bg-[#FAF8F5] hover:border-[#C2592B] cursor-pointer transition-colors">
            <UploadCloud className="w-8 h-8 text-[#C2592B]" />
            <span className="text-sm font-semibold text-[#1C1917]">
              {extracting
                ? locale === "ar"
                  ? "جاري قراءة المنيو..."
                  : "Reading menu photo..."
                : locale === "ar"
                ? "اضغط لرفع صورة المنيو"
                : "Click to upload a menu photo (JPG/PNG/WebP)"}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          {extractNote && (
            <p className="text-xs text-[#57534E] bg-[#FDF2EC] border border-[#F0D6C8] rounded-xl p-3">
              {extractNote}
            </p>
          )}

          {extractedItems.length > 0 && (
            <div className="space-y-3">
              <div className="space-y-2">
                {extractedItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#1C1917]">
                        {item.name.en} · {item.name.ar}
                      </p>
                      <p className="text-[#8C857D]">{item.category}</p>
                    </div>
                    <span className="font-bold text-[#1C1917]">
                      {formatKwd(item.priceKwd, locale)}
                    </span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  addMenuItems(restaurant.id, extractedItems);
                  setExtractedItems([]);
                }}
                className="w-full py-3 rounded-2xl bg-[#1C1917] hover:bg-black text-white font-bold text-sm flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                {locale === "ar"
                  ? "إضافة الأصناف للقائمة المباشرة"
                  : `Publish ${extractedItems.length} items to live menu`}
              </button>
            </div>
          )}
        </section>

        {/* Bookings Inbox & Future Coupons */}
        <div className="space-y-6">
          <section className="glass rounded-[28px] p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#1C1917] flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-[#C2592B]" />
              {t(locale, "bookingsInbox")} ({hostBookings.length})
            </h2>
            {hostBookings.length === 0 ? (
              <p className="text-sm text-[#8C857D]">
                {locale === "ar"
                  ? "لا توجد حجوزات جديدة لهذا المطعم حالياً."
                  : "No bookings yet for this restaurant. Create one from the diner view to see it appear live here."}
              </p>
            ) : (
              <div className="space-y-2.5">
                {hostBookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E2DA] flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#1C1917]">
                        {b.bookingCode} · {b.partySize} guests · {b.seating}
                      </p>
                      <p className="text-[#57534E]">
                        {b.date} at {b.timeSlot} {b.occasion !== "None" && `· ${b.occasion}`}
                      </p>
                    </div>
                    <span className="font-semibold uppercase text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {b.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-[#FDF2EC] border border-[#F0D6C8] rounded-3xl p-5 space-y-2">
            <h3 className="font-display text-xl font-bold text-[#1C1917] flex items-center gap-2">
              <Tag className="w-5 h-5 text-[#C2592B]" />
              {t(locale, "couponsReady")}
            </h3>
            <p className="text-xs text-[#57534E] leading-relaxed">
              {t(locale, "promoComingSoon")}. Database schema already includes `promotions` and `sponsored_slots` tables with fair flat-fee monetization (no 25–30% delivery commissions).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
