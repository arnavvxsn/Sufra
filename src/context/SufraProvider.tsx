"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type {
  Locale,
  Restaurant,
  UserProfile,
  Reservation,
  DishRating,
  MenuItem,
  ReviewItem,
  SocialEmbed,
  HostTable,
  AvailabilityStatus,
} from "@/lib/types";
import { INITIAL_RESTAURANTS, KUWAIT_AREAS } from "@/lib/data/kuwait-restaurants";

interface SufraContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  restaurants: Restaurant[];
  selectedAreaId: string;
  setSelectedAreaId: (id: string) => void;
  userCoords: { lat: number; lng: number };
  locationLabel: { en: string; ar: string };
  requestGeolocation: () => Promise<void>;
  locating: boolean;
  savedIds: string[];
  toggleSave: (restaurantId: string) => void;
  userProfile: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => void;
  signInDemo: (name: string, email: string, phone: string) => void;
  signOut: () => void;
  dishRatings: DishRating[];
  rateDish: (restaurantId: string, dishName: string, rating: number) => void;
  reservations: Reservation[];
  createReservation: (res: Omit<Reservation, "id" | "bookingCode" | "createdAt" | "status">) => Reservation;
  cancelReservation: (id: string) => void;
  addReview: (restaurantId: string, review: Omit<ReviewItem, "id" | "createdAt" | "source" | "verifiedDiner">) => void;
  addMenuItems: (restaurantId: string, items: Omit<MenuItem, "id">[]) => void;
  addSocialEmbed: (restaurantId: string, embed: Omit<SocialEmbed, "id">) => void;
  cycleTableStatus: (restaurantId: string, tableId: string) => void;
  claimRestaurant: (restaurantId: string) => void;
  runtimeModes: { googlePlaces: string; claudeAi: string };
  toast: string | null;
  showToast: (msg: string) => void;
}

const DEFAULT_PROFILE: UserProfile = {
  signedIn: false,
  name: "",
  email: "",
  phone: "+965 ",
  preferredCuisines: ["Kuwaiti", "Lebanese"],
  budgetTier: "any",
  spiceLevel: "medium",
  dietary: [],
  occasions: ["Family Friday"],
  usualPartySize: 4,
  onboardingComplete: false,
};

const STORAGE_KEY = "sufra_state_v1";

const SufraContext = createContext<SufraContextValue | null>(null);

