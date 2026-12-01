import { CONFIG } from "./config.js";
import { apiGet } from "./api.js";
import { $, escapeHtml, asArray, userName, isPremium, formatDate, statusPill, toast } from "./utils.js";
import { loadUsers } from "./users.js";
import { loadPayments } from "./payments.js";
import { loadHealth } from "./health.js";

export async function loadDashboard(){
  const results=await Promise.allSettled([apiGet(CONFIG.ENDPOINTS.stats),loadUsers(),loadPayments(),loadHealth()]);
  const stats=results[0].status==="fulfilled"?(results[0].value?.data??results[0].value):null;
  const users=results[1].status==="fulfilled"?results[1].value:[];
  const payments=results[2].status==="fulfilled"?results[2].value:[];
  const health=results[3].status==="fulfilled"?results[3].value:[];
  const successful=payments.filter(p=>["success","paid","completed"].includes(String(p.status||p.paymentStatus||"").toLowerCase())).length;
  $("#totalUsers").textContent=stats?.users??stats?.totalUsers??users.length;
  $("#premiumUsers").textContent=stats?.premiumUsers??users.filter(isPremium).length;
  $("#successfulPayments").textContent=stats?.successfulPayments??successful;
  $("#totalHealth").textContent=stats?.healthRecords??health.length;
  const recent=[...users].sort((a,b)=>new Date(b.createdAt||b.created_at||0)-new Date(a.createdAt||a.created_at||0)).slice(0,5);
  $("#recentUsers").innerHTML=recent.map(u=>`<tr><td><div class="user-cell"><span class="avatar-mini">${escapeHtml(userName(u).charAt(0).toUpperCase())}</span><b>${escapeHtml(userName(u))}</b></div></td><td>${escapeHtml(u.email||"—")}</td><td>${statusPill(isPremium(u)?"Premium":"Free")}</td><td>${formatDate(u.createdAt||u.created_at)}</td><td>${statusPill(u.status||"Active")}</td></tr>`).join("")||'<tr><td colspan="5" class="empty">No users found.</td></tr>';
  if(results.slice(1).some(x=>x.status==="rejected"))toast("Some dashboard sections could not be refreshed.",true);
}
