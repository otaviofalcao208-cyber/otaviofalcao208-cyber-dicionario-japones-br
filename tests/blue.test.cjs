const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const words=require('../data/catalog-v258.json'),wordById=new Map(words.map(w=>[w.id,w]));
const html=fs.readFileSync('index.html','utf8');
test('Café, seis perguntas, voz, pontuação e favorito no mesmo ID do catálogo',async()=>{
 const nodes={},saved={},pins=[],options=[],local={},activities=[];
 const context=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
 function element(id){return nodes[id]??={id,style:{},classList:{toggle(){}},dataset:{},firstChild:{},setAttribute(k,v){this[k]=v},getContext:()=>context}}
 const document={getElementById(id){assert.ok(html.includes('id="'+id+'"'),id);return element(id)},querySelectorAll(sel){return sel==='[data-pin]'?pins:options}};
 const Store={records:()=>saved,async applyChanges(x){for(const [k,v] of Object.entries(x))saved[k]={v}}};
 const spoken=[],env={document,Store,words,wordById,loaded:true,speak:x=>spoken.push(x),localStorage:{getItem:k=>local[k]||null,setItem:(k,v)=>local[k]=v},Kotoba260:{activity:(...a)=>activities.push(a)}};env.window=env;
 vm.runInNewContext(fs.readFileSync('src/cafe-scenes.js','utf8'),env);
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
 assert.equal(e('catalog-count').textContent,'7 cenários · 42 palavras');
 assert.equal(e('lesson').innerHTML.match(/<option/g).length,7);
 const distinct=new Set(['猫','本','コーヒー','りんご','窓','植物']);
 for(const [n,lesson] of env.KotobaCafeScenes.scenes.entries()){
  assert.equal(lesson.words.length,6);
  e('lesson').onchange({target:{value:String(n+1)}});
  assert.equal(e('pins').innerHTML.match(/data-pin=/g).length,6);
  for(const [j,w] of lesson.words.entries()){
   assert.equal(wordById.get(w[7]).jp,w[0],w[0]);
   assert.ok(!distinct.has(w[0]),w[0]);distinct.add(w[0]);
   assert.doesNotMatch(w[3].replace(/<ruby>[^<]+<rt>[^<]+<\/rt><\/ruby>/g,''),/[一-龯々]/u,w[0]);
   assert.equal(e('jp').textContent,w[0]);
   e('pins').onclick({target:{closest:()=>({dataset:{pin:String((j+1)%6)}})}});
  }
  // Translation, Japanese recognition and click-the-object with correct scores.
  for(const mode of ['translation','japanese','picture']){
   e('mode').onchange({target:{value:mode}});e('toggle').onclick();
   for(let j=0;j<6;j++){
    assert.match(e('feedback').textContent,new RegExp('Questão '+(j+1)+' de 6'));
    if(mode==='picture'){assert.equal(e('answers').innerHTML,'');e('pins').onclick({target:{closest:()=>({dataset:{pin:String(j)}})}})}
    else {assert.equal(e('answers').innerHTML.match(/data-pick=/g).length,3);e('answers').onclick({target:{closest:()=>({dataset:{pick:String(j)}})}})}
    if(j===5)assert.match(e('feedback').textContent,/6 de 6/);
    e('advance').onclick();
   }
   assert.equal(e('best').textContent,'Melhor: 6 / 6');
   // Round starts again from the first object for the next mode.
   e('lesson').onchange({target:{value:String(n+1)}});
  }
 }
 assert.equal(distinct.size,42);
 assert.equal(Object.keys(JSON.parse(local['kotoba-cafe-best-v1'])).length,19);
 assert.equal(activities.length,19);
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