export function SufraProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [restaurants, setRestaurants] = useState<Restaurant[]>(INITIAL_RESTAURANTS);
  const [selectedAreaId, setSelectedAreaId] = useState<string>("all");
  const [userCoords, setUserCoords] = useState({ lat: 29.338, lng: 48.035 });
  const [locationLabel, setLocationLabel] = useState({ en: "All Kuwait", ar: "كل الكويت" });
  const [locating, setLocating] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>(["dar-al-hamad", "sora-omakase"]);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [dishRatings, setDishRatings] = useState<DishRating[]>([
    {
      restaurantId: "dar-al-hamad",
      dishName: "Royal Lamb Machboos",
      rating: 5,
      createdAt: "2026-12-16",
    },
  ]);
  const [reservations, setReservations] = useState<Reservation[]>([
    {
      id: "res-demo-1",
      bookingCode: "SF-4K7Q",
      restaurantId: "dar-al-hamad",
      restaurantName: { en: "Dar Al-Hamad", ar: "دار الحمد" },
      date: "Today",
      timeSlot: "8:00 PM",
      partySize: 4,
      seating: "Family section",
      occasion: "Family Friday",
      notes: "High chair if available",
      depositKwd: 5.0,
      paymentMethod: "KNET",
      status: "confirmed",
      createdAt: new Date().toISOString(),
    },
  ]);
  const [runtimeModes, setRuntimeModes] = useState({ googlePlaces: "demo", claudeAi: "demo" });
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2800);
  }, []);

  // Load persisted client state
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.locale) setLocaleState(parsed.locale);
        if (Array.isArray(parsed.savedIds)) setSavedIds(parsed.savedIds);
        if (parsed.userProfile) setUserProfile(parsed.userProfile);
        if (Array.isArray(parsed.dishRatings)) setDishRatings(parsed.dishRatings);
        if (Array.isArray(parsed.reservations)) setReservations(parsed.reservations);
        if (Array.isArray(parsed.restaurants)) setRestaurants(parsed.restaurants);
      }
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true);

    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => {
        if (d?.modes) {
          setRuntimeModes({
            googlePlaces: d.modes.googlePlaces,
            claudeAi: d.modes.claudeAi,
          });
        }
      })
      .catch(() => {});
  }, []);

  // Persist changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          locale,
          savedIds,
          userProfile,
          dishRatings,
          reservations,
          restaurants,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [hydrated, locale, savedIds, userProfile, dishRatings, reservations, restaurants]);

  // Apply RTL/LTR immediately on document root
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  const setLocale = useCallback((loc: Locale) => setLocaleState(loc), []);
  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === "en" ? "ar" : "en"));
  }, []);

  const handleSetArea = useCallback((id: string) => {
    setSelectedAreaId(id);
    const found = KUWAIT_AREAS.find((a) => a.id === id);
    if (found) {
      setUserCoords({ lat: found.lat, lng: found.lng });
      setLocationLabel({ en: found.en, ar: found.ar });
    }
  }, []);

  const requestGeolocation = useCallback(async () => {
    if (!navigator.geolocation) {
      showToast(locale === "ar" ? "الموقع غير مدعوم في هذا المتصفح" : "Geolocation not supported");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationLabel({ en: "Near you", ar: "بالقرب منك" });
        setSelectedAreaId("near-me");
        setLocating(false);
        showToast(locale === "ar" ? "تم تحديث موقعك بنجاح" : "Location updated");
      },
      () => {
        // Gracefully fall back to Salmiya/Kuwait City center
        setUserCoords({ lat: 29.3339, lng: 48.0761 });
        setLocationLabel({ en: "Salmiya (default)", ar: "السالمية (افتراضي)" });
        setLocating(false);
        showToast(
          locale === "ar"
            ? "تعذر الوصول للموقع — تم اختيار السالمية"
            : "Location denied — showing Salmiya"
        );
      },
      { timeout: 6000 }
    );
  }, [locale, showToast]);

  const toggleSave = useCallback(
    (restaurantId: string) => {
      setSavedIds((prev) => {
        const exists = prev.includes(restaurantId);
        showToast(
          exists
            ? locale === "ar" ? "تمت الإزالة من المحفوظات" : "Removed from saved"
            : locale === "ar" ? "تم الحفظ في قائمتك" : "Saved to your list"
        );
        return exists ? prev.filter((id) => id !== restaurantId) : [...prev, restaurantId];
      });
    },
    [locale, showToast]
  );

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const signInDemo = useCallback(
    (name: string, email: string, phone: string) => {
      setUserProfile((prev) => ({
        ...prev,
        signedIn: true,
        name: name || "Diner",
        email,
        phone,
      }));
      showToast(locale === "ar" ? `أهلاً بك ${name}` : `Welcome, ${name}`);
    },
    [locale, showToast]
  );

  const signOut = useCallback(() => {
    setUserProfile((prev) => ({ ...prev, signedIn: false }));
    showToast(locale === "ar" ? "تم تسجيل الخروج" : "Signed out");
  }, [locale, showToast]);

  const rateDish = useCallback(
    (restaurantId: string, dishName: string, rating: number) => {
      setDishRatings((prev) => {
        const filtered = prev.filter(
          (d) => !(d.restaurantId === restaurantId && d.dishName === dishName)
        );
        return [
          { restaurantId, dishName, rating, createdAt: new Date().toISOString().slice(0, 10) },
          ...filtered,
        ];
      });
      showToast(
        locale === "ar"
          ? `تم تقييم ${dishName} (${rating}/5)`
          : `Rated ${dishName} (${rating}/5) — taste profile updated`
      );
    },
    [locale, showToast]
  );

  const createReservation = useCallback(
    (res: Omit<Reservation, "id" | "bookingCode" | "createdAt" | "status">) => {
      const code =
        "SF-" +
        Math.random()
          .toString(36)
          .substring(2, 6)
          .toUpperCase();
      const created: Reservation = {
        ...res,
        id: `res-${Date.now()}`,
        bookingCode: code,
        status: "confirmed",
        createdAt: new Date().toISOString(),
      };
      setReservations((prev) => [created, ...prev]);
      showToast(
        locale === "ar" ? `تم تأكيد الحجز ${code}` : `Booking confirmed · ${code}`
      );
      return created;
    },
    [locale, showToast]
  );

  const cancelReservation = useCallback(
    (id: string) => {
      setReservations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: "cancelled" } : r))
      );
      showToast(locale === "ar" ? "تم إلغاء الحجز" : "Booking cancelled");
    },
    [locale, showToast]
  );

  const addReview = useCallback(
    (
      restaurantId: string,
      review: Omit<ReviewItem, "id" | "createdAt" | "source" | "verifiedDiner">
    ) => {
      const newRev: ReviewItem = {
        ...review,
        id: `rev-${Date.now()}`,
        createdAt: locale === "ar" ? "الآن" : "Just now",
        source: "sufra",
        verifiedDiner: true,
      };
      setRestaurants((prev) =>
        prev.map((r) =>
          r.id === restaurantId ? { ...r, reviews: [newRev, ...r.reviews] } : r
        )
      );
      showToast(locale === "ar" ? "شكراً! تم نشر تقييمك" : "Thanks! Your review is live");
    },
    [locale, showToast]
  );

  const addMenuItems = useCallback(
    (restaurantId: string, items: Omit<MenuItem, "id">[]) => {
      const enriched = items.map((item, idx) => ({
        ...item,
        id: `ai-${Date.now()}-${idx}`,
      }));
      setRestaurants((prev) =>
        prev.map((r) =>
          r.id === restaurantId ? { ...r, menu: [...enriched, ...r.menu] } : r
        )
      );
      showToast(
        locale === "ar"
          ? `تمت إضافة ${enriched.length} أصناف إلى القائمة`
          : `Added ${enriched.length} AI-parsed items to menu`
      );
    },
    [locale, showToast]
  );

  const addSocialEmbed = useCallback(
    (restaurantId: string, embed: Omit<SocialEmbed, "id">) => {
      const created: SocialEmbed = { ...embed, id: `se-${Date.now()}` };
      setRestaurants((prev) =>
        prev.map((r) =>
          r.id === restaurantId
            ? { ...r, socialEmbeds: [created, ...r.socialEmbeds] }
            : r
        )
      );
      showToast(locale === "ar" ? "تمت إضافة المنشور" : "Social embed curated");
    },
    [locale, showToast]
  );

  const cycleTableStatus = useCallback(
    (restaurantId: string, tableId: string) => {
      const order: HostTable["status"][] = ["free", "booked_soon", "occupied", "blocked"];
      setRestaurants((prev) =>
        prev.map((r) => {
          if (r.id !== restaurantId) return r;
          const updatedTables = r.tables.map((tbl) => {
            if (tbl.id !== tableId) return tbl;
            const nextStatus = order[(order.indexOf(tbl.status) + 1) % order.length];
            return { ...tbl, status: nextStatus };
          });
          const freeCount = updatedTables.filter((tbl) => tbl.status === "free").length;
          const status: AvailabilityStatus =
            freeCount > 0 ? "free_now" : r.availability.nextSlot ? "free_soon" : "full";
          return {
            ...r,
            tables: updatedTables,
            availability: { ...r.availability, freeTablesCount: freeCount, status },
          };
        })
      );
    },
    []
  );

  const claimRestaurant = useCallback(
    (restaurantId: string) => {
      setRestaurants((prev) =>
        prev.map((r) => (r.id === restaurantId ? { ...r, isClaimed: true } : r))
      );
      showToast(
        locale === "ar"
          ? "تم تسجيل المطعم بنجاح!"
          : "Restaurant claimed — welcome to Sufra Host!"
      );
    },
    [locale, showToast]
  );

  return (
    <SufraContext.Provider
      value={{
        locale,
        setLocale,
        toggleLocale,
        restaurants,
        selectedAreaId,
        setSelectedAreaId: handleSetArea,
        userCoords,
        locationLabel,
        requestGeolocation,
        locating,
        savedIds,
        toggleSave,
        userProfile,
        updateProfile,
        signInDemo,
        signOut,
        dishRatings,
        rateDish,
        reservations,
        createReservation,
        cancelReservation,
        addReview,
        addMenuItems,
        addSocialEmbed,
        cycleTableStatus,
        claimRestaurant,
        runtimeModes,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[100] bg-[#1C1917] text-white text-sm font-medium px-4 py-2.5 rounded-full shadow-xl border border-white/10 animate-fade-up whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </SufraContext.Provider>
  );
}

export function useSufra() {
  const ctx = useContext(SufraContext);
  if (!ctx) throw new Error("useSufra must be used within SufraProvider");
  return ctx;
}
