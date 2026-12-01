import { verifyAdmin, setupIdleLogout } from "./auth.js";
import { initNavigation } from "./navigation.js";
import { initUsers, loadUsers } from "./users.js";
import { initPayments, loadPayments } from "./payments.js";
import { initHealth, loadHealth } from "./health.js";
import { initAiActivity, loadAiActivity } from "./ai-activity.js";
import { initExports } from "./exports.js";
import { loadDashboard } from "./dashboard.js";
import { mountUserForm } from "./components/user-form.js";
import { $, toast } from "./utils.js";
import { logout } from "./api.js";

async function start(){
  const admin=await verifyAdmin(); if(!admin)return;
  setupIdleLogout(60);
  $("#year").textContent=new Date().getFullYear();
  await mountUserForm();
  initNavigation();initUsers();initPayments();initHealth();initAiActivity();initExports();
  $("#logoutBtn").addEventListener("click",()=>logout("You have signed out."));
  $("#refreshAllBtn").addEventListener("click",async()=>{try{await loadDashboard();await loadAiActivity();toast("Dashboard refreshed.");}catch(e){toast(e.message,true);}});
  document.addEventListener("admin:navigate",async e=>{
    try{
      if(e.detail.page==="overview")await loadDashboard();
      if(e.detail.page==="users")await loadUsers();
      if(e.detail.page==="payments")await loadPayments();
      if(e.detail.page==="health")await loadHealth();
      if(e.detail.page==="ai")await loadAiActivity();
    }catch{/* individual modules show errors */}
  });
  document.addEventListener("admin:data-changed",()=>loadDashboard().catch(()=>{}));
  await loadDashboard();
}
document.addEventListener("DOMContentLoaded",()=>start().catch(error=>{console.error(error);toast(error.message||"Admin panel failed to initialize.",true);}));
