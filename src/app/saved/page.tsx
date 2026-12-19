"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Heart,
  Star,
  UserCheck,
  LogOut,
  ShieldCheck,
  Ticket,
  Mail,
} from "lucide-react";
import { useSufra } from "@/context/SufraProvider";
import { RestaurantCard } from "@/components/RestaurantCard";
import { formatKwd } from "@/lib/format";
import { t } from "@/lib/i18n";

export default function SavedPage() {
  const {
    locale,
    restaurants,
    savedIds,
    vouchers,
    claimedVoucherIds,
    copyVoucherCode,
    reservations,
    cancelReservation,
    dishRatings,
    userProfile,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    signInLocal,
    signOut,
    runtimeModes,
  } = useSufra();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("+965 ");
  const [authError, setAuthError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const savedRestaurants = restaurants.filter((r) => savedIds.includes(r.id));
  const savedVouchers = vouchers.filter((v) => claimedVoucherIds.includes(v.id));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!email.trim()) {
      setAuthError(locale === "ar" ? "أدخل بريدك الإلكتروني" : "Please enter your email.");
      return;
    }

    if (runtimeModes.firebaseAuth === "live") {
      if (password.length < 6) {
        setAuthError(
          locale === "ar"
            ? "كلمة المرور يجب أن تكون 6 أحرف على الأقل"
            : "Password must be at least 6 characters."
        );
        return;
      }
      setBusy(true);
      const err =
        mode === "signup"
          ? await signUpWithEmail(name, email, password)
          : await signInWithEmail(email, password);
      setBusy(false);
      if (err) setAuthError(err);
    } else {
      signInLocal(name || email.split("@")[0], email, phone);
    }
  };

  const handleGoogle = async () => {
    setAuthError(null);
    setBusy(true);
    const err = await signInWithGoogle();
    setBusy(false);
    if (err) setAuthError(err);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 pt-8 space-y-8 animate-fade-up">
      {/* Firebase Auth / Profile Banner */}
      <section className="parchment-torn rounded-[30px] p-5 sm:p-7">
        {userProfile.signedIn ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {userProfile.photoUrl ? (
                <img
                  src={userProfile.photoUrl}
                  alt={userProfile.name}
                  className="w-12 h-12 rounded-full border-2 border-white shadow-sm object-cover"
                />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-[#9E4320]/12 text-[#9E4320] flex items-center justify-center">
                  <UserCheck className="w-6 h-6" />
                </div>
              )}
              <div>
                <h1 className="font-display text-2xl font-bold text-[#2A1F14]">
                  {userProfile.name}
                </h1>
                <p className="text-xs text-[#5E4E3D]">
                  {userProfile.email}
                  {userProfile.authProvider?.startsWith("firebase")
                    ? " · Firebase Verified"
                    : " · Local Profile"}
                </p>
              </div>
            </div>
            <button
              onClick={signOut}
              className="glass-pill self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-[#2A1F14]"
            >
              <LogOut className="w-3.5 h-3.5" />
              {t(locale, "signOut")}
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#9E4320]">
                  {runtimeModes.firebaseAuth === "live"
                    ? "Firebase Auth · Live"
                    : locale === "ar"
                    ? "جاهز للربط مع Firebase"
                    : "Firebase Auth Ready"}
                </span>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2A1F14] mt-1">
                  {mode === "signup"
                    ? locale === "ar"
                      ? "إنشاء حساب جديد"
                      : "Create your Sufra account"
                    : locale === "ar"
                    ? "سجّل الدخول لحفظ ذوقك وقسائمك"
                    : "Sign in to sync favourites & vouchers"}
                </h1>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-full bg-[#2A1F14]/[0.07] self-start">
                <button
                  onClick={() => setMode("signin")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                    mode === "signin" ? "bg-[#FCF6E7] text-[#2A1F14] shadow-sm" : "text-[#5E4E3D]"
                  }`}
                >
                  {locale === "ar" ? "دخول" : "Sign in"}
                </button>
                <button
                  onClick={() => setMode("signup")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                    mode === "signup" ? "bg-[#FCF6E7] text-[#2A1F14] shadow-sm" : "text-[#5E4E3D]"
                  }`}
                >
                  {locale === "ar" ? "حساب جديد" : "Sign up"}
                </button>
              </div>
            </div>

            <button
              onClick={handleGoogle}
              disabled={busy}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-full bg-white hover:bg-[#FCF6E7] border border-[#2A1F14]/15 text-sm font-bold text-[#2A1F14] shadow-sm transition-all active:scale-95"
            >
              <Mail className="w-4 h-4 text-[#9E4320]" />
              {locale === "ar" ? "المتابعة باستخدام Google" : "Continue with Google"}
            </button>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              {mode === "signup" || runtimeModes.firebaseAuth !== "live" ? (
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={locale === "ar" ? "الاسم الكامل" : "Full name"}
                  className="px-4 py-2.5 rounded-2xl border border-white bg-white/80 text-sm outline-none focus:border-[#9E4320]"
                />
              ) : null}
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={locale === "ar" ? "البريد الإلكتروني" : "Email address"}
                className="px-4 py-2.5 rounded-2xl border border-white bg-white/80 text-sm outline-none focus:border-[#9E4320]"
              />
              {runtimeModes.firebaseAuth === "live" ? (
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={locale === "ar" ? "كلمة المرور" : "Password (6+ chars)"}
                  className="px-4 py-2.5 rounded-2xl border border-white bg-white/80 text-sm outline-none focus:border-[#9E4320]"
                />
              ) : (
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+965"
                  className="px-4 py-2.5 rounded-2xl border border-white bg-white/80 text-sm outline-none focus:border-[#9E4320]"
                />
              )}
              <button
                type="submit"
                disabled={busy}
                className="py-2.5 px-5 rounded-2xl bg-[#9E4320] hover:bg-[#833619] text-white font-bold text-sm transition-all active:scale-95"
              >
                {busy
                  ? "..."
                  : mode === "signup"
                  ? locale === "ar"
                    ? "إنشاء حساب"
                    : "Create account"
                  : t(locale, "signIn")}
              </button>
            </form>

            {authError && (
              <p className="text-xs font-medium text-[#9E4320] bg-[#9E4320]/10 px-3.5 py-2 rounded-xl">
                {authError}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Saved Vouchers Wallet */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[#2A1F14] flex items-center gap-2">
            <Ticket className="w-5 h-5 text-[#9E4320]" />
            {locale === "ar" ? "محفظة القسائم" : "Voucher wallet"} ({savedVouchers.length})
          </h2>
          <Link href="/vouchers" className="text-xs font-semibold text-[#9E4320] hover:underline">
            {locale === "ar" ? "تصفح العروض ←" : "Browse deals →"}
          </Link>
        </div>
        {savedVouchers.length === 0 ? (
          <p className="text-sm text-[#86735C]">
            {locale === "ar"
              ? "لم تحفظ أي قسائم بعد."
              : "No vouchers saved yet — visit Vouchers to clip dining perks."}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedVouchers.map((v) => (
              <div
                key={v.id}
                className="voucher-ticket rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9E4320]">
                    {v.discountLabel[locale]}
                  </p>
                  <p className="font-bold text-sm text-[#2A1F14] truncate">{v.title[locale]}</p>
                  <p className="text-xs text-[#86735C]">{v.restaurantName[locale]}</p>
                </div>
                <button
                  onClick={() => copyVoucherCode(v.code)}
                  className="shrink-0 px-3 py-1.5 rounded-xl bg-[#2A1F14] text-[#FCF6E7] text-[11px] font-bold"
                >
                  {v.code}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bookings */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#2A1F14] flex items-center gap-2">
          <CalendarCheck className="w-5 h-5 text-[#9E4320]" />
          {locale === "ar" ? "حجوزاتي" : "Your bookings"} ({reservations.length})
        </h2>
        {reservations.length === 0 ? (
          <p className="text-sm text-[#86735C]">
            {locale === "ar"
              ? "لا توجد حجوزات حالياً."
              : "No bookings yet — book any restaurant table to see your code here."}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {reservations.map((res) => (
              <div
                key={res.id}
                className="glass rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold bg-white/80 px-2 py-0.5 rounded-lg">
                      {res.bookingCode}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        res.status === "confirmed"
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-stone-200 text-stone-600"
                      }`}
                    >
                      {res.status}
                    </span>
                  </div>
                  <Link
                    href={`/restaurant/${res.restaurantId}`}
                    className="font-display text-lg font-bold text-[#2A1F14] hover:text-[#9E4320]"
                  >
                    {res.restaurantName[locale]}
                  </Link>
                  <p className="text-xs text-[#5E4E3D]">
                    {res.date} · {res.timeSlot} · {res.partySize} guests · {res.seating}
                    {res.depositKwd > 0 && ` · ${formatKwd(res.depositKwd, locale)}`}
                  </p>
                </div>
                {res.status === "confirmed" && (
                  <button
                    onClick={() => cancelReservation(res.id)}
                    className="text-xs font-semibold text-red-700 hover:underline shrink-0"
                  >
                    {locale === "ar" ? "إلغاء" : "Cancel"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Saved Restaurants */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#2A1F14] flex items-center gap-2">
          <Heart className="w-5 h-5 text-[#9E4320]" />
          {locale === "ar" ? "المطاعم المحفوظة" : "Saved favourites"} ({savedRestaurants.length})
        </h2>
        {savedRestaurants.length === 0 ? (
          <p className="text-sm text-[#86735C]">
            {locale === "ar"
              ? "اضغط على رمز القلب في أي مطعم لحفظه هنا."
              : "Tap the heart on any restaurant to save it here."}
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
      {dishRatings.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#2A1F14] flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
            {locale === "ar" ? "تقييمات أطباقك" : "Your dish ratings"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {dishRatings.map((dr, i) => {
              const rest = restaurants.find((r) => r.id === dr.restaurantId);
              return (
                <div
                  key={`${dr.restaurantId}-${dr.dishName}-${i}`}
                  className="glass rounded-2xl p-3.5 flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold text-sm text-[#2A1F14]">{dr.dishName}</p>
                    <p className="text-xs text-[#86735C]">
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
      )}

      <div className="flex items-start gap-2.5 p-4 rounded-2xl glass text-xs text-[#5E4E3D]">
        <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
        <p>{t(locale, "privacyNote")}</p>
      </div>
    </div>
  );
}
