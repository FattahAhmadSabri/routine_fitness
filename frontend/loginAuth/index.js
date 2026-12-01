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

  // Email validation
  if (!emailInput.checkValidity() || !email) {
    showMessage("Please enter a valid email.");
    emailInput.focus();
    return;
  }

  // Password validation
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

    if (!response.data.success || !response.data.token) {
      showMessage(response.data.message || "Login failed.");
      return;
    }

    // Store JWT token only
    localStorage.setItem("token", response.data.token);

    // Clear any old user information
    localStorage.removeItem("user");

    showMessage("Login successful!", "success");

    // Redirect to home dashboard
    window.location.href = "../home/bmiHome.html";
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
