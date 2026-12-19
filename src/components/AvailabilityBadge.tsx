"use client";

import React from "react";
import type { AvailabilityStatus, Locale } from "@/lib/types";
import { availabilityLabel } from "@/lib/i18n";

interface Props {
  status: AvailabilityStatus;
  locale: Locale;
  freeTablesCount?: number;
  nextSlot?: string;
  waitlistMinutes?: number;
  size?: "sm" | "md";
}

export function AvailabilityBadge({
  status,
  locale,
  freeTablesCount,
  nextSlot,
  waitlistMinutes,
  size = "sm",
}: Props) {
  const styles: Record<AvailabilityStatus, string> = {
    free_now: "bg-white/88 text-emerald-800 border-white/90",
    free_soon: "bg-white/88 text-amber-800 border-white/90",
    waitlist: "bg-white/88 text-amber-800 border-white/90",
    full: "bg-white/82 text-stone-600 border-white/80",
    closed: "bg-white/82 text-stone-600 border-white/80",
  };

  const dotStyles: Record<AvailabilityStatus, string> = {
    free_now: "bg-emerald-600 animate-pulse",
    free_soon: "bg-amber-500",
    waitlist: "bg-amber-500",
    full: "bg-stone-400",
    closed: "bg-stone-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border backdrop-blur-md font-semibold whitespace-nowrap shadow-[0_2px_10px_rgba(0,0,0,0.08)] ${
        size === "sm" ? "px-2.5 py-0.5 text-[11px]" : "px-3 py-1 text-xs"
      } ${styles[status]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotStyles[status]}`} />
      {availabilityLabel(status, locale, {
        count: freeTablesCount,
        nextSlot,
        waitlistMinutes,
      })}
    </span>
  );
}
