const CACHE="secang-lab-v2.0.1";
const CORE=["./","./index.html","./style.css","./data.js","./extension.js","./app.js","./pwa.js","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(p=>new Request(p,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("secang-lab-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=="GET"||u.origin!==self.location.origin)return;
 const allowed=new Set(CORE.map(p=>new URL(p,self.registration.scope).pathname));
 if(req.mode!=="navigate"&&!allowed.has(u.pathname))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{const response=await fetch(req);if(response.ok&&allowed.has(u.pathname))await cache.put(req,response.clone());return response}
  catch(e){const saved=await cache.match(req);if(saved)return saved;if(req.mode==="navigate"){const home=await cache.match(new URL("./index.html",self.registration.scope));if(home)return home}return new Response("Konten belum tersedia secara offline.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}})}
 })());
});
