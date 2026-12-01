import { CONFIG } from "./config.js";

function redirectToLogin(message) {
  localStorage.removeItem(CONFIG.TOKEN_KEY);
  if (message) sessionStorage.setItem("logoutReason", message);
  location.replace(CONFIG.LOGIN_URL);
  throw new Error(message || "Authentication required");
}
export function logout(message) { redirectToLogin(message); }

export async function apiRequest(path, { method="GET", body, signal, responseType="json", headers={} } = {}) {
  const token=localStorage.getItem(CONFIG.TOKEN_KEY);
  if(!token) redirectToLogin("Please sign in to continue.");
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),CONFIG.REQUEST_TIMEOUT_MS);
  if(signal) signal.addEventListener("abort",()=>controller.abort(),{once:true});
  try {
    const response=await fetch(`${CONFIG.API_BASE_URL}${path}`,{
      method, signal:controller.signal,
      headers:{Accept:responseType==="blob"?"text/csv":"application/json",Authorization:`Bearer ${token}`,...(body!==undefined?{"Content-Type":"application/json"}:{}),...headers},
      body:body===undefined?undefined:JSON.stringify(body),
    });
    if(response.status===401) redirectToLogin("Your session has expired. Please sign in again.");
    if(response.status===403) throw new Error("You do not have permission to perform this action.");
    if(!response.ok){
      let message=`Request failed (${response.status})`;
      try{const error=await response.json();message=error.message||message;}catch{}
      throw new Error(message);
    }
    if(responseType==="blob") return response.blob();
    if(response.status===204) return null;
    return response.json();
  } catch(error) {
    if(error.name==="AbortError") throw new Error("The request timed out or was cancelled.");
    throw error;
  } finally { clearTimeout(timeout); }
}
export const apiGet=(path,options={})=>apiRequest(path,options);
export const apiPost=(path,body)=>apiRequest(path,{method:"POST",body});
export const apiPatch=(path,body)=>apiRequest(path,{method:"PATCH",body});
export const apiDelete=(path)=>apiRequest(path,{method:"DELETE"});
