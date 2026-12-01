# Routine Admin Panel

Modular vanilla-JavaScript admin dashboard.

## Files
- `admin.html`: dashboard markup and module entry point.
- `css/admin.css`: responsive styling.
- `js/config.js`: API base URL, token key and route configuration.
- `js/api.js`: authenticated fetch client and common HTTP error handling.
- `js/auth.js`: server-side admin-role verification and inactivity logout.
- `js/navigation.js`: sidebar and page navigation.
- `js/dashboard.js`: overview metrics and recent users.
- `js/users.js`: user list, search/filter, create, update and delete.
- `js/components/user-form.js` + `partials/user-form.html`: reusable Add/Edit modal.
- `js/payments.js`: payment listing, search and status filter.
- `js/health.js`: BMI/health record listing and search.
- `js/ai-activity.js`: AI request metrics and logs.
- `js/exports.js`: CSV exports.
- `js/utils.js`: escaping, formatting, status labels, debounce and toast.

## Existing API assumptions
The project context supplied these routes:
- `GET /api/user/me` — returns the signed-in user including `role`.
- `GET /api/user/all` — returns users.
- `PUT /api/user/:id` — updates a user.
- `DELETE /api/user/:id` — deletes a user.
- `GET /api/payment/all` — returns payments.
- `GET /api/bmi/all` — returns BMI records.

The following are configurable / optional assumptions:
- `POST /api/user/create` — create user. Change `ENDPOINTS.createUser` if your backend uses another route.
- `GET /api/admin/ai-activity` — AI monitoring endpoint.
- `GET /api/admin/stats` — aggregate dashboard stats. Dashboard falls back to loaded collections if this route is unavailable.

## Setup
1. Copy the `admin` directory into your frontend project, keeping the `css`, `js`, and `partials` directories together.
2. In `js/config.js`, set `API_BASE_URL` to your backend API origin and `TOKEN_KEY` to the exact localStorage key used by login.
3. Verify `LOGIN_URL` relative to `admin.html`.
4. Serve the frontend over HTTP (for example, Vite or your existing frontend server). Do not open the HTML file directly with `file://` because ES modules and fetch require a web server.
5. Confirm that the backend returns `{ data: [...] }`, an array, or one of the supported list shapes. Adjust `asArray()` if your response differs.

## Production security checklist
- The frontend admin gate is only a UX guard. Every admin API route must independently enforce JWT authentication and admin authorization on the server.
- Validate and authorize create/update/delete payloads on the backend. Do not trust role or premium fields submitted by the browser.
- Never expose passwords in user-list responses. Hash passwords server-side.
- Prefer HttpOnly, Secure, SameSite cookies over localStorage tokens when you can safely migrate your auth flow. Do not store refresh tokens in browser-readable storage.
- Serve over HTTPS. Configure CSP, HSTS, Helmet, CORS allowlists, rate limits and secure cookie settings at the server/reverse proxy.
- Use server-side pagination for large datasets. Add audit logging for user deletion, role changes and health-data access/exports.
- Health data should have stricter access control, retention and audit policies. Consider excluding it from general-purpose exports.
- Do not enable admin account creation or self-promotion unless that is explicitly intended and strongly controlled.

This is a production-oriented frontend structure, not a claim that the complete system is production-secure without the corresponding backend controls.
