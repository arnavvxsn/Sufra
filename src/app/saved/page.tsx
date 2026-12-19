"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CalendarCheck, Heart, Star, UserCheck, LogOut, ShieldCheck } from "lucide-react";
import { useSufra } from "@/context/SufraProvider";
import { RestaurantCard } from "@/components/RestaurantCard";
import { formatKwd } from "@/lib/format";
import { t } from "@/lib/i18n";

export default function SavedPage() {
  const {
    locale,
    restaurants,
    savedIds,
    reservations,
    cancelReservation,
    dishRatings,
    userProfile,
    signInDemo,
    signOut,
  } = useSufra();

  const [name, setName] = useState("Shezad");
  const [email, setEmail] = useState("diner@sufra.kw");
  const [phone, setPhone] = useState("+965 9876 5432");

  const savedRestaurants = restaurants.filter((r) => savedIds.includes(r.id));

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 pt-6 space-y-8">
      {/* Account / Auth Banner */}
      <section className="glass-strong rounded-[32px] p-5 sm:p-6">
        {userProfile.signedIn ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#FDF2EC] text-[#C2592B] flex items-center justify-center">
                <UserCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-[#1C1917]">
                  {userProfile.name}
                </h1>
                <p className="text-xs text-[#8C857D]">
                  {userProfile.email} · {userProfile.phone}
                </p>
              </div>
            </div>
            <button
              onClick={signOut}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E8E2DA] text-xs font-semibold text-[#57534E] hover:bg-[#FAF8F5]"
            >
              <LogOut className="w-3.5 h-3.5" />
              {t(locale, "signOut")}
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              signInDemo(name, email, phone);
            }}
            className="space-y-4"
          >
            <div>
              <h1 className="font-display text-2xl font-bold text-[#1C1917]">
                {locale === "ar"
                  ? "سجّل الدخول لحفظ ذوقك وحجوزاتك"
                  : "Sign in to sync your taste profile"}
              </h1>
              <p className="text-xs text-[#8C857D] mt-0.5">
                {locale === "ar"
                  ? "جاهز للربط مع Supabase Auth و OTP (+965)."
                  : "Instant local session — ready for Supabase Auth & +965 OTP."}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={locale === "ar" ? "الاسم" : "Name"}
                className="px-3.5 py-2.5 rounded-xl border border-[#E8E2DA] bg-[#FAF8F5] text-sm"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="px-3.5 py-2.5 rounded-xl border border-[#E8E2DA] bg-[#FAF8F5] text-sm"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+965"
                className="px-3.5 py-2.5 rounded-xl border border-[#E8E2DA] bg-[#FAF8F5] text-sm"
              />
              <button
                type="submit"
                className="py-2.5 px-4 rounded-xl bg-[#C2592B] hover:bg-[#A84920] text-white font-bold text-sm"
              >
                {t(locale, "signIn")}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Bookings */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1C1917] flex items-center gap-2">
          <CalendarCheck className="w-5 h-5 text-[#C2592B]" />
          {locale === "ar" ? "حجوزاتي" : "Your bookings"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {reservations.map((res) => (
            <div
              key={res.id}
              className="bg-white border border-[#E8E2DA] rounded-2xl p-4 flex items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold bg-[#FAF8F5] border border-[#E8E2DA] px-2 py-0.5 rounded-lg">
                    {res.bookingCode}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      res.status === "confirmed"
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-stone-100 text-stone-500"
                    }`}
                  >
                    {res.status}
                  </span>
                </div>
                <Link
                  href={`/restaurant/${res.restaurantId}`}
                  className="font-display text-lg font-bold text-[#1C1917] hover:text-[#C2592B]"
                >
                  {res.restaurantName[locale]}
                </Link>
                <p className="text-xs text-[#57534E]">
                  {res.date} · {res.timeSlot} · {res.partySize} guests · {res.seating}
                  {res.depositKwd > 0 && ` · ${formatKwd(res.depositKwd, locale)}`}
                </p>
              </div>
              {res.status === "confirmed" && (
                <button
                  onClick={() => cancelReservation(res.id)}
                  className="text-xs font-semibold text-red-600 hover:underline shrink-0"
                >
                  {locale === "ar" ? "إلغاء" : "Cancel"}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Saved Restaurants */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1C1917] flex items-center gap-2">
          <Heart className="w-5 h-5 text-[#C2592B]" />
          {locale === "ar" ? "المطاعم المحفوظة" : "Saved favourites"} ({savedRestaurants.length})
        </h2>
        {savedRestaurants.length === 0 ? (
          <p className="text-sm text-[#8C857D]">
            {locale === "ar" ? "لم تحفظ أي مطعم بعد." : "Tap the heart on any restaurant to save it here."}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {savedRestaurants.map((r) => (
              <RestaurantCard key={r.id} restaurant={r} />
            ))}
          </div>
        )}
      </section>

      {/* Rated Dishes */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1C1917] flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
          {locale === "ar" ? "تقييمات أطباقك" : "Your dish ratings"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {dishRatings.map((dr, i) => {
            const rest = restaurants.find((r) => r.id === dr.restaurantId);
            return (
              <div
                key={`${dr.restaurantId}-${dr.dishName}-${i}`}
                className="bg-white border border-[#E8E2DA] rounded-2xl p-3.5 flex items-center justify-between"
              >
                <div>
                  <p className="font-bold text-sm text-[#1C1917]">{dr.dishName}</p>
                  <p className="text-xs text-[#8C857D]">
                    {rest?.name[locale] ?? dr.restaurantId} · {dr.createdAt}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 font-bold text-xs bg-amber-50 border border-amber-200 text-amber-800 px-2 py-1 rounded-lg">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  {dr.rating}/5
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Privacy compliance note */}
      <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-[#F3EFEA] text-xs text-[#57534E]">
        <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
        <p>{t(locale, "privacyNote")}</p>
      </div>
    </div>
  );
}
