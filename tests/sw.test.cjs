const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const sw=fs.readFileSync('sw.js','utf8');
const events={},ROOT='https://example.com/kotoba/sw.js';let fetches=[],removed=[],fail=false,offline=false;
const self={location:{href:ROOT},addEventListener:(k,f)=>events[k]=f,clients:{claim:async()=>{}},skipWaiting:async()=>{}};
const cacheData=new Map();const url=k=>String(k?.url||k);
const cache={addAll:async reqs=>{if(fail)throw Error('network');for(const r of reqs)cacheData.set(url(r),new Response(url(r)))},match:async k=>cacheData.get(url(k))?.clone(),put:async(k,v)=>cacheData.set(url(k),v.clone())};
const caches={open:async()=>cache,keys:async()=>['kotoba-offline-v201','unrelated'],delete:async k=>{removed.push(k);return true}};
const ctx={self,URL,Request,Response,caches,fetch:async req=>{fetches.push(url(req));if(offline)throw Error('offline');return new Response('network')}};
vm.createContext(ctx);vm.runInContext(sw,ctx);
const core=vm.runInContext('CORE',ctx);const name=vm.runInContext('CACHE',ctx);
async function runEvent(k,event={}){let jobs=[];events[k]({...event,waitUntil:p=>jobs.push(p),respondWith:p=>jobs.push(p)});return Promise.all(jobs)}
test('Bundle offline íntegro e todos os recursos existem',async()=>{for(const file of core)assert.ok(fs.existsSync(file),file);await runEvent('install');assert.equal(cacheData.size,core.length);await runEvent('activate');assert.ok(removed.includes('kotoba-offline-v201'));assert.ok(!removed.includes('unrelated'));assert.ok(!removed.includes(name))});
test('Navegação offline serve HTML e dados do mesmo cache, sem injetar scripts',async()=>{
 offline=true;const [r]=await runEvent('fetch',{request:{url:'https://example.com/kotoba/pratica.html',method:'GET',mode:'navigate'}});
 assert.equal(await r.text(),'https://example.com/kotoba/pratica.html');
 const [d]=await runEvent('fetch',{request:{url:'https://example.com/kotoba/data/catalog-v258.json',method:'GET',mode:'cors'}});
 assert.equal(await d.text(),'https://example.com/kotoba/data/catalog-v258.json');assert.equal(fetches.length,0);
 offline=false;
});
test('Falha de instalação rejeita versão incompleta',async()=>{fail=true;await assert.rejects(runEvent('install'));assert.ok(removed.includes(name));fail=false});
