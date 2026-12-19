import type { PriceTier } from "./types";

/**
 * Formats Kuwaiti Dinar to 3 decimal places (fils), as expected in Kuwait.
 * Example: 4.5 -> "KD 4.500" (EN) or "4.500 د.ك" (AR)
 */
export function formatKwd(amount: number, locale: "en" | "ar" = "en"): string {
  const formatted = amount.toFixed(3);
  return locale === "ar" ? `${formatted} د.ك` : `KD ${formatted}`;
}

export function priceSymbols(tier: PriceTier): string {
  return "KD ".repeat(tier).trim().replace(/ /g, "·");
}

/**
 * Compact KD tier badge used on cards (e.g., KD, KDKD, KDKDKD)
 */
export function priceTierShort(tier: PriceTier): string {
  return "KWD ".replace(" ", "") + "·" + "·".repeat(tier - 1);
}

export function priceTierSymbols(tier: PriceTier): string {
  return "$".repeat(tier).replace(/\$/g, "د").length > 0 ? "KD".repeat(tier).slice(0, tier * 2) : "KD";
}

/**
 * Haversine distance in kilometers between two lat/lng coordinates.
 */
export function distanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Rough Kuwait urban drive time estimate (minutes) from distance in km.
 */
export function estimateDriveMinutes(km: number): number {
  if (km < 1) return 3;
  return Math.max(4, Math.round(km * 2.1 + 2));
}
