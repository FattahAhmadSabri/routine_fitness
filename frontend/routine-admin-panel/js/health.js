import { CONFIG } from "./config.js";
import { apiGet } from "./api.js";
import { $, escapeHtml, asArray, formatDate, toast, debounce } from "./utils.js";
let records=[];
function render(){const q=$("#healthSearch").value.toLowerCase();const rows=records.filter(r=>`${r.user?.name||r.name||r.email||""} ${r.id||r._id||""}`.toLowerCase().includes(q));$("#healthTable").innerHTML=rows.map(r=>`<tr><td>${escapeHtml(r.user?.name||r.name||"—")}</td><td>${escapeHtml(r.age??"—")}</td><td>${escapeHtml(r.height??"—")}</td><td>${escapeHtml(r.weight??"—")}</td><td><b>${escapeHtml(r.bmIndex??r.bmi??"—")}</b></td><td>${formatDate(r.createdAt||r.created_at)}</td></tr>`).join("")||'<tr><td colspan="6" class="empty">No matching records.</td></tr>';$("#healthCount").textContent=`${rows.length} records`;}
export async function loadHealth(){try{const res=await apiGet(CONFIG.ENDPOINTS.health);records=asArray(res);render();return records;}catch(e){toast(e.message,true);throw e;}}
export function initHealth(){$("#healthSearch").addEventListener("input",debounce(render,250));$("#refreshHealthBtn").addEventListener("click",loadHealth);}
