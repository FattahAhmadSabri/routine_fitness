import { $, $$ } from "./utils.js";
const titles={overview:"Overview",users:"Users",payments:"Payments",health:"Health records",ai:"AI activity",exports:"Data exports"};
export function navigate(page) {
  if(!titles[page]) page="overview";
  $$(".page").forEach(el=>el.classList.toggle("visible",el.id===`page-${page}`));
  $$(".nav a[data-page]").forEach(el=>el.classList.toggle("active",el.dataset.page===page));
  $("#pageTitle").textContent=titles[page]; $("#breadcrumb").textContent=titles[page].toUpperCase();
  $("#sidebar").classList.remove("open"); $("#menuBtn").setAttribute("aria-expanded","false");
  history.replaceState(null,"",`#${page}`);
  document.dispatchEvent(new CustomEvent("admin:navigate",{detail:{page}}));
}
export function initNavigation() {
  $$(".nav a[data-page]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();navigate(a.dataset.page);}));
  $$("[data-navigate]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.navigate)));
  $("#menuBtn").addEventListener("click",()=>{const open=$("#sidebar").classList.toggle("open");$("#menuBtn").setAttribute("aria-expanded",String(open));});
  navigate(location.hash.slice(1)||"overview");
}
