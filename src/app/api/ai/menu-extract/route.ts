import { NextRequest, NextResponse } from "next/server";
import { callGemini, extractJson } from "@/lib/gemini";

interface ExtractedMenuItem {
  category: "Starters" | "Mains" | "Grills" | "Drinks" | "Desserts";
  name: { en: string; ar: string };
  description: { en: string; ar: string };
  priceKwd: number;
  tags: string[];
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageBase64, mediaType = "image/jpeg", fileName = "menu.jpg" } = body;

    if (!imageBase64) {
      return NextResponse.json({ error: "Missing imageBase64 payload" }, { status: 400 });
    }

    if (process.env.GEMINI_API_KEY) {
      const cleanBase64 = String(imageBase64).replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, "");
      const raw = await callGemini(
        [
          {
            inline_data: {
              mime_type: mediaType,
              data: cleanBase64,
            },
          },
          {
            text: `You are extracting a restaurant menu for Sufra (a Kuwait bilingual EN/AR dine-in app).
Read all menu items visible in this image and return ONLY valid JSON with this exact shape:
{
  "items": [
    {
      "category": "Starters" | "Mains" | "Grills" | "Drinks" | "Desserts",
      "name": { "en": "English name", "ar": "Arabic name" },
      "description": { "en": "Short description", "ar": "وصف قصير" },
      "priceKwd": 3.500,
      "tags": ["chef_pick", "spicy", "vegetarian", "gluten_free", "halal"]
    }
  ]
}
If a price is missing or in another currency, estimate a fair Kuwait KWD price to 3 decimals (1 KWD ≈ $3.25). Translate missing language cleanly between English and Arabic.`,
          },
        ],
        { jsonMode: true, temperature: 0.2 }
      );

      const parsed = raw ? extractJson<{ items: ExtractedMenuItem[] }>(raw) : null;
      if (parsed && Array.isArray(parsed.items)) {
        return NextResponse.json({
          mode: "gemini_live",
          message: `Parsed ${parsed.items.length} menu items live with Google Gemini Vision!`,
          items: parsed.items,
        });
      }
    }

    return NextResponse.json({
      mode: "demo",
      message: `Demo extraction for "${fileName}". Add GEMINI_API_KEY in Vercel / .env.local for live Gemini Vision reading.`,
      items: [
        {
          category: "Starters",
          name: { en: "Grilled Halloumi & Fig Salad", ar: "سلطة حلوم مشوي بالتين" },
          description: { en: "Warm Cypriot halloumi, wild arugula, pomegranate molasses.", ar: "جبنة حلوم مشوية مع جرجير ودبس الرمان." },
          priceKwd: 3.25,
          tags: ["vegetarian", "new"],
        },
        {
          category: "Mains",
          name: { en: "Saffron Sea Bass Sayadiyah", ar: "صيادية سيباس بالزعفران" },
          description: { en: "Pan-seared Gulf sea bass over caramelized onion spiced rice.", ar: "سمك سيباس محمر مع أرز صيادية بالبصل المكرمل." },
          priceKwd: 8.75,
          tags: ["chef_pick", "gluten_free"],
        },
        {
          category: "Desserts",
          name: { en: "Cardamom Date Pudding", ar: "بودينج التمر بالهيل" },
          description: { en: "Warm Kuwaiti date cake with salted caramel and vanilla gelato.", ar: "كيكة تمر كويتية دافئة مع كراميل مملح وآيس كريم فانيلا." },
          priceKwd: 2.95,
          tags: ["vegetarian"],
        },
      ],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Menu extraction failed" },
      { status: 500 }
    );
  }
}
