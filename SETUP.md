# Sufra (سفرة) — Setup & Launch Guide

Welcome! **Sufra** is a bilingual (English / العربية RTL), mobile-first dine-in discovery and live table availability web app tailored for Kuwait.

It works **100% out of the box right now** in **Kuwait Demo Mode** with realistic Kuwait City, Salmiya, The Avenues, 360 Mall, Murouj, Sharq, and Bneid Al-Gar restaurants, menus in KWD (3 decimals), live Sufra Host table cycling, bookings, taste concierge, and AI menu photo parsing.

When you're ready to connect live APIs, follow the plain-language steps below.

---

## 1. Run Locally (Takes 30 Seconds)

```bash
cd /Users/arnav/.gemini/antigravity/scratch/sufra
npm install
npm run dev
```

Open `http://localhost:3000` in your browser (or open it on your phone over the same Wi-Fi).

---

## 2. The Stack (Simple, Fast & Cheap)

| Layer | Choice | Why |
|---|---|---|
| **Web App** | Next.js 15 + React 19 + Tailwind CSS | Fast on phones, great SEO, instant RTL Arabic switching |
| **Hosting** | Vercel (Free tier to start) | Zero-config deploys from GitHub, scales cleanly |
| **Database & Auth** | Supabase (Free tier to start) | Postgres DB + Auth + Photo Storage in one place |
| **Maps & Live Data** | Google Places API (New) + Maps JS API | Best Kuwait coverage; only `place_id` stored long-term |
| **AI Features** | Anthropic Claude API | Reads EN/AR menu photos, ranks taste profile, powers concierge |

---

## 3. Accounts & Keys You'll Need for Live Mode

Copy `.env.example` to `.env.local` and fill in only what you want to turn live:

### A. Google Maps Platform (for live restaurants & Google map)
1. Go to [Google Cloud Console](https://console.cloud.google.com/) and create a project named `Sufra`.
2. Enable billing (set a **monthly budget cap** right away so there are zero surprises!).
3. Under **APIs & Services → Library**, enable:
   - **Places API (New)**
   - **Maps JavaScript API**
4. Create two restricted API keys:
   - `GOOGLE_MAPS_API_KEY` (server-side, restrict to Places API New)
   - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (browser, restrict to your domain + Maps JavaScript API)

> **Google Cost & Terms Compliance Built-In:**
> - `/api/places/nearby` uses **minimal FieldMasks** for list views and caches searches on a ~200m grid for 5 minutes.
> - Only `google_place_id` is stored permanently in `supabase/schema.sql`.
> - AI "What people love here" summarizes **Sufra's own verified reviews** (honoring Google Maps Service Terms Section 10).

### B. Anthropic Claude API (for AI menu reader, concierge & taste ranking)
1. Go to [console.anthropic.com](https://console.anthropic.com/).
2. Create an API key and add `ANTHROPIC_API_KEY=sk-ant-...` to `.env.local`.

### C. Supabase (for real logins & cloud database)
1. Create a free project at [supabase.com](https://supabase.com/).
2. Open **SQL Editor**, paste the contents of `supabase/schema.sql`, and click **Run**.
3. Copy your Project URL and Anon Key into `.env.local`.

---

## 4. What's Included

- **Discover (`/`)**: Area selector, geolocation, live "Free right now" strip, curated Kuwait collections, dish-level search (`machboos`, `truffle`), advanced filters (cuisine, price tier in KWD, rating, distance, open now, family section, wheelchair access, shisha-free).
- **Map (`/map`)**: Live color-coded pin map with bottom-sheet preview card (switches automatically to official Google Maps JS when `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is added).
- **AI Taste Concierge (`/for-you`)**: Natural-language EN/AR search, taste quiz, and dynamically re-ranked picks driven by saves + dish ratings.
- **Restaurant Detail (`/restaurant/[id]`)**: Hero photo, instant booking modal (KNET/Apple Pay/Card, Family/Private seating, pre-order toggle, WhatsApp share), AI "What people love here", bilingual menu with KWD 3-decimal prices and inline 1–5 star dish ratings, official Instagram & TikTok embeds (no scraping), and verified reviews.
- **Saved & Profile (`/saved`)**: Demo sign-in (+965 ready), bookings list with cancel, favourites, dish rating history, and privacy compliance notice.
- **Sufra Host (`/host`)**: One-tap live floor map (changes sync immediately to the diner app!), bookings inbox, **AI Menu Photo Reader**, claim-your-restaurant toggle, and Year 2 Promotions & Coupons stub.
- **Instant RTL Arabic Toggle**: Click **العربية** in the header at any time to flip the entire app layout, fonts, and copy seamlessly!
