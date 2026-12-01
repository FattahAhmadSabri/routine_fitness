const loginForm = document.getElementById("loginForm");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const togglePassword = document.getElementById("togglePassword");
const message = document.getElementById("message");
const loginBtn = document.getElementById("loginBtn");
const btnText = document.getElementById("btnText");
const loader = document.getElementById("loader");

// ==========================================
// SHOW / HIDE PASSWORD
// ==========================================

togglePassword?.addEventListener("click", () => {
  const isPassword = passwordInput.type === "password";

  passwordInput.type = isPassword ? "text" : "password";
  togglePassword.textContent = isPassword ? "Hide" : "Show";
  togglePassword.setAttribute(
    "aria-label",
    isPassword ? "Hide password" : "Show password",
  );
});

// ==========================================
// MESSAGE HANDLER
// ==========================================

function showMessage(text, type = "error") {
  if (!message) return;

  message.textContent = text;
  message.style.color = type === "success" ? "#16803c" : "#dc2626";
}

// ==========================================
// LOGIN LOADER
// ==========================================

function setLoading(isLoading) {
  if (loginBtn) loginBtn.disabled = isLoading;

  if (btnText) {
    btnText.textContent = isLoading ? "Signing in..." : "Sign in";
  }

  if (loader) {
    loader.classList.toggle("hidden", !isLoading);
  }
}

// ==========================================
// LOGIN API
// ==========================================

loginForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  message.textContent = "";

  if (!emailInput.checkValidity() || !email) {
    showMessage("Please enter a valid email.");
    emailInput.focus();
    return;
  }

  if (!password) {
    showMessage("Please enter your password.");
    passwordInput.focus();
    return;
  }

  setLoading(true);

  try {
    const response = await api.post("/user/login", {
      email,
      password,
    });

    const result = response.data;

    if (!result.success || !result.token) {
      showMessage(result.message || "Login failed.");
      return;
    }

    // User details are inside result.data
    const user = result.data;

    if (!user || !user.role) {
      showMessage("User role not found in login response.");
      console.error("Login response:", result);
      return;
    }

    // Store JWT token
    localStorage.setItem("token", result.token);

    // Store user details
    localStorage.setItem(
      "user",
      JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isPremium: user.isPremium,
      }),
    );

    showMessage("Login successful!", "success");

    // Role-based redirect
    if (user.role.toLowerCase() === "admin") {
      window.location.href = "../routine-admin-panel/admin.html";
    } else {
      window.location.href = "../home/bmiHome.html";
    }
  } catch (error) {
    if (error.response) {
      const status = error.response.status;

      if (status === 400 || status === 401) {
        showMessage("Invalid email or password.");
      } else if (status === 403) {
        showMessage("Access denied.");
      } else if (status === 429) {
        showMessage("Too many login attempts. Try again later.");
      } else {
        showMessage(error.response.data?.message || "Something went wrong.");
      }
    } else if (error.code === "ECONNABORTED") {
      showMessage("Request timed out. Please try again.");
    } else {
      showMessage("Unable to connect to the server.");
    }

    console.error("Login Error:", error);
  } finally {
    setLoading(false);
  }
});

// ==========================================
// QUICK LOGIN CREDENTIALS
// ==========================================

const quickLoginAccounts = {
  admin: {
    email: "testadmin@gmail.com",
    password: "testAdmin4321",
  },

  user: {
    email: "sabritest@gmail.com",
    password: "testuser4321",
  },
};

// ==========================================
// QUICK LOGIN HANDLER
// ==========================================

async function quickLogin(accountType) {
  const account = quickLoginAccounts[accountType];

  if (!account) {
    showMessage("Invalid account selected.");
    return;
  }

  // Autofill login form
  emailInput.value = account.email;
  passwordInput.value = account.password;

  // Clear previous message
  message.textContent = "";

  // Trigger the same login API
  setLoading(true);

  try {
    const response = await api.post("/user/login", {
      email: account.email,
      password: account.password,
    });

    const result = response.data;

    if (!result.success || !result.token) {
      showMessage(result.message || "Login failed.");
      return;
    }

    const user = result.data;

    if (!user || !user.role) {
      showMessage("User role not found in login response.");
      console.error("Login response:", result);
      return;
    }

    // Store authentication details
    localStorage.setItem("token", result.token);

    localStorage.setItem(
      "user",
      JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isPremium: user.isPremium,
      }),
    );

    showMessage("Login successful!", "success");

    // Role-based redirect
    if (user.role.toLowerCase() === "admin") {
      window.location.href = "../routine-admin-panel/admin.html";
    } else {
      window.location.href = "../home/bmiHome.html";
    }
  } catch (error) {
    if (error.response) {
      const status = error.response.status;

      if (status === 400 || status === 401) {
        showMessage("Invalid email or password.");
      } else if (status === 403) {
        showMessage("Access denied.");
      } else if (status === 429) {
        showMessage("Too many login attempts. Try again later.");
      } else {
        showMessage(error.response.data?.message || "Something went wrong.");
      }
    } else {
      showMessage("Unable to connect to the server.");
    }

    console.error("Quick Login Error:", error);
  } finally {
    setLoading(false);
  }
}

// ==========================================
// QUICK LOGIN BUTTON EVENTS
// ==========================================

document.getElementById("adminQuickLogin")?.addEventListener("click", () => {
  quickLogin("admin");
});

document.getElementById("userQuickLogin")?.addEventListener("click", () => {
  quickLogin("user");
});

// ==========================================
// FORGOT PASSWORD
// ==========================================

document
  .querySelector('a[href="forgotPassword.html"]')
  ?.addEventListener("click", (e) => {
    // Allow normal navigation
  });

// ==========================================
// GOOGLE LOGIN
// ==========================================

// document.getElementById("googleLogin")?.addEventListener("click", () => {
//   window.location.href = `${API_BASE_URL}/user/google`;
// });
