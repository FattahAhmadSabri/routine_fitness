import { CONFIG } from "./config.js";
import { apiGet, apiPost, apiPatch, apiDelete } from "./api.js";
import {
  $,
  escapeHtml,
  asArray,
  userName,
  isPremium,
  formatDate,
  statusPill,
  toast,
  debounce,
} from "./utils.js";
import { openUserForm, closeUserForm } from "./components/user-form.js";

let users = [];
const idOf = (u) => u.id ?? u._id;
function render() {
  const q = $("#userSearch").value.trim().toLowerCase(),
    filter = $("#userFilter").value;
  const rows = users.filter(
    (u) =>
      `${userName(u)} ${u.email || ""}`.toLowerCase().includes(q) &&
      (filter === "all" ||
        (filter === "premium" ? isPremium(u) : !isPremium(u))),
  );
  $("#usersTable").innerHTML =
    rows
      .map(
        (u) =>
          `<tr><td><div class="user-cell"><span class="avatar-mini">${escapeHtml(userName(u).charAt(0).toUpperCase())}</span><span><b>${escapeHtml(userName(u))}</b><small>${escapeHtml(idOf(u) ?? "ID unavailable")}</small></span></div></td><td>${escapeHtml(u.email || "—")}</td><td>${statusPill(u.role || "user")}</td><td>${statusPill(isPremium(u) ? "Premium" : "Free")}</td><td>${formatDate(u.createdAt || u.created_at)}</td><td><div class="row-actions"><button class="edit-btn" data-edit="${escapeHtml(idOf(u))}">Edit</button><button class="delete-btn" data-delete="${escapeHtml(idOf(u))}">Delete</button></div></td></tr>`,
      )
      .join("") ||
    `<tr><td colspan="6" class="empty">No matching users.</td></tr>`;
  $("#usersCount").textContent = `${rows.length} of ${users.length} users`;
  $("#userBadge").textContent = users.length;
}
export async function loadUsers() {
  $("#usersTable").innerHTML =
    '<tr><td colspan="6" class="empty">Loading users…</td></tr>';
  try {
    const response = await apiGet(CONFIG.ENDPOINTS.users);
    users = asArray(response);
    render();
    return users;
  } catch (error) {
    $("#usersTable").innerHTML =
      `<tr><td colspan="6" class="empty">${escapeHtml(error.message)} <button class="btn subtle" id="retryUsers">Retry</button></td></tr>`;
    toast(error.message, true);
    throw error;
  }
}
export function initUsers() {
  $("#userSearch").addEventListener("input", debounce(render, 250));
  $("#userFilter").addEventListener("change", render);
  $("#refreshUsersBtn").addEventListener("click", loadUsers);
  $("#addUserBtn").addEventListener("click", () => openUserForm());
  $("#usersTable").addEventListener("click", async (e) => {
    const edit = e.target.closest("[data-edit]");
    const del = e.target.closest("[data-delete]");
    if (edit) {
      const user = users.find((u) => String(idOf(u)) === edit.dataset.edit);
      if (user) openUserForm(user);
    }
    if (del) {
      const userId = del.dataset.delete;
      if (!userId) return;
      if (
        !confirm("Delete this user permanently? This action cannot be undone.")
      )
        return;
      del.disabled = true;
      try {
        await apiDelete(CONFIG.ENDPOINTS.userById(userId));
        toast("User deleted.");
        await loadUsers();
        document.dispatchEvent(new Event("admin:data-changed"));
      } catch (error) {
        toast(error.message, true);
        del.disabled = false;
      }
    }
    if (e.target.closest("#retryUsers")) loadUsers();
  });
}
export async function saveUser(payload, userId) {
  if (userId) await apiPatch(CONFIG.ENDPOINTS.userById(userId), payload);
  else await apiPost(CONFIG.ENDPOINTS.createUser, payload);
  toast(userId ? "User updated successfully." : "User created successfully.");
  closeUserForm();
  await loadUsers();
  document.dispatchEvent(new Event("admin:data-changed"));
}
