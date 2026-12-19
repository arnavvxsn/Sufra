"use client";

import React, { useState } from "react";
import { useSufra } from "@/context/SufraProvider";
import { InteractiveMapView } from "@/components/InteractiveMapView";
import { t } from "@/lib/i18n";

export default function MapPage() {
  const { locale, restaurants } = useSufra();
  const [freeOnly, setFreeOnly] = useState(false);

  const visible = freeOnly
    ? restaurants.filter((r) => r.availability.status === "free_now")
    : restaurants;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 pt-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1917]">
            {locale === "ar" ? "خريطة مطاعم الكويت" : "Explore Kuwait on the map"}
          </h1>
          <p className="text-xs sm:text-sm text-[#57534E]">
            {locale === "ar"
              ? "اضغط على أي دبوس لعرض التفاصيل والحجز الفوري"
              : "Tap any pin to inspect live table status, drive time & book."}
          </p>
        </div>
        <button
          onClick={() => setFreeOnly((v) => !v)}
          className={`self-start sm:self-auto px-4 py-2 rounded-full border text-xs font-semibold transition-all ${
            freeOnly
              ? "bg-emerald-700 text-white border-emerald-700"
              : "bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50"
          }`}
        >
          {t(locale, "freeRightNow")} ({restaurants.filter((r) => r.availability.status === "free_now").length})
        </button>
      </div>

      <InteractiveMapView restaurants={visible} />
    </div>
  );
}
