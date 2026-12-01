const isProduction =
  window.location.hostname !== "localhost" &&
  window.location.hostname !== "127.0.0.1";

export const CONFIG = Object.freeze({
  API_BASE_URL: isProduction
    ? "http://16.113.194.240/api"
    : "http://localhost:5000/api",

  TOKEN_KEY: "token",
  LOGIN_URL: "../../loginAuth/index.html",
  REQUEST_TIMEOUT_MS: 30000,

  ENDPOINTS: Object.freeze({
    me: "/user/me",
    users: "/user/all",
    createUser: "/user/register",
    userById: (id) => `/user/${encodeURIComponent(id)}`,
    payments: "/payments/all",
    health: "/bmi/all",
    ai: "/admin/ai-activity",
    stats: "/admin/stats",
  }),
});
