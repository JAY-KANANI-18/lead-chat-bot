import calculateScore from "../../../../utils/scoring.js";
import validation from "../../../../utils/validation.js";
import storage from "../../../../utils/storage.js";
import aiPkg from "../../../../utils/ai.js";

// In-memory session store
const sessions = new Map();

function getSession(id) {
  if (!sessions.has(id)) {
    sessions.set(id, { step: 1, data: {}, history: [] });
  }
  return sessions.get(id);
}

function nextQuestion(step) {
  switch (step) {
    case 1:
      return `What type of insurance do you need? (${INSURANCE_TYPES.join(
        "/"
      )})`;
    case 2:
      return "Do you need a quote within 7 days? (Yes/No)";
    case 3:
      return "What is your full name?";
    case 4:
      return "What is your phone number?";
    default:
      return "Thank you. We have everything we need.";
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { sessionId, message } = body || {};

    const {
      cleanInput,
      validateInsuranceType,
      parseYesNo,
      validatePhone,
      extractPhone,
      INSURANCE_TYPES,
    } = validation;
    if (!sessionId)
      return Response.json({ error: "Missing sessionId" }, { status: 400 });
    if (!message || !cleanInput(message))
      return Response.json({ error: "Empty message" }, { status: 400 });

    const session = getSession(sessionId);
    const userMsg = cleanInput(message);
    session.history.push({ role: "user", text: userMsg });

    if (session.step === 1) {
      const t = validateInsuranceType(userMsg);
      if (!t) {
        const { generateBotReply } = aiPkg;
        const botMessage = await generateBotReply({
          step: 1,
          context: { lastUserMessage: userMsg, history: session.history },
          fallback: () => nextQuestion(1),
        });
        console.log("botMessage", botMessage);

        return Response.json({
          botMessage,
          step: 1,
          errors: ["Please choose one of: " + INSURANCE_TYPES.join(", ")],
        });
      }
      session.data.insurance_type = t;
      session.step = 2;
    } else if (session.step === 2) {
      const u = parseYesNo(userMsg);
      if (!u) {
        const { generateBotReply } = aiPkg;
        const botMessage = await generateBotReply({
          step: 2,
          context: { lastUserMessage: userMsg, history: session.history },
          fallback: () => nextQuestion(2),
        });
        console.log("botMessage", botMessage);

        return Response.json({
          botMessage,
          step: 2,
          errors: ["Please answer Yes or No"],
        });
      }
      session.data.urgency = u;
      session.step = 3;
    } else if (session.step === 3) {
      if (!userMsg) {
        const { generateBotReply } = aiPkg;
        const botMessage = await generateBotReply({
          step: 3,
          context: { lastUserMessage: userMsg, history: session.history },
          fallback: () => nextQuestion(3),
        });
        console.log("botMessage", botMessage);

        return Response.json({
          botMessage,
          step: 3,
          errors: ["Name cannot be empty"],
        });
      }
      session.data.name = userMsg;
      session.step = 4;
    } else if (session.step === 4) {
      let phone = userMsg;
      if (!validatePhone(phone)) {
        const extracted = extractPhone(userMsg);
        if (extracted && validatePhone(extracted)) {
          phone = extracted;
        } else {
          const { generateBotReply } = aiPkg;
          const botMessage = await generateBotReply({
            step: 4,
            context: { lastUserMessage: userMsg, history: session.history },
            fallback: () => nextQuestion(4),
          });
          console.log("botMessage", botMessage);

          return Response.json({
            botMessage,
            step: 4,
            errors: ["Invalid phone format"],
          });
        }
      }
      session.data.phone = phone;
      session.data.phone_valid = true;

      const total_score = calculateScore(session.data);
      const payload = {
        insurance_type: session.data.insurance_type,
        urgency: session.data.urgency,
        name: session.data.name,
        phone: session.data.phone,
        total_score,
      };

      let botMessage = "Thanks! Your details have been submitted.";
      try {
        if (!process.env.WEBHOOK_URL)
          throw new Error("WEBHOOK_URL not configured");
        const res = await fetch(process.env.WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Webhook failed");
      } catch (e) {
        const { saveFallback } = storage;
        await saveFallback({ reason: "webhook_failed", payload });
        botMessage = "Webhook failed, fallback saved.";
      }

      session.step = 5;
      session.history.push({ role: "assistant", text: botMessage });
      return Response.json({ botMessage, step: 5, done: true, payload });
    }

    const { generateBotReply } = aiPkg;
    const botMessage = await generateBotReply({
      step: session.step,
      context: { lastUserMessage: userMsg, history: session.history },
      fallback: () => nextQuestion(session.step),
    });
    session.history.push({ role: "assistant", text: botMessage });
    return Response.json({ botMessage, step: session.step });
  } catch (e) {
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}
