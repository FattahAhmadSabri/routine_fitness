// ==========================================
// ROUTINE AI - HEALTH ASSISTANT
// ==========================================

// DOM elements
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const sendBtn = document.getElementById("sendBtn");
const suggestionsContainer = document.getElementById("suggestions");
const healthContext = document.getElementById("healthContext");
const contextMetrics = document.getElementById("contextMetrics");
const chatContainer = document.getElementById("chatContainer");
const newChatBtn = document.getElementById("newChatBtn");
const shareToggle = document.getElementById("shareToggle");
const shareNote = document.getElementById("shareNote");

const AI_API_URL = `${API_BASE_URL}/chat`;
const PROFILE_API_URL = `${API_BASE_URL}/user/me`;

const SHARE_KEY = "routineAI_shareHealthData";
const MAX_HISTORY = 10;

let currentUser = null;
let latestBMI = null;
let isSending = false;
let conversation = []; // [{ role: "user" | "assistant", content: string }]

// ==========================================
// AUTHENTICATION
// ==========================================

function getToken() {
  return localStorage.getItem("token");
}

function getAuthHeaders() {
  const token = getToken();

  if (!token) {
    throw new Error("Your session has expired. Please login again.");
  }

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

// ==========================================
// DATA SHARING PREFERENCE
// ==========================================

function isSharingEnabled() {
  try {
    return localStorage.getItem(SHARE_KEY) !== "false";
  } catch {
    return true;
  }
}

function updateShareNote() {
  shareNote.textContent = shareToggle.checked
    ? "Your latest measurements are sent with each message so answers are personalised."
    : "Sharing is off. Routine AI will not see your health data.";
}

shareToggle.checked = isSharingEnabled();
updateShareNote();

shareToggle.addEventListener("change", () => {
  try {
    localStorage.setItem(SHARE_KEY, String(shareToggle.checked));
  } catch {
    // Storage unavailable: the preference lasts for this page only.
  }
  updateShareNote();
});

// ==========================================
// FETCH USER PROFILE
// ==========================================

async function fetchUserProfile() {
  try {
    const response = await axios.get(PROFILE_API_URL, {
      headers: getAuthHeaders(),
    });

    // API response:
    // { success: true, data: { id, name, age, gender, BMIs: [] } }
    const user = response.data?.data;

    if (!response.data?.success || !user) {
      throw new Error("Unable to retrieve your health profile.");
    }

    currentUser = user;
    latestBMI = getLatestBMI(user);

    renderHealthContext(user, latestBMI);
    renderSuggestions(user, latestBMI);

    return user;
  } catch (error) {
    console.error(
      "Profile fetching error:",
      error.response?.data || error.message,
    );

    if (error.response?.status === 401) {
      handleSessionExpired();
      return null;
    }

    renderDefaultSuggestions();
    return null;
  }
}

// ==========================================
// GET LATEST BMI RECORD
// ==========================================

function getLatestBMI(user) {
  const records = user?.BMIs;

  if (!Array.isArray(records) || records.length === 0) {
    return null;
  }

  const sortedRecords = [...records].sort((a, b) => {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return sortedRecords[0];
}

// ==========================================
// FORMAT NUMBERS
// ==========================================

function formatNumber(value, decimals = 1) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return null;
  }

  return number.toLocaleString("en-IN", {
    maximumFractionDigits: decimals,
  });
}

// Height may be stored in cm or metres, so normalise to metres.
function normalizeHeightToMetres(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n > 3 ? Number((n / 100).toFixed(2)) : n;
}

// ==========================================
// BUILD DATA SENT TO THE AI (user-controlled)
// ==========================================

function buildHealthContext() {
  // Nothing leaves the browser unless sharing is on and an assessment exists.
  if (!isSharingEnabled() || !currentUser || !latestBMI) return null;

  const positive = (v) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };

  const ctx = {
    age: positive(currentUser.age),
    gender: currentUser.gender ? String(currentUser.gender) : undefined,
    weightKg: positive(latestBMI.weight),
    heightM: normalizeHeightToMetres(latestBMI.height) ?? undefined,
    bmi: positive(latestBMI.bmIndex),
    bodyFatPercent: positive(latestBMI.bfp),
    bmrKcal: positive(latestBMI.bmr),
    assessedAt: latestBMI.createdAt,
  };

  Object.keys(ctx).forEach((k) => ctx[k] === undefined && delete ctx[k]);

  return Object.keys(ctx).length ? ctx : null;
}

// ==========================================
// RENDER USER HEALTH SUMMARY
// ==========================================

