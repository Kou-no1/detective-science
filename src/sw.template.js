// Generated release: __CACHE_VERSION__
const scope=new URL(self.registration.scope),PREFIX="scidet-shell:"+scope.href+":",CACHE=PREFIX+"__CACHE_VERSION__";
const shell=new URL("./index.html",scope).href;
const assets=["./docs/virtual-lab-records.html","./docs/virtual-labs.html","./docs/virtual-lab-worksheets.html","./docs/circuit-lab.html","./docs/lens-lab.html","./docs/magnet-lab.html","./docs/dissolve-lab.html","./docs/lever-lab.html","./docs/pendulum-lab.html","./docs/user-guide.html","./docs/research-planner.html","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./assets/field/mission-liquid.webp?v=910c61fbee34","./assets/field/mission-pond.webp?v=62de68126c6b","./assets/field/mission-river.webp?v=9ac4165e407c","./assets/field/mission-fossil.webp?v=17798707ec9d","./assets/field/mission-moon.webp?v=c9a0bc144062","./assets/collection/tool-lab-mass.webp?v=59a0fbcfe8c5","./assets/collection/tool-lab-pendulum.webp?v=1e4502e389e2","./assets/collection/tool-lab-germination.webp?v=59b7a89f45aa","./assets/collection/tool-lab-litmus.webp?v=5c99fae65283",.../* FIELD_EXTRA_CACHE_BEGIN */[
  "./assets/field/field-magnet.webp?v=6fa9632e295f",
  "./assets/field/field-seed.webp?v=7e8316ca32bd",
  "./assets/field/field-air-water.webp?v=d557434e1756",
  "./assets/field/field-lens.webp?v=e4278e8e58f6",
  "./assets/field/field-current.webp?v=48b245fc4e3a",
  "./assets/field/field-buoyancy.webp?v=c069a8abba19"
]/* FIELD_EXTRA_CACHE_END */].map(p=>new URL(p,scope).href);
const isShell=url=>url.origin===scope.origin&&(url.pathname===scope.pathname||url.pathname===new URL(shell).pathname);
self.addEventListener("install",event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll([shell,...assets].map(url=>new Request(url,{cache:"reload"})));})());});
self.addEventListener("activate",event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());});
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;const url=new URL(event.request.url);
  if(event.request.mode==="navigate"&&isShell(url)){
    event.respondWith((async()=>{try{const response=await fetch(event.request);if(response.ok){try{const cache=await caches.open(CACHE);await cache.put(shell,response.clone());}catch{}}return response;}catch{const cached=await caches.match(shell,{cacheName:CACHE});return cached||new Response("オフラインの準備ができていません。最初はオンラインで開いてください。",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});}})());
  }else if(assets.includes(url.href)){event.respondWith((async()=>{const cached=await caches.match(event.request,{cacheName:CACHE});return cached||fetch(event.request);})());}
  else if(event.request.mode==="navigate"&&url.origin===scope.origin&&["./docs/virtual-labs.html","./docs/virtual-lab-worksheets.html"].some(p=>new URL(p,scope).pathname===url.pathname)){event.respondWith((async()=>{const base=new URL(url.pathname,url.origin).href;const cached=await caches.match(base,{cacheName:CACHE});return cached||fetch(event.request);})());}
});
