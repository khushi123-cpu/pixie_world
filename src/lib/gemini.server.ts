const ENDPOINT = process.env["LOVABLE_API_KEY"];
const MODEL = "google/gemini-3-flash";

type Schema = Record<string, unknown>;

/** JSON-schema structured output requires additionalProperties:false on every object. */
function strict(schema: unknown): unknown {
  if (Array.isArray(schema)) return schema.map(strict);
  if (schema && typeof schema === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(schema as Record<string, unknown>)) out[k] = strict(v);
    if (out["type"] === "object") out["additionalProperties"] = false;
    return out;
  }
  return schema;
}

export async function geminiJson<T>(prompt: string, responseSchema: Schema): Promise<T> {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new Error("LOVABLE_API_KEY is not configured");

  if (!ENDPOINT) throw new Error("LOVABLE_API_URL is not configured");
  
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: MODEL,
      temperature: 1.1,
      messages: [{ role: "user", content: prompt }],
      response_format: {
        type: "json_schema",
        json_schema: { name: "pixie", strict: true, schema: strict(responseSchema) },
      },
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    if (res.status === 429) throw new Error("AI rate limit reached — try again in a moment.");
    if (res.status === 402) throw new Error("AI credits exhausted. Please top up in Settings.");
    throw new Error(`AI ${res.status}: ${detail.slice(0, 300)}`);
  }

  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = data.choices?.[0]?.message?.content ?? "";
  if (!text.trim()) throw new Error("AI returned no content");
  return JSON.parse(text) as T;
}
