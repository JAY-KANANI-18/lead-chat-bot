const DEFAULT_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

const SYSTEM_PROMPT = `Follow exact 4-step structure. Do not deviate. Always ask the next question. No free-form chat. Steps:\n1) Ask insurance type (Auto/Home/Life/Business)\n2) Ask urgency: Do you need a quote within 7 days? (Yes/No)\n3) Ask for full name\n4) Ask for phone number (validate format).\nAfter step 4, confirm submission politely.`;

async function generateBotReply({ step, context, fallback }) {
  const apiKey = process.env.OPENAI_API_KEY;
  const nextHint = fallback();
  const userMsg = context?.lastUserMessage || "";
  const prev = context?.history || [];

  if (!apiKey) {
    return nextHint;
  }

  try {
    const payload = {
      model: DEFAULT_MODEL,
      temperature: 0.2,
      max_tokens: 80,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...prev.map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.text,
        })),
        { role: "user", content: userMsg },
        {
          role: "system",
          content: `Current Step: ${step}. Respond with one short sentence. If validation failed, restate the question with allowed options.`,
        },
      ],
    };

    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!resp.ok) return nextHint;
    const json = await resp.json();
    const text = json?.choices?.[0]?.message?.content?.trim();
    return text || nextHint;
  } catch (e) {
    return nextHint;
  }
}

module.exports = {
  generateBotReply,
};
