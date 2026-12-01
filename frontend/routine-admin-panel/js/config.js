// Keep this file environment-specific. Use your deployed API origin in production.
export const CONFIG = Object.freeze({
  API_BASE_URL: isProduction
    ? "http://16.113.194.240/5000/api"
    : "http://localhost:5000/api",
  TOKEN_KEY: "token",
  LOGIN_URL: "../../loginAuth/index.html",
  REQUEST_TIMEOUT_MS: 30000,
  ENDPOINTS: Object.freeze({
    me: "/user/me",
    users: "/user/all",
    createUser: "/user/register", // Confirm this route exists in your backend.
    userById: (id) => `/user/${encodeURIComponent(id)}`,
    payments: "/payments/all",
    health: "/bmi/all",
    ai: "/admin/ai-activity", // Optional; requires a backend admin route.
    stats: "/admin/stats", // Optional; falls back to locally loaded totals.
  }),
});
