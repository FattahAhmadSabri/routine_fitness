// ==========================================
// DOM ELEMENTS
// ==========================================

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const toast = document.getElementById("toast");
const adminBtn = document.getElementById("adminBtn");

// ==========================================
// TOAST NOTIFICATION
// ==========================================

function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timeout);

  showToast.timeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

// ==========================================
// SIDEBAR TOGGLE
// ==========================================

menuToggle?.addEventListener("click", () => {
  const isOpen = sidebar?.classList.toggle("open");

  menuToggle.setAttribute("aria-expanded", String(isOpen));

  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation" : "Open navigation",
  );
});

document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".main-nav a").forEach((item) => {
      item.classList.remove("active");
    });

    link.classList.add("active");

    sidebar?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

// ==========================================
// LOGOUT
// ==========================================

function logoutUser(event) {
  event.preventDefault();

  localStorage.removeItem("token");
  localStorage.removeItem("user");

  window.location.href = "../loginAuth/index.html";
}

// ==========================================
// HEALTH AI
// ==========================================

function openHealthAI() {
  window.location.href = "../aiHealthAssistance/aiHealth.html";
}

// ==========================================
// DYNAMIC DATE AND GREETING
// ==========================================

function updateTodayDate() {
  const todayLabel = document.getElementById("todayLabel");

  if (todayLabel) {
    todayLabel.textContent = new Intl.DateTimeFormat("en-IN", {
      weekday: "long",
      day: "2-digit",
      month: "long",
    })
      .format(new Date())
      .toUpperCase();
  }

  const hour = new Date().getHours();

  let greeting = "Good evening";

  if (hour < 12) {
    greeting = "Good morning";
  } else if (hour < 17) {
    greeting = "Good afternoon";
  }

  const greetingText = document.getElementById("greetingText");

  if (greetingText) {
    greetingText.textContent = greeting;
  }
}

// ==========================================
// USER PROFILE API
// ==========================================

async function fetchUserProfile() {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "../loginAuth/index.html";
    return;
  }

  try {
    console.log("Fetching user profile...");

    const response = await api.get("/user/me");

    const user = response.data?.data;

    if (!response.data.success || !user) {
      throw new Error("Invalid profile response");
    }

    console.log("User profile fetched successfully:", user);

    // ======================================
    // ADMIN PANEL VISIBILITY
    // ======================================

    const adminPanel = document.getElementById("adminPanel");

    if (adminPanel) {
      adminPanel.hidden = user.role !== "admin";
    }

    // ======================================
    // UPDATE USER INFORMATION
    // ======================================

    updateUserDetails(user);

    // ======================================
    // UPDATE BMI INFORMATION
    // ======================================

    updateBMI(user.BMIs);

    // ======================================
    // PREMIUM UI
    // ======================================

    const isPremium =
      user.isPremium === true ||
      user.isPremium === "true" ||
      user.isPremium === 1;

    updateSubscription(isPremium);
    updatePDFButton(isPremium);
    updatePremiumBMIButton(isPremium);
  } catch (error) {
    console.error("User Profile Error:", error);

    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      window.location.href = "../loginAuth/index.html";
      return;
    }

    showToast(error.response?.data?.message || "Unable to load your profile.");
  }
}

// ==========================================
// UPDATE USER DETAILS
// ==========================================

function updateUserDetails(user) {
  const fullName = user.name?.trim() || "User";
  const firstName = fullName.split(/\s+/)[0] || "there";

  // Sidebar
  const sidebarName = document.getElementById("sidebarUserName");
  const sidebarEmail = document.getElementById("sidebarUserEmail");

  if (sidebarName) {
    sidebarName.textContent = fullName;
  }

  if (sidebarEmail) {
    sidebarEmail.textContent = user.email || "";
  }

  // Dashboard greeting
  const dashboardName = document.getElementById("dashboardUserName");

  if (dashboardName) {
    dashboardName.textContent = firstName;
  }

  // User initials
  const initials = fullName
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const userInitials = document.getElementById("userInitials");
  const topbarInitials = document.getElementById("topbarInitials");

  if (userInitials) {
    userInitials.textContent = initials;
  }

  if (topbarInitials) {
    topbarInitials.textContent = initials;
  }
}

// ==========================================
// UPDATE BMI INFORMATION
// ==========================================