function renderHealthContext(user, bmi) {
  if (!user) return;

  const possessive = user.name ? `${user.name}'s` : "Your";
  document.getElementById("contextName").textContent =
    `${possessive} health snapshot`;

  if (!bmi) {
    healthContext.hidden = true;
    return;
  }

  const metrics = [
    { label: "Weight", value: formatNumber(bmi.weight, 1), unit: "kg" },
    { label: "BMI", value: formatNumber(bmi.bmIndex, 1), unit: "" },
    { label: "Body fat", value: formatNumber(bmi.bfp, 1), unit: "%" },
    { label: "BMR", value: formatNumber(bmi.bmr, 0), unit: "kcal" },
  ];

  contextMetrics.innerHTML = "";

  metrics.forEach((metric) => {
    if (metric.value === null) return;

    const card = document.createElement("div");
    card.className = "context-metric";

    const label = document.createElement("span");
    label.textContent = metric.label;

    const value = document.createElement("strong");
    value.textContent = `${metric.value} ${metric.unit}`.trim();

    card.append(label, value);
    contextMetrics.appendChild(card);
  });

  const dateElement = document.getElementById("contextDate");

  if (bmi.createdAt) {
    const date = new Date(bmi.createdAt);

    dateElement.textContent = `Latest assessment: ${
      Number.isNaN(date.getTime())
        ? "Date unavailable"
        : date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })
    }`;
  } else {
    dateElement.textContent = "Latest health assessment";
  }

  healthContext.hidden = false;
}

// ==========================================
// GENERATE PERSONALIZED SUGGESTIONS
// ==========================================
// Prompts never contain the numbers themselves. The numbers travel only in
// the `context` field, so turning sharing off really stops them being sent.
// Card descriptions are shown locally and are never transmitted.

function generateSuggestions(user, bmi) {
  if (!user || !bmi) {
    return [
      {
        icon: "fa-heart-pulse",
        title: "Understand my health",
        description: "Learn which health metrics you should track.",
        prompt:
          "Help me understand the important health metrics I should track regularly.",
      },
      {
        icon: "fa-utensils",
        title: "Create my diet plan",
        description: "Build a balanced daily nutrition routine.",
        prompt:
          "Help me create a balanced daily diet plan. Ask about my food preferences and health goals.",
      },
      {
        icon: "fa-dumbbell",
        title: "Start a fitness routine",
        description: "Get a realistic beginner-friendly workout plan.",
        prompt:
          "Create a practical weekly fitness routine for me. First ask about my fitness level and available equipment.",
      },
      {
        icon: "fa-moon",
        title: "Improve my sleep",
        description: "Build a healthier sleep schedule.",
        prompt:
          "How can I improve my sleep quality and develop a consistent sleep routine?",
      },
    ];
  }

  const bmiValue = Number(bmi.bmIndex);
  const bodyFat = Number(bmi.bfp);
  const bmr = Number(bmi.bmr);

  const suggestions = [];

  if (Number.isFinite(bmiValue) && bmiValue > 0) {
    suggestions.push({
      icon: "fa-chart-line",
      title: "Understand my BMI",
      description: `Explore my BMI of ${bmiValue.toFixed(1)} and what it means.`,
      prompt:
        "Explain what my latest BMI and weight mean, including the " +
        "limitations of BMI, and suggest realistic health improvements. " +
        "If you don't have my numbers, ask me for them.",
    });
  }

  if (Number.isFinite(bmr) && bmr > 0) {
    suggestions.push({
      icon: "fa-fire",
      title: "Calculate my calorie needs",
      description: `My BMR is ${Math.round(bmr)} kcal/day.`,
      prompt:
        "Explain how to estimate my total daily energy expenditure from my " +
        "BMR and activity level. Ask me about my daily activity before " +
        "recommending a calorie target.",
    });
  }

  if (Number.isFinite(bodyFat) && bodyFat > 0) {
    suggestions.push({
      icon: "fa-heart-pulse",
      title: "Improve my body composition",
      description: `My recorded body fat is ${bodyFat.toFixed(1)}%.`,
      prompt:
        "Explain what my recorded body fat percentage can and cannot tell " +
        "me, and suggest sustainable nutrition and exercise habits.",
    });
  }

  suggestions.push({
    icon: "fa-calendar-days",
    title: "Create my weekly health plan",
    description: "Build a practical seven-day routine.",
    prompt:
      "Use my latest health assessment to help create a realistic seven-day " +
      "fitness and nutrition routine. Ask me about my health goals, activity " +
      "level, food preferences and exercise experience before finalizing the plan.",
  });

  return suggestions.slice(0, 4);
}

// ==========================================
// RENDER SUGGESTION CARDS
// ==========================================

function renderSuggestions(user, bmi) {
  const suggestions = generateSuggestions(user, bmi);

  suggestionsContainer.innerHTML = "";

  suggestions.forEach((item) => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "suggestion-card";

    const icon = document.createElement("i");
    icon.className = `fa-solid ${item.icon}`;

    const content = document.createElement("div");
    content.className = "suggestion-content";

    const title = document.createElement("strong");
    title.textContent = item.title;

    const description = document.createElement("span");
    description.textContent = item.description;

    content.append(title, description);
    button.append(icon, content);

    button.addEventListener("click", () => {
      sendMessage(item.prompt);
    });

    suggestionsContainer.appendChild(button);
  });
}

function renderDefaultSuggestions() {
  renderSuggestions(null, null);
}

