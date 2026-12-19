"use client";

import React from "react";
import Link from "next/link";
import { Heart, Star, Clock, Sparkles } from "lucide-react";
import type { Restaurant } from "@/lib/types";
import { useSufra } from "@/context/SufraProvider";
import { formatKwd, distanceKm, estimateDriveMinutes } from "@/lib/format";
import { priceTierLabel, t } from "@/lib/i18n";
import { AvailabilityBadge } from "./AvailabilityBadge";

interface Props {
  restaurant: Restaurant;
  reason?: string;
  compact?: boolean;
}

export function RestaurantCard({ restaurant, reason, compact = false }: Props) {
  const { locale, userCoords, savedIds, toggleSave } = useSufra();
  const isSaved = savedIds.includes(restaurant.id);
  const km = distanceKm(userCoords.lat, userCoords.lng, restaurant.lat, restaurant.lng);
  const driveMin = estimateDriveMinutes(km);

  return (
    <article
      className={`group glass-card rounded-[26px] overflow-hidden flex flex-col ${
        compact ? "min-w-[272px] w-[272px] shrink-0" : ""
      }`}
    >
      <Link href={`/restaurant/${restaurant.id}`} className="relative block p-2 pb-0">
        <div
          className={`relative overflow-hidden rounded-[20px] ${
            compact ? "h-36 w-full" : "h-48 w-full"
          }`}
        >
          <img
            src={restaurant.heroPhoto}
            alt={restaurant.name[locale]}
            className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-700 ease-out"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/5" />

          {/* Floating Glass Availability Pill */}
          <div className="absolute top-2.5 start-2.5">
            <AvailabilityBadge
              status={restaurant.availability.status}
              locale={locale}
              freeTablesCount={restaurant.availability.freeTablesCount}
              nextSlot={restaurant.availability.nextSlot}
              waitlistMinutes={restaurant.availability.waitlistMinutes}
            />
          </div>

          {/* Floating Glass Heart */}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleSave(restaurant.id);
            }}
            aria-label={isSaved ? t(locale, "saved") : t(locale, "save")}
            className="absolute top-2.5 end-2.5 w-8 h-8 rounded-full bg-white/80 backdrop-blur-md border border-white/80 flex items-center justify-center shadow-sm hover:scale-110 active:scale-95 transition-transform"
          >
            <Heart
              className={`w-4 h-4 ${
                isSaved ? "fill-[#B85A34] text-[#B85A34]" : "text-[#1D1B18]"
              }`}
            />
          </button>

          {/* Subtle drive-time pill */}
          <div className="absolute bottom-2.5 start-2.5">
            <span className="inline-flex items-center gap-1 bg-black/45 backdrop-blur-md text-white text-[11px] font-medium px-2.5 py-0.5 rounded-full border border-white/15">
              <Clock className="w-3 h-3" />
              {driveMin} {t(locale, "minDrive")}
            </span>
          </div>
        </div>
      </Link>

      <div className="p-4 pt-3 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/restaurant/${restaurant.id}`}
            className="font-display text-[17px] font-bold text-[#1D1B18] leading-snug group-hover:text-[#B85A34] transition-colors line-clamp-1"
          >
            {restaurant.name[locale]}
          </Link>
          <span className="inline-flex items-center gap-1 shrink-0 text-xs font-bold text-[#1D1B18] pt-0.5">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            {restaurant.rating.toFixed(1)}
          </span>
        </div>

        <p className="text-xs text-[#5E574E] mt-1 line-clamp-1">
          {restaurant.cuisine} · {restaurant.area[locale]} ·{" "}
          {priceTierLabel(restaurant.priceTier, locale)}
        </p>

        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#1D1B18]/[0.06] text-xs">
          <span className="text-[#5E574E]">
            {formatKwd(restaurant.avgSpendKwd, locale)}{" "}
            <span className="text-[#8A8176]">/ {t(locale, "perPerson")}</span>
          </span>
          <span className="text-[11px] text-[#8A8176] font-medium">
            {km} km
          </span>
        </div>

        {restaurant.promoBadge && (
          <Link
            href="/vouchers"
            onClick={(e) => e.stopPropagation()}
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#9E4320] bg-[#9E4320]/10 hover:bg-[#9E4320]/15 px-2.5 py-1 rounded-full w-fit transition-colors"
          >
            {restaurant.promoBadge[locale]}
          </Link>
        )}

        {reason && (
          <div className="mt-2.5 flex items-start gap-1.5 text-[11px] text-[#5E574E] bg-white/60 border border-white/80 rounded-2xl p-2.5 leading-relaxed">
            <Sparkles className="w-3.5 h-3.5 text-[#B85A34] shrink-0 mt-0.5" />
            <span>{reason}</span>
          </div>
        )}
      </div>
    </article>
  );
}