function updateBMI(bmiRecords) {
  const elements = {
    bmiValue: document.getElementById("bmiValue"),
    bmiFoot: document.getElementById("bmiFoot"),
    bmiMarker: document.getElementById("bmiMarker"),
    bmiCategory: document.getElementById("bmiCategory"),
    bmrValue: document.getElementById("bmrValue"),
    bmrFoot: document.getElementById("bmrFoot"),
    bfpValue: document.getElementById("bfpValue"),
    bfpFoot: document.getElementById("bfpFoot"),
  };

  // Safe setter
  function setText(el, text) {
    if (el) el.textContent = text;
  }

  // Reset metrics
  function resetMetrics() {
    setText(elements.bmiValue, "--");
    setText(elements.bmiFoot, "No BMI record available");
    setText(elements.bmiCategory, "Not available");

    if (elements.bmiMarker) {
      elements.bmiMarker.style.display = "none";
    }

    setText(elements.bmrValue, "--");
    setText(elements.bmrFoot, "No BMR record available");

    setText(elements.bfpValue, "--");
    setText(elements.bfpFoot, "No body fat record available");
  }

  if (!Array.isArray(bmiRecords) || bmiRecords.length === 0) {
    resetMetrics();
    return;
  }

  // Get latest BMI record
  const latestBMI = [...bmiRecords]
    .filter((record) => record?.createdAt)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )[0];

  if (!latestBMI) {
    resetMetrics();
    return;
  }

  const bmi = Number(latestBMI.bmIndex);
  const bmr = Number(latestBMI.bmr);
  const bfp = Number(latestBMI.bfp);

  if (!Number.isFinite(bmi)) {
    resetMetrics();
    return;
  }

  // BMI category
  let category = "Obesity Class III";

  if (bmi < 18.5) category = "Underweight";
  else if (bmi < 25) category = "Normal";
  else if (bmi < 30) category = "Overweight";
  else if (bmi < 35) category = "Obesity Class I";
  else if (bmi < 40) category = "Obesity Class II";

  setText(elements.bmiValue, bmi.toFixed(1));
  setText(elements.bmiCategory, category);

  setText(
    elements.bmiFoot,
    `${latestBMI.weight} kg · ${latestBMI.height} m · ` +
      `Recorded ${new Date(latestBMI.createdAt).toLocaleDateString("en-IN")}`,
  );

  // BMI scale marker
  if (elements.bmiMarker) {
    elements.bmiMarker.style.display = "block";

    elements.bmiMarker.style.left = `${Math.min(Math.max((bmi / 40) * 100, 0), 100)}%`;
  }

  // BMR
  setText(
    elements.bmrValue,
    Number.isFinite(bmr)
      ? bmr.toLocaleString("en-IN", {
          maximumFractionDigits: 1,
        })
      : "--",
  );

  setText(
    elements.bmrFoot,
    Number.isFinite(bmr)
      ? "Estimated calories burned at rest per day"
      : "BMR data not available",
  );

  // Body fat percentage
  setText(elements.bfpValue, Number.isFinite(bfp) ? bfp.toFixed(1) : "--");

  setText(
    elements.bfpFoot,
    Number.isFinite(bfp)
      ? "Estimated body fat percentage"
      : "Body fat data not available",
  );
}

// ==========================================
// PREMIUM UI
// ==========================================

function updateSubscription(isPremium) {
  const subscriptionBtn = document.getElementById("subscriptionBtn");

  if (!subscriptionBtn) return;

  if (isPremium) {
    // Premium user: show only golden crown
    subscriptionBtn.innerHTML = `<span class="crown-icon premium-crown">♛</span>`;

    subscriptionBtn.disabled = true;
    subscriptionBtn.classList.add("premium-user");
  } else {
    // Regular user
    subscriptionBtn.innerHTML = `
      <span class="crown-icon">♛</span>
      <span id="subscriptionText">Get Subscription</span>
      <span class="arrow">→</span>
    `;

    subscriptionBtn.disabled = false;
    subscriptionBtn.classList.remove("premium-user");
  }
}

// ==========================================
// PREMIUM PDF BUTTON
// ==========================================

function updatePDFButton(isPremium) {
  const pdfButton = document.getElementById("pdfDownloadBtn");

  if (!pdfButton) return;

  pdfButton.hidden = !isPremium;
}

// ==========================================
// PREMIUM BMI BUTTON
// ==========================================

function updatePremiumBMIButton(isPremium) {
  const addBmiBtn = document.getElementById("addBmiBtn");

  if (!addBmiBtn) return;

  addBmiBtn.hidden = !isPremium;
}

// ==========================================
// EXISTING DASHBOARD BUTTONS
// ==========================================

document.getElementById("logWorkout")?.addEventListener("click", () => {
  showToast("Activity logging is ready to connect.");
});

document.getElementById("workoutButton")?.addEventListener("click", () => {
  showToast("Workout details are coming soon.");
});

document.getElementById("activityPeriod")?.addEventListener("click", () => {
  showToast("Showing your activity for this week.");
});

