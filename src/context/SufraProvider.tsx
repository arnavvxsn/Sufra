"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile as firebaseUpdateProfile,
} from "firebase/auth";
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
  Voucher,
} from "@/lib/types";
import { INITIAL_RESTAURANTS, KUWAIT_AREAS } from "@/lib/data/kuwait-restaurants";
import { INITIAL_VOUCHERS } from "@/lib/data/vouchers";
import { getFirebaseAuth, googleProvider, isFirebaseConfigured } from "@/lib/firebase";

interface SufraContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  restaurants: Restaurant[];
  vouchers: Voucher[];
  claimedVoucherIds: string[];
  toggleClaimVoucher: (voucherId: string) => void;
  copyVoucherCode: (code: string) => void;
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
  signInWithGoogle: () => Promise<string | null>;
  signInWithEmail: (email: string, password: string) => Promise<string | null>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<string | null>;
  signInLocal: (name: string, email: string, phone: string) => void;
  signOut: () => Promise<void>;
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
  runtimeModes: {
    googlePlaces: string;
    geminiAi: string;
    firebaseAuth: string;
  };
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

const STORAGE_KEY = "sufra_state_v2";

const SufraContext = createContext<SufraContextValue | null>(null);

export function SufraProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [restaurants, setRestaurants] = useState<Restaurant[]>(INITIAL_RESTAURANTS);
  const [vouchers] = useState<Voucher[]>(INITIAL_VOUCHERS);
  const [claimedVoucherIds, setClaimedVoucherIds] = useState<string[]>([]);
  const [selectedAreaId, setSelectedAreaId] = useState<string>("all");
  const [userCoords, setUserCoords] = useState({ lat: 29.338, lng: 48.035 });
  const [locationLabel, setLocationLabel] = useState({ en: "All Kuwait", ar: "كل الكويت" });
  const [locating, setLocating] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [dishRatings, setDishRatings] = useState<DishRating[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [runtimeModes, setRuntimeModes] = useState({
    googlePlaces: "catalog",
    geminiAi: "demo",
    firebaseAuth: isFirebaseConfigured ? "live" : "demo",
  });
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2900);
  }, []);

  // Load persisted client state + fetch health modes
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.locale) setLocaleState(parsed.locale);
        if (Array.isArray(parsed.savedIds)) setSavedIds(parsed.savedIds);
        if (Array.isArray(parsed.claimedVoucherIds)) setClaimedVoucherIds(parsed.claimedVoucherIds);
        if (parsed.userProfile) setUserProfile(parsed.userProfile);
        if (Array.isArray(parsed.dishRatings)) setDishRatings(parsed.dishRatings);
        if (Array.isArray(parsed.reservations)) setReservations(parsed.reservations);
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
            googlePlaces: d.modes.googlePlaces ?? "catalog",
            geminiAi: d.modes.geminiAi ?? "demo",
            firebaseAuth: d.modes.firebaseAuth ?? (isFirebaseConfigured ? "live" : "demo"),
          });
        }
      })
      .catch(() => {});
  }, []);

  // Real Firebase Auth listener when configured
  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserProfile((prev) => ({
          ...prev,
          signedIn: true,
          uid: user.uid,
          name: user.displayName || user.email?.split("@")[0] || "Diner",
          email: user.email || prev.email,
          photoUrl: user.photoURL || undefined,
          authProvider:
            user.providerData[0]?.providerId === "google.com"
              ? "firebase_google"
              : "firebase_email",
        }));
      }
    });
    return () => unsub();
  }, []);

  // Persist user data locally
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          locale,
          savedIds,
          claimedVoucherIds,
          userProfile,
          dishRatings,
          reservations,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [hydrated, locale, savedIds, claimedVoucherIds, userProfile, dishRatings, reservations]);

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
      showToast(locale === "ar" ? "الموقع غير مدعوم" : "Geolocation not supported");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationLabel({ en: "Near you", ar: "بالقرب منك" });
        setSelectedAreaId("near-me");
        setLocating(false);
        showToast(locale === "ar" ? "تم تحديث موقعك" : "Location updated");
      },
      () => {
        setUserCoords({ lat: 29.3339, lng: 48.0761 });
        setLocationLabel({ en: "Salmiya", ar: "السالمية" });
        setLocating(false);
        showToast(locale === "ar" ? "تم اختيار السالمية" : "Showing Salmiya");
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
            : locale === "ar" ? "تم الحفظ في قائمتك" : "Saved to favourites"
        );
        return exists ? prev.filter((id) => id !== restaurantId) : [...prev, restaurantId];
      });
    },
    [locale, showToast]
  );

  const toggleClaimVoucher = useCallback(
    (voucherId: string) => {
      setClaimedVoucherIds((prev) => {
        const exists = prev.includes(voucherId);
        showToast(
          exists
            ? locale === "ar" ? "تمت إزالة القسيمة" : "Removed from wallet"
            : locale === "ar" ? "تم حفظ القسيمة في محفظتك" : "Saved to your voucher wallet"
        );
        return exists ? prev.filter((id) => id !== voucherId) : [voucherId, ...prev];
      });
    },
    [locale, showToast]
  );

  const copyVoucherCode = useCallback(
    (code: string) => {
      navigator.clipboard?.writeText(code).catch(() => {});
      showToast(
        locale === "ar" ? `تم نسخ الكود: ${code}` : `Copied voucher code: ${code}`
      );
    },
    [locale, showToast]
  );

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<string | null> => {
    const auth = getFirebaseAuth();
    if (!auth) {
      return "Firebase keys not added yet — use Email local sign-in or add NEXT_PUBLIC_FIREBASE_* in Vercel.";
    }
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      showToast(
        locale === "ar"
          ? `أهلاً بك ${cred.user.displayName || ""}`
          : `Welcome, ${cred.user.displayName || "Diner"}`
      );
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : "Google Sign-In failed";
    }
  }, [locale, showToast]);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<string | null> => {
      const auth = getFirebaseAuth();
      if (!auth) {
        return "Firebase keys not configured yet.";
      }
      try {
        await signInWithEmailAndPassword(auth, email, password);
        showToast(locale === "ar" ? "تم تسجيل الدخول" : "Signed in with Firebase");
        return null;
      } catch (err) {
        return err instanceof Error ? err.message : "Sign-in failed";
      }
    },
    [locale, showToast]
  );

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string): Promise<string | null> => {
      const auth = getFirebaseAuth();
      if (!auth) {
        return "Firebase keys not configured yet.";
      }
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (name.trim()) {
          await firebaseUpdateProfile(cred.user, { displayName: name.trim() });
        }
        setUserProfile((prev) => ({
          ...prev,
          signedIn: true,
          uid: cred.user.uid,
          name: name.trim() || email.split("@")[0],
          email,
          authProvider: "firebase_email",
        }));
        showToast(locale === "ar" ? "تم إنشاء الحساب بنجاح" : "Account created!");
        return null;
      } catch (err) {
        return err instanceof Error ? err.message : "Sign-up failed";
      }
    },
    [locale, showToast]
  );

  const signInLocal = useCallback(
    (name: string, email: string, phone: string) => {
      setUserProfile((prev) => ({
        ...prev,
        signedIn: true,
        name: name.trim() || email.split("@")[0] || "Diner",
        email: email.trim(),
        phone: phone.trim(),
        authProvider: "local",
      }));
      showToast(locale === "ar" ? `أهلاً بك ${name}` : `Welcome, ${name || "Diner"}`);
    },
    [locale, showToast]
  );

  const signOut = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (auth) {
      await firebaseSignOut(auth).catch(() => {});
    }
    setUserProfile(DEFAULT_PROFILE);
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
          : `Rated ${dishName} (${rating}/5) — taste updated`
      );
    },
    [locale, showToast]
  );

  const createReservation = useCallback(
    (res: Omit<Reservation, "id" | "bookingCode" | "createdAt" | "status">) => {
      const code = "SF-" + Math.random().toString(36).substring(2, 6).toUpperCase();
      const created: Reservation = {
        ...res,
        id: `res-${Date.now()}`,
        bookingCode: code,
        status: "confirmed",
        createdAt: new Date().toISOString(),
      };
      setReservations((prev) => [created, ...prev]);
      showToast(locale === "ar" ? `تم تأكيد الحجز ${code}` : `Confirmed · ${code}`);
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
      showToast(locale === "ar" ? "تم نشر تقييمك" : "Review posted");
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
          ? `تمت إضافة ${enriched.length} أصناف`
          : `Published ${enriched.length} AI-parsed items`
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
      showToast(locale === "ar" ? "تمت إضافة المنشور" : "Social embed added");
    },
    [locale, showToast]
  );

  const cycleTableStatus = useCallback((restaurantId: string, tableId: string) => {
    const order: HostTable["status"][] = ["free", "booked_soon", "occupied", "blocked"];
    setRestaurants((prev) =>
      prev.map((r) => {
        if (r.id !== restaurantId) return r;
        const updatedTables = r.tables.map((tbl) => {
          if (tbl.id !== tableId) return tbl;
          return {
            ...tbl,
            status: order[(order.indexOf(tbl.status) + 1) % order.length],
          };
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
  }, []);

  const claimRestaurant = useCallback(
    (restaurantId: string) => {
      setRestaurants((prev) =>
        prev.map((r) => (r.id === restaurantId ? { ...r, isClaimed: true } : r))
      );
      showToast(locale === "ar" ? "تم تسجيل المطعم" : "Restaurant claimed!");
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
        vouchers,
        claimedVoucherIds,
        toggleClaimVoucher,
        copyVoucherCode,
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
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signInLocal,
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
          className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-[100] bg-[#2A1F14] text-[#FDF7E8] text-sm font-semibold px-5 py-2.5 rounded-full shadow-2xl border border-[#A6792F]/30 animate-fade-up whitespace-nowrap"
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
