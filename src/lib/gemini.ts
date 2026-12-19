export interface GeminiPartText {
  text: string;
}

export interface GeminiPartInlineData {
  inline_data: {
    mime_type: string;
    data: string;
  };
}

export type GeminiPart = GeminiPartText | GeminiPartInlineData;

const GEMINI_MODEL = "gemini-2.5-flash";

/**
 * Calls the official Google Gemini REST API (free tier friendly, fast on Vercel).
 * Returns parsed text response or null if GEMINI_API_KEY is missing.
 */
export async function callGemini(
  parts: GeminiPart[],
  opts?: { jsonMode?: boolean; temperature?: number }
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        temperature: opts?.temperature ?? 0.4,
        ...(opts?.jsonMode ? { responseMimeType: "application/json" } : {}),
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 240)}`);
  }

  const data = await res.json();
  const text: string | undefined =
    data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return text ?? null;
}

export function extractJson<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as T;
    } catch {
      return null;
    }
  }
}
