export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [
  ...root.querySelectorAll(selector),
];
export const escapeHtml = (value = "") =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const asArray = (payload) => {
  if (Array.isArray(payload)) return payload;
  const candidate =
    payload?.data ??
    payload?.users ??
    payload?.payments ??
    payload?.records ??
    payload?.logs;
  if (Array.isArray(candidate)) return candidate;
  if (Array.isArray(candidate?.rows)) return candidate.rows;
  return [];
};
export const userName = (u = {}) =>
  u.name ||
  [u.firstName, u.lastName].filter(Boolean).join(" ") ||
  "Unnamed user";
export const isPremium = (u = {}) =>
  u.isPremium === true || String(u.plan || "").toLowerCase() === "premium";
export const formatDate = (v) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};
export const formatMoney = (v) =>
  Number.isFinite(Number(v))
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
      }).format(Number(v))
    : "—";
export const statusPill = (value) => {
  const s = String(value || "unknown");
  const x = s.toLowerCase();
  const cls = ["success", "paid", "completed", "active", "premium"].includes(x)
    ? "success"
    : ["pending", "processing"].includes(x)
      ? "pending"
      : ["failed", "cancelled", "canceled", "error"].includes(x)
        ? "failed"
        : "";
  return `<span class="pill ${cls}">${escapeHtml(s)}</span>`;
};
export function toast(message, error = false) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = message;
  el.classList.toggle("error", error);
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 3500);
}
export function debounce(fn, wait = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}
