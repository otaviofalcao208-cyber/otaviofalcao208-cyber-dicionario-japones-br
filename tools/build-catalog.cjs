const fs=require('node:fs'),vm=require('node:vm');
const path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const ctx={console:{info(){},warn(...args){console.warn(...args)},error(...args){console.error(...args)}},localStorage:{getItem(){return null},setItem(){}},document:{getElementById(){return null}},render(){},fetch:async()=>({ok:true,json:async()=>JSON.parse(fs.readFileSync('jlpt-niveis-v111.json','utf8'))}),setTimeout(){},clearTimeout(){}};
ctx.window=ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('data/legacy-core.js','utf8'),ctx);
const batches=JSON.parse(fs.readFileSync('data/catalog-batches.json','utf8'));
for(const file of batches)vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
vm.runInContext('kotobaRepairEntries()',ctx);
const M=require('../src/model.js');
const index=M.jlptIndex(JSON.parse(fs.readFileSync('jlpt-niveis-v111.json','utf8')));
const words=JSON.parse(vm.runInContext('JSON.stringify(words)',ctx)).map(w=>M.classify(w,index));
const ids=new Set();for(const w of words){if(!w.id||!w.jp||!w.pt||ids.has(w.id)) throw Error('Invalid ID or entry '+w.id);ids.add(w.id);w.fav=false;}
fs.writeFileSync('data/catalog-v258.json',JSON.stringify(words));
console.log('Catalog entries:',words.length);
