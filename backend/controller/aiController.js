const { generateAIResponse } = require("../service/aiService");

const chatWithAI = async (req, res) => {
  try {
    const { message, context, history } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Message is required." });
    }

    const answer = await generateAIResponse(message.trim(), context, history);
    res.json({ success: true, response: answer });
  } catch (err) {
    res
      .status(500)
      .json({
        success: false,
        message: "Routine AI is unavailable. Please try again.",
      });
  }
};

module.exports = { chatWithAI };
