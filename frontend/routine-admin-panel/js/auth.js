import { CONFIG } from "./config.js";
import { apiGet, logout } from "./api.js";
import { $, toast } from "./utils.js";

export async function verifyAdmin() {
  if(!localStorage.getItem(CONFIG.TOKEN_KEY)){ logout("Please sign in."); return null; }
  try {
    const response=await apiGet(CONFIG.ENDPOINTS.me);
    const user=response?.data ?? response?.user ?? response;
    if(String(user?.role || "").toLowerCase()!=="admin"){
      $("#gateMessage").textContent="Access denied. Administrator privileges are required.";
      $("#gateSpinner").hidden=true; $("#gateLogin").hidden=false;
      return null;
    }
    $("#adminName").textContent=user.name || user.email || "Administrator";
    $("#adminAvatar").textContent=(user.name || user.email || "A").trim().charAt(0).toUpperCase();
    $("#gate").hidden=true; document.body.classList.remove("locked");
    return user;
  } catch(error) {
    $("#gateMessage").textContent=error.message || "Unable to verify administrator access.";
    $("#gateSpinner").hidden=true; $("#gateLogin").hidden=false;
    toast(error.message,true);
    return null;
  }
}
export function setupIdleLogout(minutes=60) {
  let timer;
  const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>logout("Signed out due to inactivity."),minutes*60*1000);};
  ["click","keydown","touchstart"].forEach(event=>addEventListener(event,reset,{passive:true}));
  reset();
}
