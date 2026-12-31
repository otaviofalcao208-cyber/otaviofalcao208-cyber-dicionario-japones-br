/* Kotoba v258 — pure data and scheduling rules; also used by Node tests. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KotobaModel=api})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const DAY=86400000, MIN=60000, LEVELS=['N5','N4','N3','N2','N1'];
 const clone=x=>JSON.parse(JSON.stringify(x));
 const norm=x=>String(x??'').normalize('NFKC').trim();
 const hira=x=>norm(x).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
 const key=w=>norm(w.jp)+'|'+hira(w.kana);
 const searchText=s=>hira(s).normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu,'$1').normalize('NFC').toLocaleLowerCase('pt-BR');
 const fields=['jp','kana','romaji','pt','category','level','example','exampleHiragana','translation','levelSource'];
 function cleanWord(w,id=w?.id){
  if(!w||typeof w.jp!=='string'||typeof w.pt!=='string'||!w.jp.trim()||!w.pt.trim())return null;
  const out={id:String(id||'')};
  for(const f of fields)out[f]=typeof w[f]==='string'?w[f].trim():'';
  out.level=LEVELS.includes(out.level)?out.level:'Sem nível';
  out.category=out.category||'Outros';out.fav=!!w.fav;
  if(w.jlptEstimated===true)out.jlptEstimated=true;
  return out;
 }
 function jlptIndex(lists){const m=new Map();for(const level of LEVELS)for(const pair of lists[level]||[]){if(!Array.isArray(pair)||!pair[0]||!pair[1])continue;const k=key({jp:pair[0],kana:pair[1]});if(!m.has(k))m.set(k,new Set());m.get(k).add(level)}return m}
 function classify(w,index){const x=cleanWord(w);if(!x)return null;const hit=index.get(key(x));if(x.levelSource==='manual')return x;if(hit?.size===1){x.level=[...hit][0];x.levelSource='lista-comunitaria';delete x.jlptEstimated;}else if(x.jlptEstimated||!LEVELS.includes(x.level)){x.level='Sem nível';x.levelSource=hit?.size>1?'ambiguo':'sem-referencia';delete x.jlptEstimated;}else{x.levelSource='legado';}return x}
 function compareRecords(a,b){if(!a)return b;if(!b)return a;if(a.t===b.t)return JSON.stringify(a.v)>=JSON.stringify(b.v)?a:b;return a.t>b.t?a:b}
 function validRecord(k,r){
  if(typeof k!=='string'||k.length>300||! /^(w|f|s|p):/.test(k)||!r||typeof r.t!=='string'||!/^\d{16}:[a-zA-Z0-9-]{1,64}$/.test(r.t)||!Object.hasOwn(r,'v'))return false;
  if(k.startsWith('w:'))return r.v===null||!!cleanWord(r.v,k.slice(2));
  if(k.startsWith('f:')||k.startsWith('p:'))return typeof r.v==='boolean';
  return r.v===null||(r.v&&typeof r.v==='object'&&Number.isFinite(r.v.due)&&r.v.due>=0&&Number.isFinite(r.v.interval)&&r.v.interval>=0&&Number.isFinite(r.v.reps)&&r.v.reps>=0);
 }
 function mergeRecords(a={},b={}){const out=Object.assign(Object.create(null),a);for(const [k,r] of Object.entries(b))if(validRecord(k,r))out[k]=compareRecords(out[k],r);return out}
 function materialize(catalog,records){const map=new Map(catalog.map(w=>[w.id,cleanWord(w)]));for(const [k,r]of Object.entries(records)){if(!k.startsWith('w:'))continue;const id=k.slice(2);if(r.v===null)map.delete(id);else{const w=cleanWord(r.v,id);if(w)map.set(id,w)}}for(const w of map.values())w.fav=records['f:'+w.id]?.v===true;return [...map.values()]}
 function legacyChanges(legacy,catalog,index){const changes=Object.create(null),byId=new Map(catalog.map(w=>[w.id,w])),byKey=new Map(catalog.map(w=>[key(w),w])),used=new Set();for(let i=0;i<legacy.length;i++){const w=legacy[i];if(!w||!w.jp||!w.pt)continue;let base=byId.get(String(w.id))||byKey.get(key(w));let id=base?.id||String(w.id||'legado-'+i);if(used.has(id)){id='legado-'+i+'-'+id;while(used.has(id))id+='x';base=null;}used.add(id);const source=cleanWord(w,id);if(source&&!base&&LEVELS.includes(source.level)&&!source.jlptEstimated)source.levelSource="manual";const entry=classify(source,index);if(!entry)continue;const comparison=base?classify(cleanWord(base),index):null;const data={...entry,fav:false};if(!comparison||fields.some(f=>f!=='levelSource'&&data[f]!==comparison[f]))changes['w:'+id]=data;if(w.fav)changes['f:'+id]=true;}return changes}
 function progressChanges(before={},after={}){const out=Object.create(null);for(const set of new Set([...Object.keys(before),...Object.keys(after)])){const a=new Set(Array.isArray(before[set])?before[set]:[]),b=new Set(Array.isArray(after[set])?after[set]:[]);for(const char of new Set([...a,...b]))if(a.has(char)!==b.has(char))out['p:'+encodeURIComponent(set)+':'+encodeURIComponent(char)]=b.has(char)}return out}
 function progressFromRecords(records){const out=Object.create(null);for(const [k,r]of Object.entries(records)){if(!k.startsWith('p:')||r.v!==true)continue;try{const [,set,ch]=k.split(':');const name=decodeURIComponent(set);(out[name]??=[]).push(decodeURIComponent(ch))}catch{}}return out}
 function schedule(previous,rating,now=Date.now()){if(!['again','hard','good','easy'].includes(rating))throw Error('Avaliação inválida');const p=previous||{interval:0,reps:0,lapses:0},interval=Math.max(0,Number(p.interval)||0);let next;
  if(rating==='again')next=10*MIN;else if(rating==='hard')next=interval>=DAY?Math.max(DAY,Math.round(interval*1.2/DAY)*DAY):DAY;else if(rating==='good')next=interval>=DAY?Math.max(3*DAY,Math.round(interval*2/DAY)*DAY):3*DAY;else next=interval>=DAY?Math.max(7*DAY,Math.round(interval*3/DAY)*DAY):7*DAY;
  next=Math.min(next,365*DAY);return{due:now+next,interval:next,reps:(Number(p.reps)||0)+1,lapses:(Number(p.lapses)||0)+(rating==='again'?1:0),last:now};
 }
 function dueQueue(words,records,now=Date.now(),limit=30){const due=[],fresh=[];for(const w of words){const r=records['s:'+w.id]?.v;if(r&&r.due<=now)due.push({id:w.id,due:r.due});else if(!r)fresh.push(w.id)}due.sort((a,b)=>a.due-b.due);return{ids:due.map(x=>x.id).concat(fresh.slice(0,Math.max(0,limit-due.length))).slice(0,limit),due:due.length,fresh:fresh.length}}
 return {DAY,MIN,LEVELS,clone,norm,hira,key,searchText,cleanWord,jlptIndex,classify,validRecord,mergeRecords,materialize,legacyChanges,progressChanges,progressFromRecords,schedule,dueQueue};
});
