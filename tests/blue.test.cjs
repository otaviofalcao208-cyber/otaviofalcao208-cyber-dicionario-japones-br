const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const words=require('../data/catalog-v258.json'),wordById=new Map(words.map(w=>[w.id,w]));
const html=fs.readFileSync('index.html','utf8');
test('Café, seis perguntas, voz, pontuação e favorito no mesmo ID do catálogo',async()=>{
 const nodes={},saved={},pins=[],options=[];
 const context=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
 function element(id){return nodes[id]??={id,style:{},classList:{toggle(){}},dataset:{},firstChild:{},setAttribute(k,v){this[k]=v},getContext:()=>context}}
 const document={getElementById(id){assert.ok(html.includes('id="'+id+'"'),id);return element(id)},querySelectorAll(sel){return sel==='[data-pin]'?pins:options}};
 const Store={records:()=>saved,async applyChanges(x){for(const [k,v] of Object.entries(x))saved[k]={v}}};
 const spoken=[],env={document,Store,words,wordById,loaded:true,speak:x=>spoken.push(x)};env.window=env;
 vm.runInNewContext(fs.readFileSync('src/cafe.js','utf8'),env);
 const e=k=>nodes['c-'+k];
 assert.equal(e('pins').innerHTML.match(/data-pin=/g).length,6);
 for(const jp of ['猫','本','コーヒー','りんご','窓','植物']){
  assert.equal(e('jp').textContent,jp);e('listen').onclick();await e('love').onclick();e('next').onclick()
 }
 assert.deepEqual(Object.keys(saved).map(k=>wordById.get(k.slice(2)).jp),spoken);
 e('toggle').onclick();
 for(let i=0;i<6;i++){
  assert.equal(e('meaning').hidden,true);
  assert.equal(e('answers').innerHTML.match(/data-pick=/g).length,3);
  e('answers').onclick({target:{closest:()=>({dataset:{pick:String(i)}})}});
  if(i===5)assert.match(e('feedback').textContent,/6 de 6/);
  e('advance').onclick()
 }
 assert.equal(e('meaning').hidden,false);
});
test('Recursos locais, navegação e layouts web e móvel',()=>{
 for(const name of ['index.html','pratica.html']){
  const s=fs.readFileSync(name,'utf8'),ids=[...s.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const key of ['home','dict','study','write','fav'])assert.ok(s.includes('data-go="'+key+'"'));
  assert.doesNotMatch(s,/flashcards|study\.js/i);
  for(const [,path] of s.matchAll(/(?:src|href)="\.\/([^"#]+)"/g))assert.ok(fs.existsSync(path),path)
 }
 const style=fs.readFileSync('src/blue.css','utf8');
 assert.match(style,/min-width:960px/);assert.match(style,/max-width:959px/);
});
