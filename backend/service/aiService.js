const axios = require("axios");
const {
  MAX_MESSAGE_CHARS,
  sanitizeContext,
  sanitizeHistory,
  screenInput,
  screenOutput,
  buildSystemPrompt,
  logGuardrail,
} = require("../middleware/guardrailsMiddleware");

const generateAIResponse = async (message, context = null, history = []) => {
  const text = String(message || "").slice(0, MAX_MESSAGE_CHARS);

  // Layer 2: emergencies, self-harm, disordered eating and prompt injection
  // get a fixed safe reply. The model is never called, so no tokens are spent.
  const input = screenInput(text);
  if (input.blocked) {
    logGuardrail("input", input.category);
    return input.reply;
  }

  try {
    const response = await axios.post(
      "https://integrate.api.nvidia.com/v1/chat/completions",
      {
        model: process.env.NVIDIA_MODEL,
        messages: [
          {
            role: "system",
            content: buildSystemPrompt(sanitizeContext(context)),
          },
          ...sanitizeHistory(history),
          { role: "user", content: text },
        ],
        temperature: 0.4,
        max_tokens: 500,
        stream: false,
        // Reasoning models only. Check your model's page for the exact flag.
        chat_template_kwargs: { enable_thinking: false },
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.NVIDIA_API_KEY}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        timeout: 60000,
      },
    );

    const choice = response.data?.choices?.[0];

    // Remove any inline reasoning some models put in the content
    let content = (choice?.message?.content || "")
      .replace(/<think>[\s\S]*?(<\/think>|$)/g, "")
      .trim();

    if (!content) throw new Error("Empty model response");

    // Layer 4: block doses, diagnoses and prompt leaks
    const output = screenOutput(content);
    if (output.flags.length) {
      logGuardrail("output", output.flags.join(","));
    }

    let reply = output.text;

    if (choice.finish_reason === "length" && !output.flags.length) {
      reply += "\n\n(This reply was cut short. Ask me to continue.)";
    }

    return reply;
  } catch (error) {
    console.error("NVIDIA API ERROR:", error.response?.data || error.message);
    throw new Error("Unable to generate AI response");
  }
};

module.exports = { generateAIResponse };
