"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MapPin, Star, Navigation, ArrowRight, X } from "lucide-react";
import type { Restaurant } from "@/lib/types";
import { useSufra } from "@/context/SufraProvider";
import { formatKwd, distanceKm } from "@/lib/format";
import { AvailabilityBadge } from "./AvailabilityBadge";

interface Props {
  restaurants: Restaurant[];
}

// Bounds for Kuwait City / Salmiya / Avenues / 360 / Murouj metropolitan map canvas
const BOUNDS = {
  minLat: 29.21,
  maxLat: 29.405,
  minLng: 47.91,
  maxLng: 48.105,
};

function toPercent(lat: number, lng: number) {
  const x = ((lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * 100;
  const y = (1 - (lat - BOUNDS.minLat) / (BOUNDS.maxLat - BOUNDS.minLat)) * 100;
  return {
    left: Math.min(92, Math.max(8, x)),
    top: Math.min(88, Math.max(10, y)),
  };
}

export function InteractiveMapView({ restaurants }: Props) {
  const { locale, userCoords } = useSufra();
  const [selected, setSelected] = useState<Restaurant | null>(restaurants[0] || null);
  const googleMapRef = useRef<HTMLDivElement | null>(null);
  const hasGoogleKey = Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);
  const [googleLoaded, setGoogleLoaded] = useState(false);

  // Load Google Maps JavaScript API when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is configured
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!key || !googleMapRef.current) return;

    const initMap = () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const g = (window as any).google;
      if (!g?.maps || !googleMapRef.current) return;
      const map = new g.maps.Map(googleMapRef.current, {
        center: { lat: 29.335, lng: 48.01 },
        zoom: 12,
        disableDefaultUI: false,
      });
      restaurants.forEach((r) => {
        const marker = new g.maps.Marker({
          position: { lat: r.lat, lng: r.lng },
          map,
          title: r.name[locale],
        });
        marker.addListener("click", () => setSelected(r));
      });
      setGoogleLoaded(true);
    };

    if ((window as unknown as { google?: { maps?: unknown } }).google?.maps) {
      initMap();
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places`;
    script.async = true;
    script.onload = initMap;
    document.head.appendChild(script);
  }, [restaurants, locale]);

  return (
    <div className="relative w-full h-[calc(100vh-12rem)] min-h-[480px] rounded-3xl overflow-hidden border border-[#E8E2DA] shadow-sm bg-[#EAE5DB]">
      {/* Real Google Map container when API key is configured */}
      {hasGoogleKey && (
        <div ref={googleMapRef} className="absolute inset-0 w-full h-full z-10" />
      )}

      {/* Clean stylized Kuwait Bay interactive map in Demo Mode */}
      {(!hasGoogleKey || !googleLoaded) && (
        <div className="absolute inset-0 bg-[#EFEAE0]">
          {/* Subtle Gulf Coastline & Road Grid */}
          <svg
            viewBox="0 0 1000 700"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMidYMid slice"
          >
            {/* Arabian Gulf water */}
            <path
              d="M 480 0 L 1000 0 L 1000 420 Q 870 360 800 320 Q 710 270 640 245 Q 580 185 520 140 Q 490 80 480 0 Z"
              fill="#CFE0EA"
            />
            <path
              d="M 480 0 Q 490 80 520 140 Q 580 185 640 245 Q 710 270 800 320 Q 870 360 1000 420"
              fill="none"
              stroke="#B3CBD9"
              strokeWidth="4"
            />
            {/* Major Kuwait Ring Roads */}
            <path d="M 100 580 Q 400 460 850 380" fill="none" stroke="#DFD8CA" strokeWidth="7" />
            <path d="M 180 430 Q 460 320 790 270" fill="none" stroke="#DFD8CA" strokeWidth="5" />
            <path d="M 380 80 L 470 640" fill="none" stroke="#DFD8CA" strokeWidth="5" />
            <path d="M 650 180 L 710 620" fill="none" stroke="#DFD8CA" strokeWidth="4" />
            {/* Labels */}
            <text x="770" y="130" fill="#5D849E" fontSize="18" fontWeight="600" letterSpacing="2">
              ARABIAN GULF
            </text>
            <text x="415" y="190" fill="#8C857D" fontSize="14" fontWeight="600">
              KUWAIT CITY
            </text>
            <text x="740" y="340" fill="#8C857D" fontSize="14" fontWeight="600">
              SALMIYA
            </text>
            <text x="155" y="385" fill="#8C857D" fontSize="13" fontWeight="600">
              THE AVENUES
            </text>
            <text x="385" y="515" fill="#8C857D" fontSize="13" fontWeight="600">
              360 MALL
            </text>
            <text x="420" y="620" fill="#8C857D" fontSize="13" fontWeight="600">
              MUROUJ
            </text>
          </svg>

          {/* Interactive Restaurant Pins */}
          {restaurants.map((r) => {
            const pos = toPercent(r.lat, r.lng);
            const active = selected?.id === r.id;
            const pinColor =
              r.availability.status === "free_now"
                ? "bg-emerald-600 text-white"
                : r.availability.status === "free_soon" || r.availability.status === "waitlist"
                ? "bg-amber-500 text-white"
                : "bg-stone-600 text-white";

            return (
              <button
                key={r.id}
                onClick={() => setSelected(r)}
                style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 flex items-center gap-1 px-2.5 py-1.5 rounded-full font-bold text-xs shadow-lg border-2 border-white transition-all ${pinColor} ${
                  active ? "scale-125 ring-4 ring-[#C2592B]/25 z-30" : "hover:scale-110"
                }`}
              >
                <Star className="w-3 h-3 fill-white text-white" />
                <span>{r.rating.toFixed(1)}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Legend Pill */}
      <div className="absolute top-3 start-3 z-20 glass rounded-full px-3.5 py-2 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[#5E574E]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
          {locale === "ar" ? "متاح الآن" : "Table free"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          {locale === "ar" ? "لاحقاً / انتظار" : "Soon / Waitlist"}
        </span>
        {!hasGoogleKey && (
          <span className="text-[#8C857D] font-normal hidden sm:inline">
            · Add `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` for live Google Maps JS
          </span>
        )}
      </div>

      {/* Selected Restaurant Bottom Sheet Card */}
      {selected && (
        <div className="absolute bottom-4 inset-x-4 sm:inset-x-auto sm:start-4 sm:w-[360px] z-30 glass-strong rounded-[26px] p-3.5 animate-fade-up">
          <button
            onClick={() => setSelected(null)}
            className="absolute top-2.5 end-2.5 p-1 rounded-full hover:bg-[#F3EFEA] text-[#8C857D]"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex gap-3">
            <img
              src={selected.heroPhoto}
              alt={selected.name[locale]}
              className="w-24 h-24 rounded-xl object-cover shrink-0"
            />
            <div className="min-w-0 flex-1 pe-4">
              <AvailabilityBadge
                status={selected.availability.status}
                locale={locale}
                freeTablesCount={selected.availability.freeTablesCount}
                nextSlot={selected.availability.nextSlot}
                waitlistMinutes={selected.availability.waitlistMinutes}
              />
              <h3 className="font-display text-lg font-bold text-[#1C1917] mt-1.5 truncate">
                {selected.name[locale]}
              </h3>
              <p className="text-xs text-[#57534E] truncate">
                {selected.cuisine} · {selected.area[locale]} ·{" "}
                {distanceKm(userCoords.lat, userCoords.lng, selected.lat, selected.lng)} km
              </p>
              <p className="text-xs font-semibold text-[#1C1917] mt-1">
                {formatKwd(selected.avgSpendKwd, locale)}{" "}
                <span className="font-normal text-[#8C857D]">
                  / {locale === "ar" ? "شخص" : "person"}
                </span>
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-3">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${selected.lat},${selected.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 py-2 rounded-xl border border-[#E8E2DA] bg-[#FAF8F5] text-xs font-semibold text-[#1C1917] hover:bg-[#F3EFEA]"
            >
              <Navigation className="w-3.5 h-3.5" />
              {locale === "ar" ? "الاتجاهات" : "Directions"}
            </a>
            <Link
              href={`/restaurant/${selected.id}`}
              className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#C2592B] hover:bg-[#A84920] text-white text-xs font-semibold"
            >
              <span>{locale === "ar" ? "عرض المطعم" : "View & book"}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      )}

      {/* Google Attribution note when live */}
      {hasGoogleKey && (
        <div className="absolute bottom-2 end-3 z-20 text-[10px] bg-white/80 px-2 py-0.5 rounded text-[#57534E]">
          <MapPin className="w-3 h-3 inline me-1" />
          Powered by Google Maps
        </div>
      )}
    </div>
  );
}