// ==========================================
// PDF DOWNLOAD
// ==========================================

document
  .getElementById("pdfDownloadBtn")
  ?.addEventListener("click", async () => {
    try {
      const response = await api.post(
        "/bmi/generate-pdf",
        {},
        {
          responseType: "blob",
        },
      );

      const pdfBlob = new Blob([response.data], {
        type: "application/pdf",
      });

      const url = URL.createObjectURL(pdfBlob);

      const link = document.createElement("a");

      link.href = url;
      link.download = "Routine-Health-Report.pdf";

      document.body.appendChild(link);

      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("PDF Download Error:", error);

      showToast("Unable to download your health report.");
    }
  });

// ==========================================
// GYM CLOCK / REST TIMER
// ==========================================

(function () {
  const root = document.getElementById("gymClock");

  if (!root) return;

  const NS = "http://www.w3.org/2000/svg";
  const C = 200;
  const CIRC = 1137.3;

  const svg = root.querySelector(".gc-face svg");

  if (!svg) return;

  const ticks = svg.querySelector("#ticks");
  const nums = svg.querySelector("#nums");

  if (!ticks || !nums) return;

  function el(name, attributes, parent) {
    const element = document.createElementNS(NS, name);

    for (const key in attributes) {
      element.setAttribute(key, attributes[key]);
    }

    parent.appendChild(element);

    return element;
  }

  // Generate clock ticks
  for (let i = 0; i < 60; i++) {
    const big = i % 5 === 0;

    el(
      "line",
      {
        x1: C,
        y1: C - 160,
        x2: C,
        y2: C - (big ? 142 : 151),
        stroke: "var(--gc-chalk)",
        "stroke-width": big ? 4 : 1.5,
        "stroke-linecap": "round",
        opacity: big ? 1 : 0.6,
        transform: `rotate(${i * 6} ${C} ${C})`,
      },
      ticks,
    );
  }

  // Generate clock numbers
  for (let h = 1; h <= 12; h++) {
    const angle = (h * Math.PI) / 6;

    el(
      "text",
      {
        class: "num",
        x: C + Math.sin(angle) * 113,
        y: C - Math.cos(angle) * 113,
      },
      nums,
    ).textContent = h;
  }

  const hH = svg.querySelector("#hHand");
  const mH = svg.querySelector("#mHand");
  const sH = svg.querySelector("#sHand");

  const ring = svg.querySelector("#ring");

  const digital = document.getElementById("digital");
  const msg = document.getElementById("msg");

  const wrap = document.getElementById("plateWrap");
  const stopBtn = document.getElementById("stopBtn");

  const setsEl = document.getElementById("sets");

  // Prevent errors if required HTML elements are missing
  if (
    !hH ||
    !mH ||
    !sH ||
    !ring ||
    !digital ||
    !msg ||
    !wrap ||
    !stopBtn ||
    !setsEl
  ) {
    return;
  }

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let lastSec = -1;
  let rest = null;

  function place(element, degrees) {
    element.setAttribute(
      "transform",
      `translate(${C} ${C}) rotate(${degrees})`,
    );
  }

  function pad(number) {
    return number < 10 ? "0" + number : "" + number;
  }

  function message(hour) {
    if (hour < 5) return "Late-night grind. Respect.";
    if (hour < 9) return "Morning session. Go get it.";
    if (hour < 12) return "Prime time. Add a plate.";
    if (hour < 15) return "Lunch lift. Eat, then press.";
    if (hour < 19) return "Peak hours. Own the floor.";

    return "Last set of the day. Finish strong.";
  }

  function dayKey() {
    const d = new Date();

    return (
      "gymclock-sets-" +
      d.getFullYear() +
      "-" +
      d.getMonth() +
      "-" +
      d.getDate()
    );
  }

  // Restore daily sets
  let sets = 0;

  try {
    sets = parseInt(localStorage.getItem(dayKey()), 10) || 0;
  } catch (error) {
    console.error("Unable to read gym sets:", error);
  }

  setsEl.textContent = sets;

  // ======================================
  // TIMER BEEP
  // ======================================

  function beep() {
    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      const audioContext = new AudioContextClass();

      [0, 0.25, 0.5].forEach((time) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "square";
        oscillator.frequency.value = 880;

        gain.gain.setValueAtTime(0.12, audioContext.currentTime + time);

        gain.gain.exponentialRampToValueAtTime(
          0.001,
          audioContext.currentTime + time + 0.18,
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start(audioContext.currentTime + time);
        oscillator.stop(audioContext.currentTime + time + 0.2);
      });
    } catch (error) {
      console.error("Audio notification unavailable:", error);
    }
  }

  // ======================================
  // START REST TIMER
  // ======================================

  function startRest(seconds) {
    rest = {
      end: Date.now() + seconds * 1000,
      total: seconds * 1000,
    };

    ring.setAttribute("opacity", "1");

    stopBtn.hidden = false;

    wrap.classList.remove("done");
  }

  // ======================================
  // STOP REST TIMER
  // ======================================

  function stopRest(finished) {
    rest = null;

    ring.setAttribute("opacity", "0");

    stopBtn.hidden = true;

    digital.classList.remove("resting");

    lastSec = -1;

    if (finished) {
      wrap.classList.add("done");

      beep();

      setTimeout(() => {
        wrap.classList.remove("done");
      }, 3200);
    }
  }

  // ======================================
  // REST TIMER BUTTONS
  // ======================================

  root.querySelectorAll("[data-rest]").forEach((button) => {
    button.addEventListener("click", () => {
      const seconds = parseInt(button.getAttribute("data-rest"), 10);

      if (!Number.isFinite(seconds) || seconds <= 0) return;

      startRest(seconds);

      sets++;

      setsEl.textContent = sets;

      try {
        localStorage.setItem(dayKey(), sets);
      } catch (error) {
        console.error("Unable to save gym sets:", error);
      }
    });
  });

  stopBtn.addEventListener("click", () => {
    stopRest(false);
  });

  // ======================================
  // CLOCK AND TIMER UPDATE
  // ======================================

  function tick() {
    const d = new Date();

    const seconds = d.getSeconds() + (reduce ? 0 : d.getMilliseconds() / 1000);

    const minutes = d.getMinutes() + seconds / 60;

    const hour = (d.getHours() % 12) + minutes / 60;

    // Analog clock
    place(sH, seconds * 6);
    place(mH, minutes * 6);
    place(hH, hour * 30);

    // Rest timer
    if (rest) {
      const left = rest.end - Date.now();

      if (left <= 0) {
        stopRest(true);
      } else {
        ring.setAttribute("stroke-dashoffset", CIRC * (1 - left / rest.total));

        const remainingSeconds = Math.ceil(left / 1000);

        digital.textContent =
          "REST " +
          Math.floor(remainingSeconds / 60) +
          ":" +
          pad(remainingSeconds % 60);

        digital.classList.add("resting");

        msg.textContent =
          remainingSeconds <= 5 ? "Chalk up. Next set." : "Breathe. Recover.";
      }
    }

    // Update digital clock every second
    if (d.getSeconds() !== lastSec) {
      lastSec = d.getSeconds();

      const h12 = d.getHours() % 12 || 12;

      const ap = d.getHours() < 12 ? "AM" : "PM";

      svg.setAttribute(
        "aria-label",
        `Analog clock, ${h12}:${pad(d.getMinutes())} ${ap}`,
      );

      if (!rest) {
        digital.textContent = `${h12}:${pad(d.getMinutes())}:${pad(lastSec)} ${ap}`;

        msg.textContent = message(d.getHours());
      }

      // Clock animation
      if (lastSec === 0 && !reduce && !wrap.classList.contains("done")) {
        wrap.classList.remove("thud");

        void wrap.offsetWidth;

        wrap.classList.add("thud");
      }
    }

    if (reduce) {
      setTimeout(tick, 250);
    } else {
      requestAnimationFrame(tick);
    }
  }

  tick();
})();

// ==========================================
// ADMIN ACCESS VERIFICATION
// ==========================================

adminBtn?.addEventListener("click", async () => {
  try {
    adminBtn.disabled = true;

    console.log("Verifying admin access...");

    // Fetch actual user details from backend
    const response = await api.get("/user/me");

    const user = response.data?.data;

    if (!response.data?.success || !user) {
      throw new Error("Invalid user profile response");
    }

    console.log("Verified user role:", user.role);

    // Admin access
    if (user.role === "admin") {
      window.location.href = "../../routine-admin-panel/admin.html";
    } else {
      // Normal user
      window.location.replace("./bmiHome.html");
    }
  } catch (error) {
    console.error("Admin access verification failed:", error);

    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      window.location.href = "../loginAuth/index.html";
      return;
    }

    if (error.response?.status === 403) {
      window.location.replace("./bmiHome.html");
      return;
    }

    showToast(
      error.response?.data?.message ||
        "Unable to verify admin access. Please try again.",
    );
  } finally {
    if (adminBtn) {
      adminBtn.disabled = false;
    }
  }
});

// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

updateTodayDate();

// This calls GET /user/me when dashboard loads.
// The returned database role controls admin panel visibility.
fetchUserProfile();
