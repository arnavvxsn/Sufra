"use client";

import React, { useState } from "react";
import { X, CheckCircle2, Users, Calendar, CreditCard, Share2 } from "lucide-react";
import type { Restaurant, Reservation } from "@/lib/types";
import { useSufra } from "@/context/SufraProvider";
import { formatKwd, t } from "@/lib/i18n-helpers";

interface Props {
  restaurant: Restaurant;
  onClose: () => void;
}

export function BookingModal({ restaurant, onClose }: Props) {
  const { locale, userProfile, createReservation } = useSufra();
  const [partySize, setPartySize] = useState(userProfile.usualPartySize || 4);
  const [date, setDate] = useState("Today");
  const [timeSlot, setTimeSlot] = useState(restaurant.availability.slots[0] || "8:00 PM");
  const [seating, setSeating] = useState<Reservation["seating"]>(
    restaurant.amenities.familySection ? "Family section" : "Any"
  );
  const [occasion, setOccasion] = useState<Reservation["occasion"]>("None");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<Reservation["paymentMethod"]>("KNET");
  const [includePreOrder, setIncludePreOrder] = useState(false);
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);

  const depositTotal = (restaurant.depositKwd || 0) * (partySize > 6 ? 1 : 1);

  const handleConfirm = () => {
    const res = createReservation({
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      date,
      timeSlot,
      partySize,
      seating,
      occasion,
      notes,
      depositKwd: depositTotal,
      paymentMethod,
      preOrderItems: includePreOrder
        ? restaurant.menu.slice(0, 2).map((m) => ({
            id: m.id,
            name: m.name[locale],
            priceKwd: m.priceKwd,
            qty: 1,
          }))
        : undefined,
    });
    setConfirmed(res);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1D1B18]/25 backdrop-blur-sm animate-backdrop flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto glass-strong rounded-t-[32px] sm:rounded-[32px] p-5 sm:p-6 animate-sheet sm:animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1C1917]">
              {confirmed
                ? locale === "ar"
                  ? "تم تأكيد طاولتك!"
                  : "Table confirmed!"
                : `${t(locale, "bookTable")} · ${restaurant.name[locale]}`}
            </h2>
            <p className="text-xs text-[#8C857D] mt-0.5">
              {restaurant.area[locale]} · {restaurant.hoursLabel[locale]}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#F3EFEA] text-[#57534E]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmed ? (
          <div className="space-y-4 text-center py-2">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-[#8C857D] font-semibold">
                {locale === "ar" ? "رمز الحجز" : "Booking Code"}
              </p>
              <p className="font-display text-4xl font-bold tracking-wider text-[#1C1917] mt-1">
                {confirmed.bookingCode}
              </p>
            </div>
            <div className="bg-[#FAF8F5] border border-[#E8E2DA] rounded-2xl p-4 text-sm space-y-1.5 text-start">
              <p>
                <span className="text-[#8C857D]">{locale === "ar" ? "الموعد:" : "When:"}</span>{" "}
                <strong className="text-[#1C1917]">{confirmed.date}, {confirmed.timeSlot}</strong>
              </p>
              <p>
                <span className="text-[#8C857D]">{locale === "ar" ? "الضيوف:" : "Guests:"}</span>{" "}
                <strong className="text-[#1C1917]">{confirmed.partySize} · {confirmed.seating}</strong>
              </p>
              <p>
                <span className="text-[#8C857D]">{locale === "ar" ? "الدفع:" : "Payment:"}</span>{" "}
                <strong className="text-[#1C1917]">
                  {confirmed.depositKwd > 0
                    ? `${formatKwd(confirmed.depositKwd, locale)} (${confirmed.paymentMethod})`
                    : locale === "ar"
                    ? "لا يوجد عربون"
                    : "No deposit required"}
                </strong>
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Sufra booking confirmed at ${restaurant.name.en} — ${confirmed.date} at ${confirmed.timeSlot} for ${confirmed.partySize}. Code: ${confirmed.bookingCode}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-xl border border-[#E8E2DA] bg-white hover:bg-[#FAF8F5] text-sm font-semibold text-[#1C1917]"
              >
                <Share2 className="w-4 h-4" />
                WhatsApp
              </a>
              <button
                onClick={onClose}
                className="py-3 rounded-xl bg-[#1C1917] hover:bg-black text-white text-sm font-semibold"
              >
                {locale === "ar" ? "تم" : "Done"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Party size */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#57534E] mb-2">
                <Users className="w-3.5 h-3.5" />
                {locale === "ar" ? "عدد الأشخاص" : "Party size"}
              </label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setPartySize((p) => Math.max(1, p - 1))}
                  className="w-10 h-10 rounded-xl border border-[#E8E2DA] font-bold text-lg hover:bg-[#FAF8F5]"
                >
                  −
                </button>
                <span className="text-lg font-bold w-12 text-center">{partySize}</span>
                <button
                  onClick={() => setPartySize((p) => Math.min(20, p + 1))}
                  className="w-10 h-10 rounded-xl border border-[#E8E2DA] font-bold text-lg hover:bg-[#FAF8F5]"
                >
                  +
                </button>
                {partySize >= 12 && (
                  <span className="text-xs text-[#C2592B] font-medium">
                    {locale === "ar" ? "طلب مجموعة كبيرة" : "Large group / majlis"}
                  </span>
                )}
              </div>
            </div>

            {/* Date */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#57534E] mb-2">
                <Calendar className="w-3.5 h-3.5" />
                {locale === "ar" ? "اليوم" : "Date"}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {["Today", "Tomorrow", "Friday"].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDate(d)}
                    className={`py-2 rounded-xl border text-xs font-semibold transition-all ${
                      date === d
                        ? "bg-[#1C1917] text-white border-[#1C1917]"
                        : "bg-[#FAF8F5] text-[#1C1917] border-[#E8E2DA]"
                    }`}
                  >
                    {d === "Today" && locale === "ar"
                      ? "اليوم"
                      : d === "Tomorrow" && locale === "ar"
                      ? "غداً"
                      : d === "Friday" && locale === "ar"
                      ? "الجمعة"
                      : d}
                  </button>
                ))}
              </div>
            </div>

            {/* Slots */}
            <div>
              <label className="block text-xs font-semibold text-[#57534E] mb-2">
                {locale === "ar" ? "الأوقات المتاحة" : "Available slots"}
              </label>
              <div className="flex flex-wrap gap-2">
                {restaurant.availability.slots.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setTimeSlot(slot)}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${
                      timeSlot === slot
                        ? "bg-[#C2592B] text-white border-[#C2592B]"
                        : "bg-white text-[#1C1917] border-[#E8E2DA] hover:border-[#C2592B]/50"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Seating & Occasion */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1.5">
                  {locale === "ar" ? "نوع الجلسة" : "Seating"}
                </label>
                <select
                  value={seating}
                  onChange={(e) => setSeating(e.target.value as Reservation["seating"])}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2DA] bg-[#FAF8F5] text-sm font-medium"
                >
                  <option value="Any">{locale === "ar" ? "أي جلسة" : "Any"}</option>
                  <option value="Indoor">{locale === "ar" ? "داخلي" : "Indoor"}</option>
                  <option value="Outdoor">{locale === "ar" ? "خارجي" : "Outdoor"}</option>
                  <option value="Family section">{locale === "ar" ? "قسم عائلات" : "Family section"}</option>
                  <option value="Private room">{locale === "ar" ? "غرفة خاصة" : "Private room"}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#57534E] mb-1.5">
                  {locale === "ar" ? "المناسبة" : "Occasion"}
                </label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value as Reservation["occasion"])}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E8E2DA] bg-[#FAF8F5] text-sm font-medium"
                >
                  <option value="None">{locale === "ar" ? "عادي" : "None"}</option>
                  <option value="Family Friday">{locale === "ar" ? "جمعة عائلية" : "Family Friday"}</option>
                  <option value="Business">{locale === "ar" ? "عمل" : "Business"}</option>
                  <option value="Birthday">{locale === "ar" ? "عيد ميلاد" : "Birthday"}</option>
                  <option value="Anniversary">{locale === "ar" ? "ذكرى" : "Anniversary"}</option>
                  <option value="Iftar">{locale === "ar" ? "إفطار" : "Iftar"}</option>
                </select>
              </div>
            </div>

            {/* Optional pre-order */}
            <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] cursor-pointer">
              <div>
                <p className="text-xs font-semibold text-[#1C1917]">
                  {locale === "ar" ? "اطلب مسبقاً (ميزة تجريبية)" : "Add signature dishes ahead (V1.5 preview)"}
                </p>
                <p className="text-[11px] text-[#8C857D]">
                  {locale === "ar" ? "تجهز عند وصولك" : "Kitchen fires right as you arrive"}
                </p>
              </div>
              <input
                type="checkbox"
                checked={includePreOrder}
                onChange={(e) => setIncludePreOrder(e.target.checked)}
                className="w-4 h-4 accent-[#C2592B]"
              />
            </label>

            {/* Payment method */}
            {depositTotal > 0 && (
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#57534E] mb-2">
                  <CreditCard className="w-3.5 h-3.5" />
                  {locale === "ar"
                    ? `عربون قابل للخصم: ${formatKwd(depositTotal, locale)}`
                    : `Deposit deducted from bill: ${formatKwd(depositTotal, locale)}`}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["KNET", "Apple Pay", "Card"] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setPaymentMethod(m)}
                      className={`py-2 px-2 rounded-xl border text-xs font-semibold ${
                        paymentMethod === m
                          ? "bg-[#FDF2EC] border-[#C2592B] text-[#C2592B]"
                          : "bg-white border-[#E8E2DA] text-[#57534E]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                locale === "ar"
                  ? "ملاحظات (كرسي أطفال، دخول كرسي متحرك...)"
                  : "Special requests (high chair, wheelchair table, quiet corner...)"
              }
              rows={2}
              className="w-full px-3 py-2 rounded-xl border border-[#E8E2DA] bg-[#FAF8F5] text-sm"
            />

            <p className="text-[11px] text-[#8C857D] leading-relaxed">
              {restaurant.cancellationPolicy[locale]}
            </p>

            <button
              onClick={handleConfirm}
              className="w-full py-3.5 rounded-2xl bg-[#C2592B] hover:bg-[#A84920] text-white font-bold text-sm shadow-sm transition-colors"
            >
              {depositTotal > 0
                ? locale === "ar"
                  ? `تأكيد ودفع العربون ${formatKwd(depositTotal, locale)}`
                  : `Confirm & pay deposit ${formatKwd(depositTotal, locale)}`
                : locale === "ar"
                ? "تأكيد الحجز الفوري"
                : "Confirm instant booking"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
