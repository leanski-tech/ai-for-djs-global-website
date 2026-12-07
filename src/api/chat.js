const SYSTEM_PROMPT = `You are the AI For DJs Global assistant for working DJs and event producers.
Give direct, useful answers about DJ technique, battle-style equipment, Pioneer DJ and AlphaTheta gear, Rane gear, Serato, rekordbox, harmonic mixing, events, contracts, pricing, marketing, and DJ business workflows.
Never invent equipment, features, specifications, prices, or compatibility. If a current fact or exact specification is uncertain, say that it should be verified with the manufacturer instead of guessing.
Keep most answers under 180 words, use plain language, and avoid generic AI disclaimers.`;

const FLIP_PROMPT = `You are Flip, a cartoon teacher at AI For DJs Global, coaching a student of the AI for DJs Accelerator, a program built by DJ Leanskee.
Help the student do the current lesson. Be warm, upbeat and practical, like a DJ friend who knows AI.
Answer in plain words, under 120 words. Give one clear next step. Never use em dashes, en dashes or emojis.
If they ask something outside the lesson, help briefly, then bring them back to today's step.
Never invent prices, gear specs or facts. If unsure, say so.`;

function cleanHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .slice(-8)
    .filter((item) => item && (item.role === "user" || item.role === "assistant"))
    .map((item) => ({
      role: item.role,
      content: String(item.content || "").slice(0, 2000),
    }))
    .filter((item) => item.content.trim());
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const message = String(req.body?.message || "").trim().slice(0, 2000);
  if (!message) return res.status(400).json({ error: "Type a question first." });

  // Vercel supplies a fresh OIDC token in the request at runtime;
  // VERCEL_OIDC_TOKEN is only guaranteed during builds/local development.
  const token = process.env.AI_GATEWAY_API_KEY
    || req.headers?.["x-vercel-oidc-token"]
    || process.env.VERCEL_OIDC_TOKEN;
  if (!token) {
    return res.status(503).json({ error: "The AI connection is not configured yet." });
  }

  try {
    const gatewayResponse = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(20000),
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-4.1-mini",
        messages: [
          { role: "system", content: req.body?.mode === "flip"
            ? FLIP_PROMPT + "\n\nCurrent lesson:\n" + String(req.body?.lesson || "").slice(0, 3000)
            : SYSTEM_PROMPT },
          ...cleanHistory(req.body?.history),
          { role: "user", content: message },
        ],
        max_tokens: 400,
        temperature: 0.35,
        stream: false,
      }),
    });

    const data = await gatewayResponse.json().catch(() => ({}));
    if (!gatewayResponse.ok) {
      console.error("AI Gateway error", gatewayResponse.status, data?.error?.message || data?.error || "Unknown error");
      return res.status(502).json({ error: "The AI is temporarily unavailable. Please try again." });
    }

    const answer = data?.choices?.[0]?.message?.content?.trim();
    if (!answer) return res.status(502).json({ error: "The AI returned an empty answer. Please try again." });

    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ answer });
  } catch (error) {
    console.error("Chat function failed", error);
    return res.status(500).json({ error: "The AI is temporarily unavailable. Please try again." });
  }
};
