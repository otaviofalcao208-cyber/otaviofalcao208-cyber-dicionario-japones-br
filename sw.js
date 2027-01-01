/* Kotoba v258 — versioned, transactionally prepared offline bundle.
   No HTML rewriting or automatic dictionary mutation. */
const CACHE='kotoba-offline-v259-9771466e282f';
const ROOT=new URL('./',self.location.href);
const CORE=[
 './src/abertura.css','./src/v260.css','./src/v260.js','./atualizar.html',
 './mascotes/00-original.png','./mascotes/01-piscando.png','./mascotes/02-professor.png','./mascotes/03-sakura.png','./mascotes/04-leitor.png','./mascotes/05-aceno.png','./mascotes/06-fones.png','./mascotes/07-matcha.png','./mascotes/08-hachimaki.png',
 './src/interativo/player.html','./index.html','./pratica.html','./manifest.webmanifest',
 './src/android-bridge.js','./src/theme.css','./src/practice.css','./src/model.js','./src/store.js',
 './src/app.js','./src/backup.js','./src/cafe.js','./src/cafe-scenes.js','./src/blue.css','./src/copy.js','./src/nav.js','./src/sync.js','./src/offline.js','./src/practice.js','./src/writing-controls.js','./src/writing-studio.js','./src/writing-studio.css','./src/writing-vocabulary.js',
 './data/catalog-v258.json','./jlpt-niveis-v111.json','./kanji-dados.js','./tracos.js','./icons/neko-192.png','./icons/neko-512.png','./icons/neko-maskable-512.png'
];
const coreUrls=new Set(CORE.map(p=>new URL(p,ROOT).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
  // A partial network failure must not activate an incomplete version.
  await cache.addAll(CORE.map(path=>new Request(new URL(path,ROOT),{cache:'reload'})));
 }catch(error){await caches.delete(CACHE);throw error}
 // v201 never responds to OFFLINE_STATUS. Take over only once the full
 // v259 bundle is ready, without reloading pages or losing unsaved input.
 if((await caches.keys()).some(k=>k.startsWith('kotoba-offline-v201')))await self.skipWaiting();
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
   if(clean.href===new URL('./atualizar.html',ROOT).href){try{return await fetch(new Request(req,{cache:'no-store'}))}catch{return await cache.match(clean)||Response.error()}}
   if(clean.href===new URL('./src/interativo/player.html',ROOT).href)return await cache.match(clean)||await fetch(req);
   const page=clean.pathname.endsWith('/pratica.html')?new URL('./pratica.html',ROOT):new URL('./index.html',ROOT);
   // HTML and its JS are an atomic version. The worker updates independently.
   if(clean.pathname===ROOT.pathname||coreUrls.has(clean.href))return await cache.match(page)||await fetch(req);
   try{return await fetch(req)}catch{return await cache.match(page)||Response.error()}
  }
  if(/\/src\/interativo\/\d+\.mp4$/.test(clean.pathname)){const hit=await cache.match(clean);if(hit)return hit}
  if(coreUrls.has(clean.href))return await cache.match(clean)||await fetch(req);
  // Optional large dictionaries/resources: network first, cache only successful data.
  try{const response=await fetch(req);if(response.ok&&response.type==='basic'&&/\.(json|jsonx|js|css|png|mp4)$/.test(url.pathname)&&!url.pathname.endsWith('/sw.js')){const clone=response.clone();event.waitUntil(cache.put(req,clone).catch(()=>{}))}return response}catch{return await cache.match(req)||Response.error()}
 })());
});
