const { validationResult } = require("express-validator");
const { getOpenAIClient } = require("../utils/openaiClient");
const Chat = require("../models/Chat");

const SYSTEM_PROMPT =
  "You are a supportive mental health assistant for students. Be empathetic, calm, and helpful. Do not give medical advice.";

function safeTrim(s, maxLen) {
  const str = typeof s === "string" ? s : "";
  return str.length > maxLen ? str.slice(0, maxLen) : str;
}

async function chat(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: "Invalid input", errors: errors.array() });
  }

  const { message, history } = req.body;
  const userMessage = safeTrim(message, 2000);

  const client = getOpenAIClient();

  // Build message context: system prompt + optional prior conversation.
  const messages = [{ role: "system", content: SYSTEM_PROMPT }];

  if (Array.isArray(history)) {
    // Expect [{ role: 'user'|'assistant', content: '...' }, ...]
    const last = history.slice(-12);
    for (const m of last) {
      if (!m || typeof m.content !== "string") continue;
      if (m.role !== "user" && m.role !== "assistant") continue;
      messages.push({ role: m.role, content: safeTrim(m.content, 2000) });
    }
  }

  messages.push({ role: "user", content: userMessage });

  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.7,
    messages,
  });

  const responseText = safeTrim(completion?.choices?.[0]?.message?.content || "", 4000);
  if (!responseText) {
    return res.status(502).json({ message: "AI did not return a response" });
  }

  // If authenticated, persist the conversation turn.
  const userId = req.user?.userId;
  if (userId) {
    await Chat.create({ userId, message: userMessage, response: responseText });
  }

  return res.json({ response: responseText });
}

module.exports = { chat };

