# Sufra (سفرة)

A mobile-first, bilingual (**English / العربية RTL**) dine-in discovery & live table availability web app for Kuwait — crafted with a warm light-beige **Apple Liquid Glass** UI, smooth spring animations, and a sleek hamburger navigation drawer.

## Features

- **Discover (`/`)** — Nearby Kuwait restaurants with live table availability, dish-level search (`machboos`, `truffle`), curated collections (*Family Friday*, *Lunch under KD 5*, *Late night*, *Step-free & quiet*), and full filters.
- **Interactive Map (`/map`)** — Color-coded live pin map with bottom-sheet preview card (auto-upgrades to official Google Maps JS API when key is added).
- **AI Taste Concierge (`/for-you`)** — Natural-language EN/AR recommendations powered by Claude API, taste profile quiz, and dynamic re-ranking from saves & dish ratings.
- **Restaurant Page (`/restaurant/[id]`)** — Instant booking sheet (KNET / Apple Pay / Card, Family/Private seating, WhatsApp share), AI *What people love here* highlights (Sufra reviews only, honoring Google Terms Section 10), bilingual menu in **KWD (3 decimals)** with inline dish ratings, curated **Instagram & TikTok official embeds** (zero scraping), and verified reviews.
- **Sufra Host (`/host`)** — One-tap live floor map syncing instantly to the diner app, bookings inbox, **AI Menu Photo Reader** (Claude Vision → structured EN/AR KWD menu items), and Year 2 Promotions roadmap.
- **Saved & Profile (`/saved`)** — Sign-in, bookings with cancel, saved favourites, dish rating history, and privacy compliance notice.

---

## Deploy to GitHub → Vercel (2 Minutes)

### 1. Push to GitHub
Create a new empty repository on [github.com/new](https://github.com/new) named `sufra`, then run:

```bash
cd /Users/arnav/.gemini/antigravity/scratch/sufra
git remote add origin https://github.com/<YOUR_USERNAME>/sufra.git
git branch -M main
git push -u origin main
```

### 2. Deploy on Vercel
1. Go to [vercel.com/new](https://vercel.com/new) and import your `sufra` GitHub repo.
2. Vercel auto-detects **Next.js** and deploys immediately in **Kuwait Demo Mode** (zero keys needed!).
3. *(Optional)* Add Environment Variables in **Vercel → Settings → Environment Variables** to enable live APIs:

| Variable | Purpose | Required? |
|---|---|---|
| `GOOGLE_MAPS_API_KEY` | Google Places API (New) server-side | Optional (defaults to Demo Mode) |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Google Maps JavaScript API in browser | Optional |
| `ANTHROPIC_API_KEY` | Claude AI (Concierge, Menu Photo Reader, Highlights) | Optional |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Postgres & Auth | Optional |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase client key | Optional |

> **Note:** `vercel.json` is configured with `dxb1` (Dubai) as the closest edge region to Kuwait for ultra-low latency!
