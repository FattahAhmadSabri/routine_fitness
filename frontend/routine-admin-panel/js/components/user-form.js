import { $, toast } from "../utils.js";
import { saveUser } from "../users.js";

export async function mountUserForm() {
  const response = await fetch(
    new URL("../../partials/user-form.html", import.meta.url),
  );

  if (!response.ok) {
    throw new Error("Unable to load the user form partial.");
  }

  $("#userFormContainer").innerHTML = await response.text();

  const form = $("#userForm");

  $("#closeUserForm").addEventListener("click", closeUserForm);
  $("#cancelUserForm").addEventListener("click", closeUserForm);

  $("#userModal").addEventListener("click", (e) => {
    if (e.target.id === "userModal") {
      closeUserForm();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("#userModal").hidden) {
      closeUserForm();
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const button = $("#saveUserBtn");
    const userId = $("#userId").value;

    const payload = {
      name: $("#userName").value.trim(),
      email: $("#userEmail").value.trim(),
      age: Number($("#userAge").value),
      gender: $("#userGender").value,
      role: $("#userRole").value,
      isPremium: $("#userPremium").checked,
    };

    const password = $("#userPassword").value;

    if (
      !Number.isInteger(payload.age) ||
      payload.age < 1 ||
      payload.age > 120
    ) {
      toast("Please enter a valid age.", true);
      return;
    }

    if (!payload.gender) {
      toast("Please select gender.", true);
      return;
    }

    if (!userId && !password) {
      toast("Password is required for new users.", true);
      return;
    }

    if (password) {
      payload.password = password;
    }

    button.disabled = true;
    button.textContent = "Saving...";

    try {
      await saveUser(payload, userId);
    } catch (error) {
      toast(error.message, true);
    } finally {
      button.disabled = false;
      button.textContent = userId ? "Save changes" : "Create user";
    }
  });
}

export function openUserForm(user = null) {
  if (!$("#userModal")) {
    toast("User form is not ready.", true);
    return;
  }

  $("#userForm").reset();

  const userId = user ? (user.id ?? user._id) : "";

  $("#userId").value = userId || "";

  // Personal information
  $("#userName").value = user?.name || "";
  $("#userEmail").value = user?.email || "";
  $("#userAge").value = user?.age ?? "";
  $("#userGender").value = user?.gender || "";

  // Account information
  $("#userRole").value = user?.role || "user";
  $("#userPremium").checked = Boolean(user?.isPremium);

  // Password
  $("#userPassword").value = "";
  $("#userPassword").required = !user;

  $("#userPassword").placeholder = user
    ? "Leave blank to keep existing password"
    : "Enter password";

  // System metadata
  if ($("#userMetadata")) {
    $("#userMetadata").hidden = !user;
  }

  if (user) {
    $("#displayUserId").value = user.id ?? user._id ?? "";
    $("#createdAt").value = formatDateTime(user.createdAt);
    $("#updatedAt").value = formatDateTime(user.updatedAt);
  }

  // Form title
  $("#userFormTitle").textContent = user ? "Edit user" : "Create user";

  $("#saveUserBtn").textContent = user ? "Save changes" : "Create user";

  $("#userModal").hidden = false;
  $("#userName").focus();
}

export function closeUserForm() {
  if (!$("#userModal")) return;

  $("#userModal").hidden = true;
  $("#userForm").reset();
}

function formatDateTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
