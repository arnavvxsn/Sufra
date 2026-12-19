export type Locale = "en" | "ar";

export type PriceTier = 1 | 2 | 3 | 4; // Budget | Casual | Upscale | Fine dining

export type AvailabilityStatus =
  | "free_now"
  | "free_soon"
  | "waitlist"
  | "full"
  | "closed";

export type KuwaitGovernorate =
  | "Capital"
  | "Hawalli"
  | "Farwaniya"
  | "Ahmadi"
  | "Jahra"
  | "Mubarak Al-Kabeer";

export interface LocalizedText {
  en: string;
  ar: string;
}

export interface MenuItem {
  id: string;
  category: "Starters" | "Mains" | "Grills" | "Drinks" | "Desserts";
  name: LocalizedText;
  description: LocalizedText;
  priceKwd: number;
  tags: string[]; // e.g., "spicy", "vegetarian", "chef_pick", "new", "halal", "gluten_free"
  photo?: string;
  soldOut?: boolean;
  praisedCount?: number;
}

export interface SocialEmbed {
  id: string;
  platform: "instagram" | "tiktok";
  url: string;
  creatorHandle: string;
  caption: LocalizedText;
  dateLabel: string;
  isAd?: boolean;
}

export interface ReviewItem {
  id: string;
  authorName: string;
  authorInitials: string;
  rating: number;
  text: string;
  createdAt: string;
  source: "sufra" | "google";
  verifiedDiner?: boolean;
  dishesMentioned?: string[];
  googleMapsUrl?: string;
}

export interface DishHighlight {
  dishName: string;
  mentions: number;
  sentiment: "loved" | "popular";
  summary: LocalizedText;
}

export interface HostTable {
  id: string;
  label: string;
  seats: number;
  section: "indoor" | "outdoor" | "family" | "private";
  status: "free" | "booked_soon" | "occupied" | "blocked";
}

export interface Restaurant {
  id: string;
  googlePlaceId: string; // ONLY identifier stored long-term per Google Maps Terms
  dataSource: "demo" | "google_live";
  name: LocalizedText;
  cuisine: string;
  subCuisines: string[];
  area: LocalizedText;
  governorate: KuwaitGovernorate;
  landmark?: LocalizedText;
  paciNumber: string;
  address: LocalizedText;
  lat: number;
  lng: number;
  rating: number;
  reviewCount: number;
  priceTier: PriceTier;
  avgSpendKwd: number;
  openNow: boolean;
  hoursLabel: LocalizedText;
  fridayBreak?: LocalizedText;
  phone: string;
  website?: string;
  heroPhoto: string;
  photos: string[];
  description: LocalizedText;
  amenities: {
    familySection: boolean;
    privateRoom: boolean;
    wheelchairAccessible: boolean;
    kidsArea: boolean;
    valetParking: boolean;
    outdoorSeating: boolean;
    shishaFree: boolean;
    halalCertified: boolean;
    vegetarianOptions: boolean;
  };
  availability: {
    status: AvailabilityStatus;
    freeTablesCount: number;
    nextSlot?: string;
    waitlistMinutes?: number;
    slots: string[];
  };
  depositKwd?: number;
  cancellationPolicy: LocalizedText;
  menu: MenuItem[];
  dishHighlights: DishHighlight[];
  reviews: ReviewItem[];
  socialEmbeds: SocialEmbed[];
  tables: HostTable[];
  isClaimed?: boolean;
  isPromoted?: boolean; // Future-ready sponsored slot marker (always clearly labeled)
  promoBadge?: LocalizedText; // Future-ready coupons/promotions slot
}

export interface Reservation {
  id: string;
  bookingCode: string;
  restaurantId: string;
  restaurantName: LocalizedText;
  date: string;
  timeSlot: string;
  partySize: number;
  seating: "Any" | "Indoor" | "Outdoor" | "Family section" | "Private room";
  occasion: "None" | "Birthday" | "Anniversary" | "Business" | "Iftar" | "Family Friday";
  notes: string;
  depositKwd: number;
  paymentMethod: "KNET" | "Apple Pay" | "Card";
  status: "confirmed" | "cancelled" | "seated";
  createdAt: string;
  preOrderItems?: { id: string; name: string; priceKwd: number; qty: number }[];
}

export interface UserProfile {
  signedIn: boolean;
  uid?: string;
  photoUrl?: string;
  authProvider?: "firebase_google" | "firebase_email" | "local";
  name: string;
  email: string;
  phone: string;
  preferredCuisines: string[];
  budgetTier: PriceTier | "any";
  spiceLevel: "mild" | "medium" | "spicy";
  dietary: string[];
  occasions: string[];
  usualPartySize: number;
  onboardingComplete: boolean;
  tasteSummary?: LocalizedText;
}

export interface Voucher {
  id: string;
  restaurantId?: string; // undefined = city-wide / multi-spot partner deal
  restaurantName: LocalizedText;
  area: LocalizedText;
  code: string;
  category: "percent" | "fixed_kwd" | "perk" | "family" | "lunch" | "coffee";
  discountLabel: LocalizedText; // e.g., "20% OFF" or "KD 3.000 OFF"
  title: LocalizedText;
  description: LocalizedText;
  minSpendKwd?: number;
  expiresLabel: LocalizedText;
  sourceLabel: string; // e.g., "Partner Dine-In Offer"
  sourceUrl?: string;
  isVerified: boolean;
}

export interface DishRating {
  restaurantId: string;
  dishName: string;
  rating: number; // 1-5
  createdAt: string;
}

export interface SavedList {
  id: string;
  name: LocalizedText;
  restaurantIds: string[];
}
