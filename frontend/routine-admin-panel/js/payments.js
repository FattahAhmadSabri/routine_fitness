import { CONFIG } from "./config.js";
import { apiGet } from "./api.js";
import {
  $,
  escapeHtml,
  formatDate,
  formatMoney,
  statusPill,
  toast,
  debounce,
} from "./utils.js";

let payments = [];
let currentPage = 1;
const pageSize = 10;

let totalPages = 1;
let totalCount = 0;

function render() {
  $("#paymentsTable").innerHTML =
    payments
      .map(
        (p) => `
      <tr>
        <td>${escapeHtml(p.orderId || "—")}</td>
        <td>
          <div>${escapeHtml(p.User?.name || "—")}</div>
          <small>${escapeHtml(p.User?.email || "—")}</small>
        </td>
        <td>${formatMoney(p.amount)}</td>
        <td>Cashfree</td>
        <td>${formatDate(p.createdAt)}</td>
        <td>${statusPill(p.status)}</td>
      </tr>
    `,
      )
      .join("") ||
    '<tr><td colspan="6" class="empty">No matching payments.</td></tr>';

  const start = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;

  const end = Math.min(currentPage * pageSize, totalCount);

  $("#paymentsCount").textContent =
    `Showing ${start}-${end} of ${totalCount} transactions`;

  $("#paymentsPageInfo").textContent = `Page ${currentPage} of ${totalPages}`;

  $("#paymentsPrevBtn").disabled = currentPage <= 1;
  $("#paymentsNextBtn").disabled = currentPage >= totalPages;
}

export async function loadPayments() {
  try {
    const search = $("#paymentSearch").value.trim();
    const status = $("#paymentFilter").value;

    const query = new URLSearchParams({
      page: currentPage,
      limit: pageSize,
      search,
      status: status === "all" ? "" : status,
    });

    const response = await apiGet(
      `${CONFIG.ENDPOINTS.payments}?${query.toString()}`,
    );

    // Supports the standard successResponse API structure.
    const result = response?.data?.data ?? response?.data ?? response;

    payments = Array.isArray(result?.rows) ? result.rows : [];
    totalCount = Number(result?.totalCount ?? 0);
    totalPages = Math.max(1, Number(result?.totalPages ?? 1));
    currentPage = Number(result?.currentPage ?? currentPage);

    render();

    return payments;
  } catch (error) {
    console.error("Load payments error:", error);
    toast(error.message || "Unable to load payments", true);
    throw error;
  }
}

export function initPayments() {
  $("#paymentSearch").addEventListener(
    "input",
    debounce(() => {
      currentPage = 1;
      loadPayments();
    }, 300),
  );

  $("#paymentFilter").addEventListener("change", () => {
    currentPage = 1;
    loadPayments();
  });

  $("#refreshPaymentsBtn").addEventListener("click", () => {
    loadPayments();
  });

  $("#paymentsPrevBtn").addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      loadPayments();
    }
  });

  $("#paymentsNextBtn").addEventListener("click", () => {
    if (currentPage < totalPages) {
      currentPage++;
      loadPayments();
    }
  });
}
