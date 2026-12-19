"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Ticket, Copy, Check, Bookmark, Sparkles, ArrowRight } from "lucide-react";
import { useSufra } from "@/context/SufraProvider";
import { VOUCHER_CATEGORIES } from "@/lib/data/vouchers";
import { formatKwd } from "@/lib/format";

export default function VouchersPage() {
  const {
    locale,
    vouchers,
    claimedVoucherIds,
    toggleClaimVoucher,
    copyVoucherCode,
  } = useSufra();

  const [category, setCategory] = useState<string>("all");
  const [tab, setTab] = useState<"browse" | "wallet">("browse");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const base =
      tab === "wallet"
        ? vouchers.filter((v) => claimedVoucherIds.includes(v.id))
        : vouchers;
    if (category === "all") return base;
    return base.filter((v) => v.category === category);
  }, [vouchers, claimedVoucherIds, category, tab]);

  const handleCopy = (id: string, code: string) => {
    copyVoucherCode(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 pt-8 space-y-8 animate-fade-up">
      {/* Torn Parchment Hero */}
      <section className="parchment-torn rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#9E4320] bg-[#9E4320]/10 px-3 py-1 rounded-full">
              <Ticket className="w-3.5 h-3.5" />
              {locale === "ar" ? "قسائم وعروض الكويت" : "Kuwait Dining Vouchers"}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#2A1F14] mt-3 leading-[1.08]">
              {locale === "ar"
                ? "وفر على طاولتك المفضلة"
                : "Dine well, save along the way."}
            </h1>
            <p className="text-sm sm:text-base text-[#5E4E3D] mt-2 leading-relaxed">
              {locale === "ar"
                ? "قسائم حصرية وعروض غداء وقهوة في مطاعم الكويت — انسخ الكود واحفظه في محفظتك."
                : "Hand-curated dine-in perks, lunch discounts, and coffee vouchers across Kuwait. Save to your wallet and show at the table."}
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-full bg-[#2A1F14]/[0.07] self-start">
            <button
              onClick={() => setTab("browse")}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                tab === "browse"
                  ? "bg-[#FCF6E7] text-[#2A1F14] shadow-sm"
                  : "text-[#5E4E3D]"
              }`}
            >
              {locale === "ar" ? "كل القسائم" : "Explore"} ({vouchers.length})
            </button>
            <button
              onClick={() => setTab("wallet")}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                tab === "wallet"
                  ? "bg-[#9E4320] text-white shadow-sm"
                  : "text-[#5E4E3D]"
              }`}
            >
              {locale === "ar" ? "محفظتي" : "My Wallet"} ({claimedVoucherIds.length})
            </button>
          </div>
        </div>
      </section>

      {/* Category Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {VOUCHER_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
              category === c.id
                ? "bg-[#2A1F14] text-[#FCF6E7] shadow-sm"
                : "glass-pill text-[#2A1F14]"
            }`}
          >
            {c[locale]}
          </button>
        ))}
      </div>

      {/* Voucher Tickets Grid */}
      {visible.length === 0 ? (
        <div className="glass rounded-3xl p-10 text-center space-y-3">
          <Ticket className="w-8 h-8 text-[#9E4320] mx-auto" />
          <p className="font-display text-xl font-bold text-[#2A1F14]">
            {locale === "ar" ? "محفظتك فارغة حالياً" : "No vouchers saved yet"}
          </p>
          <p className="text-sm text-[#5E4E3D]">
            {locale === "ar"
              ? "اضغط على حفظ لإضافة القسائم إلى محفظتك."
              : "Tap Save on any deal to keep it ready for your next table."}
          </p>
          <button
            onClick={() => {
              setTab("browse");
              setCategory("all");
            }}
            className="px-5 py-2.5 rounded-full bg-[#9E4320] text-white text-sm font-semibold"
          >
            {locale === "ar" ? "تصفح العروض" : "Browse vouchers"}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visible.map((v) => {
            const saved = claimedVoucherIds.includes(v.id);
            const copied = copiedId === v.id;
            return (
              <article
                key={v.id}
                className="voucher-ticket rounded-[26px] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1 bg-[#9E4320] text-[#FCF6E7] text-xs font-extrabold tracking-wide px-3 py-1 rounded-full shadow-sm">
                      <Sparkles className="w-3 h-3" />
                      {v.discountLabel[locale]}
                    </span>
                    <button
                      onClick={() => toggleClaimVoucher(v.id)}
                      className={`glass-pill w-8 h-8 rounded-full flex items-center justify-center ${
                        saved ? "text-[#9E4320]" : "text-[#5E4E3D]"
                      }`}
                      aria-label="Save voucher"
                    >
                      <Bookmark
                        className={`w-4 h-4 ${saved ? "fill-[#9E4320]" : ""}`}
                      />
                    </button>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#86735C]">
                      {v.restaurantName[locale]} · {v.area[locale]}
                    </p>
                    <h2 className="font-display text-xl font-bold text-[#2A1F14] mt-1 leading-snug">
                      {v.title[locale]}
                    </h2>
                    <p className="text-xs text-[#5E4E3D] mt-1.5 leading-relaxed">
                      {v.description[locale]}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-dashed border-[#9E7A48]/35">
                  <div className="flex items-center justify-between text-[11px] text-[#86735C] font-medium">
                    <span>
                      {v.minSpendKwd
                        ? `${locale === "ar" ? "الحد الأدنى" : "Min spend"} ${formatKwd(
                            v.minSpendKwd,
                            locale
                          )}`
                        : locale === "ar"
                        ? "بدون حد أدنى"
                        : "No minimum spend"}
                    </span>
                    <span>{v.expiresLabel[locale]}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(v.id, v.code)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#2A1F14] hover:bg-[#3F3021] text-[#FCF6E7] text-xs font-bold tracking-wider transition-all active:scale-95"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{locale === "ar" ? "تم النسخ!" : "COPIED"}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{v.code}</span>
                        </>
                      )}
                    </button>
                    {v.restaurantId && (
                      <Link
                        href={`/restaurant/${v.restaurantId}`}
                        className="glass-pill p-2.5 rounded-xl text-[#2A1F14] hover:text-[#9E4320]"
                        aria-label="Open restaurant"
                      >
                        <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="text-[11px] text-[#86735C] text-center">
        {locale === "ar"
          ? "ملاحظة: العروض المعروضة نماذج تجريبية قابلة للإدارة من لوحة سفرة هوست وقاعدة بيانات Supabase."
          : "Sample launch vouchers shown for preview. Restaurant owners can publish & verify live deals via Sufra Host and Supabase."}
      </p>
    </div>
  );
}