// ==========================================
// SAFE RICH TEXT (no innerHTML)
// Supports: **bold**, # headings, - bullets, 1. numbered lists
// ==========================================

function renderRichText(container, text) {
  container.textContent = "";

  let list = null;
  let listType = null;

  const inline = (parent, str) => {
    str.split(/(\*\*[^*]+\*\*)/g).forEach((part) => {
      if (/^\*\*[^*]+\*\*$/.test(part)) {
        const strong = document.createElement("strong");
        strong.textContent = part.slice(2, -2);
        parent.appendChild(strong);
      } else if (part) {
        parent.appendChild(document.createTextNode(part));
      }
    });
  };

  String(text)
    .split("\n")
    .forEach((raw) => {
      const line = raw.trimEnd();

      const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
      const numbered = line.match(/^\s*\d+[.)]\s+(.*)$/);
      const match = bullet || numbered;

      if (match) {
        const type = numbered ? "ol" : "ul";

        if (!list || listType !== type) {
          list = document.createElement(type);
          listType = type;
          container.appendChild(list);
        }

        const li = document.createElement("li");
        inline(li, match[1]);
        list.appendChild(li);
        return;
      }

      list = null;
      listType = null;

      if (!line.trim()) return;

      const heading = line.match(/^#{1,6}\s+(.*)$/);
      const el = document.createElement(heading ? "h4" : "p");
      inline(el, heading ? heading[1] : line);
      container.appendChild(el);
    });
}

// ==========================================
// CHAT FORM SUBMISSION
// ==========================================

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = userInput.value.trim();

  if (!text) return;

  sendMessage(text);
});

// ==========================================
// SEND MESSAGE TO AI
// ==========================================

async function sendMessage(text) {
  if (!text || isSending) return;

  const token = getToken();

  if (!token) {
    handleSessionExpired();
    return;
  }

  welcome.hidden = true;

  addMessage(text, "user");

  userInput.value = "";

  isSending = true;
  sendBtn.disabled = true;

  const typing = document.createElement("div");
  typing.className = "typing";

  typing.innerHTML = `
    <span></span>
    <span></span>
    <span></span>
    <small>Routine AI is thinking...</small>
  `;

  messages.appendChild(typing);
  scrollToBottom();

  try {
    const response = await axios.post(
      AI_API_URL,
      {
        message: text,
        context: buildHealthContext(), // null when sharing is off
        history: conversation.slice(-MAX_HISTORY),
      },
      {
        headers: getAuthHeaders(),
        timeout: 70000,
      },
    );

    typing.remove();

    const answer = response.data?.response;

    if (!answer) {
      throw new Error("AI returned an empty response.");
    }

    // Save to history only after a successful round trip
    conversation.push({ role: "user", content: text });
    conversation.push({ role: "assistant", content: answer });

    addMessage(answer, "bot");
  } catch (error) {
    console.error("Routine AI error:", error.response?.data || error.message);

    typing.remove();

    if (error.response?.status === 401) {
      addMessage("Your session has expired. Please log in again.", "bot");
      handleSessionExpired(false);
    } else {
      const errorMessage =
        error.response?.data?.message ||
        "Unable to connect to Routine AI. Please try again.";

      addMessage(errorMessage, "bot");
    }
  } finally {
    isSending = false;
    sendBtn.disabled = false;
    userInput.focus();
    scrollToBottom();
  }
}

// ==========================================
// DISPLAY CHAT MESSAGES
// ==========================================

function addMessage(text, sender) {
  const message = document.createElement("div");

  message.className = `message ${sender}`;

  if (sender === "bot") {
    const avatar = document.createElement("div");

    avatar.className = "avatar";
    avatar.innerHTML = '<i class="fa-solid fa-leaf"></i>';

    message.appendChild(avatar);
  }

  const content = document.createElement("div");

  content.className = "message-content";

  if (sender === "bot") {
    renderRichText(content, text);
  } else {
    // textContent keeps user input from being interpreted as HTML.
    content.textContent = String(text);
  }

  message.appendChild(content);
  messages.appendChild(message);

  scrollToBottom();
}

// ==========================================
// SCROLL
// ==========================================

function scrollToBottom() {
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

// ==========================================
// NEW CHAT
// ==========================================

newChatBtn.addEventListener("click", () => {
  if (isSending) return;

  messages.innerHTML = "";
  conversation = [];

  welcome.hidden = false;

  userInput.value = "";
  userInput.focus();

  scrollToBottom();
});

// ==========================================
// SESSION EXPIRED
// ==========================================

function handleSessionExpired(redirect = true) {
  if (!redirect) return;

  alert("Your session has expired. Please login again.");
  window.location.href = "../loginAuth/login.html";
}

// ==========================================
// INITIALIZE ROUTINE AI
// ==========================================

async function initializeRoutineAI() {
  const token = getToken();

  if (!token) {
    handleSessionExpired();
    return;
  }

  await fetchUserProfile();
}

document.addEventListener("DOMContentLoaded", () => {
  initializeRoutineAI();
});