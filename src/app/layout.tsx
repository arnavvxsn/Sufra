import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { SufraProvider } from "@/context/SufraProvider";
import { AppShell } from "@/components/AppShell";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
});

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-arabic",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Sufra (سفرة) — Dine-in Discovery for Kuwait",
  description:
    "Discover nearby restaurants in Kuwait with live table availability, AI taste recommendations, bilingual menus in KWD, and curated social buzz.",
};

export const viewport: Viewport = {
  themeColor: "#F3EDE3",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${fraunces.variable} ${jakarta.variable} ${arabic.variable}`}
    >
      <body className="antialiased text-[#1D1B18]">
        <SufraProvider>
          <AppShell>{children}</AppShell>
        </SufraProvider>
      </body>
    </html>
  );
}
