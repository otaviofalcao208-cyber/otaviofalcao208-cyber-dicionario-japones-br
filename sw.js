/* Kotoba v258 — versioned, transactionally prepared offline bundle.
   No HTML rewriting or automatic dictionary mutation. */
const CACHE='kotoba-offline-v259-3b6d5c0ca1e3';
const ROOT=new URL('./',self.location.href);
const CORE=[
 './index.html','./pratica.html','./manifest.webmanifest',
 './src/android-bridge.js','./src/theme.css','./src/practice.css','./src/model.js','./src/store.js',
 './src/app.js','./src/backup.js','./src/cafe.js','./src/blue.css','./src/copy.js','./src/nav.js','./src/sync.js','./src/offline.js','./src/practice.js',
 './data/catalog-v258.json','./jlpt-niveis-v111.json','./kanji-dados.js','./tracos.js','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png'
];
const coreUrls=new Set(CORE.map(p=>new URL(p,ROOT).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
  // A partial network failure must not activate an incomplete version.
  await cache.addAll(CORE.map(path=>new Request(new URL(path,ROOT),{cache:'reload'})));
 }catch(error){await caches.delete(CACHE);throw error}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('kotoba-offline-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data?.type==='SKIP_WAITING')self.skipWaiting();
 if(event.data?.type==='OFFLINE_STATUS')event.waitUntil((async()=>{const c=await caches.open(CACHE);const ok=(await Promise.all(CORE.map(x=>c.match(new URL(x,ROOT))))).every(Boolean);event.ports[0]?.postMessage({ok,cache:CACHE})})());
});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;const url=new URL(req.url);
 if(url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const clean=new URL(url.href);clean.search='';clean.hash='';
  if(req.mode==='navigate'){
   const page=clean.pathname.endsWith('/pratica.html')?new URL('./pratica.html',ROOT):new URL('./index.html',ROOT);
   // HTML and its JS are an atomic version. The worker updates independently.
   if(clean.pathname===ROOT.pathname||coreUrls.has(clean.href))return await cache.match(page)||await fetch(req);
   try{return await fetch(req)}catch{return await cache.match(page)||Response.error()}
  }
  if(coreUrls.has(clean.href))return await cache.match(clean)||await fetch(req);
  // Optional large dictionaries/resources: network first, cache only successful data.
  try{const response=await fetch(req);if(response.ok&&response.type==='basic'&&/\.(json|jsonx|js|css|png)$/.test(url.pathname)&&!url.pathname.endsWith('/sw.js')){const clone=response.clone();event.waitUntil(cache.put(req,clone).catch(()=>{}))}return response}catch{return await cache.match(req)||Response.error()}
 })());
});
