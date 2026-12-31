const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const M=require('../src/model.js');
const modelSource=fs.readFileSync('src/model.js','utf8'),storeSource=fs.readFileSync('src/store.js','utf8');
function load(disk){const listeners={};const ctx={console,localStorage:{getItem:k=>disk.get(k)||null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},CustomEvent:class{constructor(type,opt){this.type=type;this.detail=opt.detail}},addEventListener:(e,f)=>(listeners[e]??=[]).push(f),dispatchEvent:e=>(listeners[e.type]||[]).forEach(f=>f(e))};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(modelSource,ctx);vm.runInContext(storeSource,ctx);return ctx.KotobaStore;}
test('Fallback persistente, migração única e legado intacto',async()=>{
 const old=[{id:'c1',jp:'猫',kana:'ねこ',pt:'gato',fav:true,level:'N5'}],disk=new Map([['kotoba_words_v7',JSON.stringify(old)],['kotoba_write_v7',JSON.stringify({hiragana:['あ']})]]);
 let store=load(disk);await store.ready;await store.migrate([],new Map());
 assert.equal(store.records()['f:c1'].v,true);assert.deepEqual([...store.progress().hiragana],['あ']);
 await store.applyChanges({'f:c1':false,'w:c1':null});
 assert.equal(disk.get('kotoba_words_v7'),JSON.stringify(old));assert.equal(disk.get('kotoba_write_v7'),JSON.stringify({hiragana:['あ']}));
 store=load(disk);await store.ready;await store.migrate([],new Map());assert.equal(store.records()['f:c1'].v,false);assert.equal(store.records()['w:c1'].v,null);assert.equal(store.mode(),'localStorage');
});
