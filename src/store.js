/* Local-first personal data. Catalog is never serialized into localStorage. */
(function(){
 'use strict';
 const M=window.KotobaModel, DB='kotoba-v258', FALLBACK='kotoba_v258_state';
 function read(key,def){try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw):def}catch{return def}}
 function uuid(){return globalThis.crypto?.randomUUID?.()||'d-'+Date.now()+'-'+Math.random().toString(36).slice(2)}
 function open(){return new Promise((resolve,reject)=>{if(!window.indexedDB)return reject(Error('IndexedDB indisponível'));const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>{req.result.createObjectStore('data')};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Feche outras abas antes de atualizar'))})}
 let db,mode='memória',state={records:Object.create(null),flags:{},device:uuid(),clock:0},queue=Promise.resolve();
 const snap=()=>M.clone(state);
 function combine(a,b){return{records:M.mergeRecords(a?.records,b.records),flags:{...(a?.flags||{}),...b.flags},device:a?.device||b.device,clock:Math.max(a?.clock||0,b.clock||0)}}
 function emit(){window.dispatchEvent(new CustomEvent('kotoba-state',{detail:{mode}}))}
 function status(msg,error=false){window.dispatchEvent(new CustomEvent('kotoba-storage',{detail:{msg,error}}))}
 function txRead(key){return new Promise((resolve,reject)=>{const t=db.transaction('data','readonly'),r=t.objectStore('data').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
 function txSave(next,checkpoint){return new Promise((resolve,reject)=>{const t=db.transaction('data','readwrite'),o=t.objectStore('data'),r=o.get('state');let merged;r.onsuccess=()=>{merged=combine(r.result,next);if(checkpoint&&r.result){const h=o.get('snapshots');h.onsuccess=()=>o.put([{date:Date.now(),state:r.result},...(h.result||[])].slice(0,5),'snapshots')}o.put(merged,'state')};t.oncomplete=()=>resolve(merged);t.onabort=t.onerror=()=>reject(t.error||Error('Falha no armazenamento'))})}
 function enqueue(checkpoint=false){const next=snap();queue=queue.catch(()=>{}).then(async()=>{try{if(db){const merged=await txSave(next,checkpoint);state=combine(merged,state);mode='IndexedDB'}else{const disk=read(FALLBACK,null);state=combine(disk,state);localStorage.setItem(FALLBACK,JSON.stringify(state));mode='localStorage'}status('Dados salvos neste aparelho');emit();return true}catch(e){status('Não foi possível salvar. Exporte um backup antes de fechar: '+e.message,true);return false}});return queue}
 function stamp(){const maxRecord=Object.values(state.records).reduce((m,r)=>Math.max(m,Number(r.t.split(':')[0])||0),0);state.clock=Math.max(Date.now(),state.clock+1,maxRecord+1);return String(state.clock).padStart(16,'0')+':'+state.device}
 function applyChanges(changes,checkpoint=false){const t=stamp();let changed=false;for(const [k,v]of Object.entries(changes)){const r={v,t};if(!M.validRecord(k,r))continue;if(JSON.stringify(state.records[k]?.v)===JSON.stringify(v))continue;state.records[k]=r;changed=true}if(changed||checkpoint){emit();return enqueue(checkpoint)}return Promise.resolve(true)}
 const ready=(async()=>{try{db=await open();mode='IndexedDB';state=combine(await txRead('state'),state);const fallback=read(FALLBACK,null);if(fallback)state=combine(state,fallback)}catch(e){db=null;mode='localStorage';state=combine(read(FALLBACK,null),state)}if(!state.flags.practiceMigrated){const legacy=read('kotoba_write_v7',{});const ok=await applyChanges(M.progressChanges({},legacy));if(ok){state.flags.practiceMigrated=true;if(!await enqueue())delete state.flags.practiceMigrated}}emit();return state})();
 async function migrate(catalog,index){await ready;if(state.flags.wordsMigrated)return true;const old=read('kotoba_words_v7',[]);if(Array.isArray(old)&&!await applyChanges(M.legacyChanges(old,catalog,index),true))return false;state.flags.wordsMigrated=true;const ok=await enqueue(true);if(!ok)delete state.flags.wordsMigrated;return ok}
 async function merge(remote,checkpoint=true){await ready;state.records=M.mergeRecords(state.records,remote);emit();return enqueue(checkpoint)}
 async function updateProgress(before,after){await ready;return applyChanges(M.progressChanges(before,after))}
 async function latest(){await ready;if(db)state=combine(await txRead('state'),state);else state=combine(read(FALLBACK,null),state);emit()}
 window.addEventListener('focus',()=>latest().catch(()=>{}));window.addEventListener('storage',e=>{if(e.key===FALLBACK)latest().catch(()=>{})});
 window.KotobaStore={ready,migrate,applyChanges,merge,latest,updateProgress,records:()=>state.records,progress:()=>M.progressFromRecords(state.records),mode:()=>mode,snapshots:async()=>{await ready;return db?(await txRead('snapshots')||[]):[]},flush:()=>queue};
})();
