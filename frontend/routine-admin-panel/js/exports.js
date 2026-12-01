import { CONFIG } from "./config.js";
import { apiGet } from "./api.js";
import { $, toast, asArray } from "./utils.js";
const columns={
 users:["id","name","email","role","isPremium","createdAt"],
 payments:["id","orderId","amount","status","provider","createdAt"],
 health:["id","userId","name","age","height","weight","bmIndex","createdAt"]
};
const quote=value=>`"${String(value??"").replace(/"/g,'""')}"`;
function localCsv(type,rows){const cols=columns[type];const csv=[cols.join(","),...rows.map(row=>cols.map(key=>quote(row[key])).join(","))].join("\r\n");const url=URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=`routine-${type}-${new Date().toISOString().slice(0,10)}.csv`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export function initExports(){document.querySelectorAll("[data-export]").forEach(button=>button.addEventListener("click",async()=>{
 const type=button.dataset.export;if(button.dataset.sensitive==="true"&&!confirm("This export contains sensitive health information. Continue?"))return;
 const old=button.textContent;button.disabled=true;button.textContent="Preparing…";
 try{
   // Prefer a server-side export endpoint once implemented; current UI fallback uses fetched datasets.
   const endpoint={users:CONFIG.ENDPOINTS.users,payments:CONFIG.ENDPOINTS.payments,health:CONFIG.ENDPOINTS.health}[type];
   const response=await apiGet(endpoint);const rows=asArray(response);
   if(!rows.length)throw new Error("There are no records to export.");
   localCsv(type,rows);toast(`${type} CSV downloaded.`);
 }catch(error){toast(error.message,true);}finally{button.disabled=false;button.textContent=old;}
}));}
