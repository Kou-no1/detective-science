// Generated release: __CACHE_VERSION__
const scope=new URL(self.registration.scope),PREFIX="scidet-shell:"+scope.href+":",CACHE=PREFIX+"__CACHE_VERSION__";
const shell=new URL("./index.html",scope).href;
const assets=["./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./assets/field/mission-liquid.webp?v=910c61fbee34","./assets/field/mission-pond.webp?v=62de68126c6b","./assets/field/mission-river.webp?v=9ac4165e407c","./assets/field/mission-fossil.webp?v=17798707ec9d","./assets/field/mission-moon.webp?v=c9a0bc144062","./assets/collection/tool-lab-mass.webp?v=59a0fbcfe8c5","./assets/collection/tool-lab-pendulum.webp?v=1e4502e389e2","./assets/collection/tool-lab-germination.webp?v=59b7a89f45aa","./assets/collection/tool-lab-litmus.webp?v=5c99fae65283","./assets/hero/scidet-poster.webp","./assets/3d/moon-view-v1.mjs","./assets/3d/vendor/three-r180/three.module.min.js","./assets/3d/vendor/three-r180/three.core.min.js","./assets/3d/vendor/three-r180/LICENSE"/*__VISUAL_ASSETS__*/].map(p=>new URL(p,scope).href);
// The optional videos stay on the network; the poster remains available offline.
const optionalVideos=new Set(["./assets/hero/scidet-desktop.mp4","./assets/hero/scidet-mobile.mp4"].map(p=>new URL(p,scope).pathname));
const isShell=url=>url.origin===scope.origin&&(url.pathname===scope.pathname||url.pathname===new URL(shell).pathname);
self.addEventListener("install",event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll([shell,...assets].map(url=>new Request(url,{cache:"reload"})));})());});
self.addEventListener("activate",event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());});
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;const url=new URL(event.request.url);
  // Let the browser handle media and Range requests without caching partial responses.
  if(url.origin===scope.origin&&optionalVideos.has(url.pathname))return;
  if(event.request.mode==="navigate"&&isShell(url)){
    event.respondWith((async()=>{try{const response=await fetch(event.request);if(response.ok){try{const cache=await caches.open(CACHE);await cache.put(shell,response.clone());}catch{}}return response;}catch{const cached=await caches.match(shell,{cacheName:CACHE});return cached||new Response("オフラインの準備ができていません。最初はオンラインで開いてください。",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});}})());
  }else if(assets.includes(url.href)){event.respondWith((async()=>{const cached=await caches.match(event.request,{cacheName:CACHE});return cached||fetch(event.request);})());}
});
