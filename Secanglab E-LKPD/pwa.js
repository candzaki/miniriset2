(() => {
 const n=document.querySelector("#networkState"), install=document.querySelector("#install");
 const refresh=()=>{n.textContent=navigator.onLine?"Online":"Offline";n.classList.toggle("offline",!navigator.onLine)};
 window.addEventListener("online",refresh);window.addEventListener("offline",refresh);refresh();
 let deferred;
 window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;install.hidden=false});
 install.addEventListener("click",async()=>{if(!deferred)return;deferred.prompt();await deferred.userChoice;deferred=null;install.hidden=true});
 window.addEventListener("appinstalled",()=>{install.hidden=true});
 if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
})();
