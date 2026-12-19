"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  MapPin,
  Sparkles,
  Bookmark,
  Store,
  Ticket,
  ChevronDown,
  Globe,
  Navigation,
  X,
  Menu,
  ChevronRight,
} from "lucide-react";
import { useSufra } from "@/context/SufraProvider";
import { t } from "@/lib/i18n";
import { KUWAIT_AREAS } from "@/lib/data/kuwait-restaurants";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    locale,
    toggleLocale,
    locationLabel,
    selectedAreaId,
    setSelectedAreaId,
    requestGeolocation,
    locating,
    runtimeModes,
    savedIds,
    reservations,
  } = useSufra();

  const [areaOpen, setAreaOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (menuOpen || areaOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, areaOpen]);

  const navItems = [
    {
      href: "/",
      label: t(locale, "navDiscover"),
      desc: locale === "ar" ? "استكشف المطاعم القريبة" : "Nearby dining & live tables",
      icon: Compass,
    },
    {
      href: "/map",
      label: t(locale, "navMap"),
      desc: locale === "ar" ? "خريطة الكويت التفاعلية" : "Interactive Kuwait pin map",
      icon: MapPin,
    },
    {
      href: "/for-you",
      label: t(locale, "navForYou"),
      desc: locale === "ar" ? "توصيات الذوق بـ Gemini AI" : "Gemini AI Taste Concierge",
      icon: Sparkles,
    },
    {
      href: "/vouchers",
      label: t(locale, "navVouchers"),
      desc: locale === "ar" ? "خصومات وقسائم مطاعم الكويت" : "Dine-in deals & promo codes",
      icon: Ticket,
    },
    {
      href: "/saved",
      label: t(locale, "navSaved"),
      desc:
        locale === "ar"
          ? `${savedIds.length} محفوظ · ${reservations.filter((r) => r.status === "confirmed").length} حجز`
          : `${savedIds.length} saved · ${reservations.filter((r) => r.status === "confirmed").length} booked`,
      icon: Bookmark,
    },
    {
      href: "/host",
      label: t(locale, "navHost"),
      desc: locale === "ar" ? "لوحة المطاعم وقارئ المنيو" : "Live floor map & AI menu reader",
      icon: Store,
    },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Whisper-Clean Floating Liquid Glass Header */}
      <header className="sticky top-0 z-40 px-3 sm:px-5 pt-3">
        <div className="max-w-7xl mx-auto glass rounded-full h-14 px-3 sm:px-4 flex items-center justify-between gap-2">
          {/* Left: Brand + Area Pill */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2 shrink-0 group ps-1"
            >
              <span className="w-8 h-8 rounded-full bg-[#B85A34] text-white flex items-center justify-center font-display text-base font-bold shadow-[0_2px_10px_rgba(184,90,52,0.3)] group-hover:scale-105 transition-transform">
                {locale === "ar" ? "س" : "S"}
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-[#1D1B18]">
                {t(locale, "brand")}
              </span>
            </Link>

            <button
              onClick={() => setAreaOpen(true)}
              className="glass-pill flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold text-[#1D1B18]"
            >
              <MapPin className="w-3.5 h-3.5 text-[#B85A34] shrink-0" />
              <span className="truncate max-w-[96px] sm:max-w-[140px]">
                {locationLabel[locale]}
              </span>
              <ChevronDown className="w-3 h-3 text-[#8A8176] shrink-0" />
            </button>
          </div>

          {/* Center: Minimal Desktop Segmented Glass Nav */}
          <nav className="hidden lg:flex items-center gap-0.5 p-1 rounded-full bg-[#2A1F14]/[0.05]">
            {navItems.slice(0, 5).map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-all duration-300 ${
                    active
                      ? "bg-white text-[#1D1B18] shadow-[0_2px_8px_rgba(29,27,24,0.08)]"
                      : "text-[#5E574E] hover:text-[#1D1B18]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Language + Sleek Hamburger Menu */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={toggleLocale}
              className="hidden sm:flex glass-pill items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#1D1B18]"
              aria-label="Toggle language"
            >
              <Globe className="w-3.5 h-3.5 text-[#5E574E]" />
              <span>{locale === "en" ? "عربي" : "EN"}</span>
            </button>

            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="w-9 h-9 rounded-full bg-[#1D1B18] text-white flex items-center justify-center shadow-sm hover:bg-[#332E29] active:scale-95 transition-all"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-28 md:pb-14">{children}</main>

      {/* Floating Liquid Glass Bottom Dock (Mobile) */}
      <nav className="md:hidden fixed bottom-3 inset-x-3 z-40 safe-bottom pointer-events-none">
        <div className="glass-strong rounded-[28px] px-2 py-2 grid grid-cols-5 pointer-events-auto max-w-md mx-auto">
          {[navItems[0], navItems[1], navItems[2], navItems[3], navItems[4]].map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[20px] transition-all duration-300 ${
                  active
                    ? "bg-white/90 text-[#B85A34] shadow-[0_2px_10px_rgba(72,54,34,0.08)]"
                    : "text-[#8A8176] hover:text-[#1D1B18]"
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.4 : 1.9} />
                <span className="text-[10px] font-semibold leading-tight">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Animated Liquid Glass Hamburger Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1D1B18]/25 backdrop-blur-sm animate-backdrop flex justify-end"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            className="w-full max-w-[340px] h-full glass-strong p-5 sm:p-6 flex flex-col justify-between overflow-y-auto animate-drawer rounded-s-[32px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              {/* Drawer Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-full bg-[#B85A34] text-white flex items-center justify-center font-display text-lg font-bold">
                    {locale === "ar" ? "س" : "S"}
                  </span>
                  <div>
                    <p className="font-display text-xl font-bold text-[#1D1B18] leading-none">
                      {t(locale, "brand")}
                    </p>
                    <p className="text-[11px] text-[#8A8176] mt-0.5">
                      {t(locale, "tagline")}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="glass-pill w-9 h-9 rounded-full flex items-center justify-center text-[#1D1B18]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Navigation List */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#8A8176] px-2 mb-2">
                  {locale === "ar" ? "التنقل" : "Navigate"}
                </p>
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={`group flex items-center justify-between gap-3 p-3 rounded-2xl transition-all duration-200 ${
                        active
                          ? "bg-white shadow-[0_4px_16px_rgba(72,54,34,0.08)] border border-white"
                          : "hover:bg-white/55 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            active
                              ? "bg-[#B85A34] text-white"
                              : "bg-[#1D1B18]/[0.05] text-[#1D1B18] group-hover:bg-[#1D1B18]/[0.09]"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#1D1B18] leading-tight">
                            {item.label}
                          </p>
                          <p className="text-[11px] text-[#8A8176] truncate mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#8A8176] shrink-0 rtl:rotate-180 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  );
                })}
              </div>

              {/* Preferences */}
              <div className="space-y-2 pt-2 border-t border-[#1D1B18]/[0.06]">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#8A8176] px-2">
                  {locale === "ar" ? "التفضيلات" : "Preferences"}
                </p>
                <button
                  onClick={toggleLocale}
                  className="w-full glass-pill flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold text-[#1D1B18]"
                >
                  <span className="flex items-center gap-2.5">
                    <Globe className="w-4 h-4 text-[#B85A34]" />
                    {locale === "en" ? "Switch to العربية (RTL)" : "التبديل إلى English"}
                  </span>
                  <span className="text-xs text-[#8A8176]">
                    {locale === "en" ? "AR" : "EN"}
                  </span>
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setAreaOpen(true);
                  }}
                  className="w-full glass-pill flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold text-[#1D1B18]"
                >
                  <span className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-[#B85A34]" />
                    {locationLabel[locale]}
                  </span>
                  <span className="text-xs text-[#8A8176]">
                    {locale === "ar" ? "تغيير" : "Change"}
                  </span>
                </button>
              </div>
            </div>

            {/* Footer status badge */}
            <div className="pt-6 space-y-2">
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#1D1B18]/[0.04] text-xs font-medium text-[#5E574E]">
                <span
                  className={`w-2 h-2 rounded-full ${
                    runtimeModes.googlePlaces === "live" ? "bg-emerald-600" : "bg-[#B85A34]"
                  }`}
                />
                <span>
                  {runtimeModes.googlePlaces === "live"
                    ? t(locale, "liveBadge")
                    : t(locale, "demoBadge")}
                </span>
              </div>
              <p className="text-[10px] text-[#8A8176] px-1 leading-relaxed">
                {locale === "ar"
                  ? "متوافق مع شروط Google Maps Platform. لا يتم حفظ التقييمات أو الصور."
                  : "Google Places compliant: only place_id stored long-term."}
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Liquid Glass Area Picker Sheet */}
      {areaOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1D1B18]/25 backdrop-blur-sm animate-backdrop flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setAreaOpen(false)}
        >
          <div
            className="w-full sm:max-w-md glass-strong rounded-t-[32px] sm:rounded-[32px] p-5 sm:p-6 animate-sheet sm:animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#1D1B18]">
                  {locale === "ar" ? "اختر المنطقة" : "Choose your area"}
                </h2>
                <p className="text-xs text-[#8A8176] mt-0.5">
                  {locale === "ar"
                    ? "لعرض المطاعم وأوقات القيادة القريبة"
                    : "For nearby spots & live drive times"}
                </p>
              </div>
              <button
                onClick={() => setAreaOpen(false)}
                className="glass-pill p-2 rounded-full text-[#5E574E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={async () => {
                await requestGeolocation();
                setAreaOpen(false);
              }}
              disabled={locating}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#B85A34] hover:bg-[#9E4A28] text-white font-semibold text-sm mb-4 transition-all active:scale-[0.98] shadow-sm"
            >
              <Navigation className="w-4 h-4" />
              {locating ? t(locale, "locating") : t(locale, "useLocation")}
            </button>

            <div className="grid grid-cols-2 gap-2">
              {KUWAIT_AREAS.map((area) => (
                <button
                  key={area.id}
                  onClick={() => {
                    setSelectedAreaId(area.id);
                    setAreaOpen(false);
                  }}
                  className={`px-3.5 py-2.5 rounded-2xl text-start text-sm font-semibold transition-all ${
                    selectedAreaId === area.id
                      ? "bg-white text-[#B85A34] shadow-[0_4px_14px_rgba(72,54,34,0.08)] border border-white"
                      : "bg-[#1D1B18]/[0.03] text-[#1D1B18] border border-transparent hover:bg-white/60"
                  }`}
                >
                  {area[locale]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
