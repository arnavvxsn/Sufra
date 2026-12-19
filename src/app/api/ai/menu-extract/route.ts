import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageBase64, mediaType = "image/jpeg", fileName = "menu.jpg" } = body;

    if (!imageBase64) {
      return NextResponse.json({ error: "Missing imageBase64 payload" }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      // Graceful demo mode extraction so the UI workflow can be tested immediately
      return NextResponse.json({
        mode: "demo",
        message: `Demo extraction for "${fileName}". Add ANTHROPIC_API_KEY in .env.local for live Claude Vision parsing.`,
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
    }

    const client = new Anthropic({ apiKey });
    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1500,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType as "image/jpeg" | "image/png" | "image/gif" | "image/webp",
                data: imageBase64.replace(/^data:image\/\w+;base64,/, ""),
              },
            },
            {
              type: "text",
              text: `You are extracting a restaurant menu for Sufra (a Kuwait bilingual EN/AR dine-in app).
Read all menu items visible in this image and return ONLY valid JSON with this exact shape:
{
  "items": [
    {
      "category": "Starters" | "Mains" | "Grills" | "Drinks" | "Desserts",
      "name": { "en": "English name", "ar": "Arabic name" },
      "description": { "en": "Short description", "ar": "وصف قصير" },
      "priceKwd": 3.500,
      "tags": ["chef_pick" | "spicy" | "vegetarian" | "gluten_free" | "halal"]
    }
  ]
}
If a price is not shown in KWD, estimate a reasonable KWD price to 3 decimals (1 KWD ≈ $3.25). Translate missing language cleanly between English and Arabic.`,
            },
          ],
        },
      ],
    });

    const textBlock = response.content.find((c) => c.type === "text");
    const raw = textBlock && "text" in textBlock ? textBlock.text : "{}";
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : { items: [] };

    return NextResponse.json({
      mode: "claude_live",
      items: parsed.items || [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Menu extraction failed" },
      { status: 500 }
    );
  }
}
