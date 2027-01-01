/* Writing studio: local study notebook, dictionary examples and geometric stroke feedback. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const root=document.body;
const vocab=window.KotobaWritingVocabulary;
const strokeMap=window.KOTOBA_STROKES||{};
const keys={attempts:'kotoba-writing-attempts-v2',journal:'kotoba-writing-journal-v2',words:'kotoba-writing-words-v2'};
function load(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function persist(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
let attempts=load(keys.attempts,[]),journal=load(keys.journal,[]),wordRecords=load(keys.words,[]);
if(!Array.isArray(attempts))attempts=[];if(!Array.isArray(journal))journal=[];if(!Array.isArray(wordRecords))wordRecords=[];
const originalRender=render,originalGuide=renderStrokeGuide;
const oldDone=$('done').onclick,oldUndo=$('undo').onclick,oldClear=$('clear').onclick;
const families=['kanji','hiragana','katakana','hiragana_dakuon','hiragana_handakuon','katakana_dakuon','katakana_handakuon'];
const characterIndex=new Map();
for(const family of families){for(const [i,x] of (sets[family]||[]).entries())if(!characterIndex.has(x.char))characterIndex.set(x.char,{family,index:i})}
const isSupported=w=>Array.from(w[0]).every(c=>characterIndex.has(c));
let view='practice',activeWord=null,wordPosition=0,wordDone=new Set(),currentAssessment=null,focusedStroke=-1,renderKey='',detailKey='',wordSessionMessage='';
function node(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el}
function ruby(jp,kana){const r=node('ruby','word-ruby',jp);r.lang='ja';const rt=node('rt','',kana);r.append(rt);return r}
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const setText=(id,text)=>{$(id).textContent=text};
function selectCharacter(char){
 const info=characterIndex.get(char);if(!info)return false;
 if(set!==info.family)changeSet(info.family);
 index=info.index;strokes=[];paint();render();return true;
}
function setNav(next,scroll=true){
 view=next;root.dataset.writingView=next;
 document.querySelectorAll('.writing-subnav [data-view]').forEach(b=>{
   const yes=b.dataset.view===next;b.classList.toggle('active',yes);if(yes)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
 });
 if(root.classList.contains('focus-writing')&&next!=='practice'&&next!=='words')$('expandPad').click();
 $('word-panel').hidden=next!=='words';$('word-in-practice').hidden=next!=='words'||!activeWord;
 $('detail-panel').hidden=next==='words'||next==='progress';$('character-panel').hidden=next!=='characters';$('quiz-panel').hidden=next!=='characters';
 $('progress-panel').hidden=next!=='progress';$('performance-panel').hidden=next!=='progress';$('journal-panel').hidden=next!=='progress';
 if(next!=='words'&&activeWord){activeWord=null;wordDone.clear();wordSessionMessage='';wordPosition=0;render();}
 if(next==='words'&&!activeWord){const first=vocab.lessons.find(isSupported);if(first)startWord(first,false)}
 if(scroll){
  if(next==='practice'||next==='words')window.scrollTo({top:0,behavior:'smooth'});
  else $(next==='characters'?'character-panel':'progress-panel').scrollIntoView({block:'start',behavior:'smooth'});
 }
 if(next==='words'){showWordList();updateWordSequence()}
}
document.querySelectorAll('.writing-subnav [data-view]').forEach(b=>b.onclick=()=>setNav(b.dataset.view));
$('chooseCharacter').onclick=()=>setNav('characters');
$('characters').addEventListener('click',e=>{if(view==='characters'&&e.target.closest('.tile'))setNav('practice',true)});
function startWord(w,navigate=true){
 if(!isSupported(w))return;
 activeWord=w;wordDone=new Set();wordPosition=0;wordSessionMessage='';
 if(navigate||view!=='words'){view='words';setNav('words',true)}
 selectCharacter(Array.from(w[0])[0]);showWordList();updateWordSequence();
}
function wordStep(i){if(!activeWord)return;let chars=Array.from(activeWord[0]);if(i<0||i>=chars.length)return;wordPosition=i;selectCharacter(chars[i]);updateWordSequence()}
function updateWordSequence(){
 if(view!=='words'||!activeWord)return;
 const chars=Array.from(activeWord[0]);$('word-in-practice').hidden=false;
 setText('word-practice-title',activeWord[0]+' · '+activeWord[2]);setText('word-practice-reading',activeWord[1]);
 setText('word-progress-count',wordDone.size+' / '+chars.length);
 const el=$('word-sequence');el.replaceChildren();
 chars.forEach((ch,i)=>{
   const b=node('button','word-cell'+(i===wordPosition?' selected':'')+(wordDone.has(i)?' complete':''));b.type='button';
   b.append(node('span','',ch),node('small','',wordDone.has(i)?'✓':String(i+1)));b.setAttribute('aria-label','Caractere '+(i+1)+' '+ch);
   b.setAttribute('aria-pressed',String(i===wordPosition));b.onclick=()=>wordStep(i);el.append(b)
 });
 setText('character-index',(wordPosition+1)+' de '+chars.length+' na palavra');
 $('previousChar').disabled=wordPosition===0;$('nextChar').disabled=wordPosition===chars.length-1;$('done').textContent=wordDone.has(wordPosition)?'✓ Caractere praticado':'Concluir caractere';
 $('done').setAttribute('aria-pressed',String(wordDone.has(wordPosition)));
 const result=$('word-result');result.hidden=!wordSessionMessage;result.textContent=wordSessionMessage;
}
function wordRow(w,related=false){
 const wrapper=node('div','vocab-row'+(!related&&activeWord?.[0]===w[0]?' current-word':''));
 const box=node('div','vocab-copy');box.append(ruby(w[0],w[1]),node('span','word-meaning',w[2]));wrapper.append(box);
 if(isSupported(w)){
  const btn=node('button','vocab-train secondary',related?'Praticar':activeWord?.[0]===w[0]?'Reiniciar':'Praticar');btn.type='button';btn.onclick=()=>startWord(w);btn.setAttribute('aria-label','Praticar '+w[0]);wrapper.append(btn);
 }
 return wrapper;
}
function showWordList(){
 const query=norm($('word-search').value.trim()),el=$('word-list');el.replaceChildren();
 const all=[...vocab.lessons,...(activeWord?[activeWord]:[])];let entries=[];
 const unique=new Set();
 for(const w of all){if(!isSupported(w)||unique.has(w[0])||(query&&!norm(w.join(' ')).includes(query)))continue;unique.add(w[0]);entries.push(w)}
 if(query)for(const w of vocab.words){if(entries.length>=25)break;if(unique.has(w[0])||!isSupported(w)||!norm(w.join(' ')).includes(query))continue;unique.add(w[0]);entries.push(w)}
 for(const w of entries)el.append(wordRow(w));if(!entries.length)el.append(node('p','empty-info','Nenhuma palavra disponível para esse treino.'));
}
$('word-search').oninput=showWordList;
function updateDetail(){
 const item=selected(),char=item.char,hidden=root.classList.contains('memory-writing'),category=set.startsWith('kanji')?'Kanji':set.startsWith('hiragana')?'Hiragana':'Katakana';
 const data=window.KOTOBA_KANJI_DATA?.[char];
 setText('detail-glyph',hidden?'?':char);setText('detail-type',category);
 setText('detail-meaning',category==='Kanji'?(data?.[1]||item.meaning||'Significado ainda não cadastrado'):'Leitura '+item.read);
 const n=strokeMap[char]?.length||strokePaths.length;setText('detail-strokes',n?n+(n===1?' traço':' traços'):'Sem guia');
 const practiced=completed().has(char);setText('detail-practiced',practiced?'Praticado':'Não praticado');$('detail-practiced').classList.toggle('is-done',practiced);
 const parts=String(data?.[0]||'').split(/\s*\/\s*/).filter(Boolean);
 const on=parts.filter(x=>/[ァ-ヺ]/u.test(x)).join('・');
 const kun=parts.filter(x=>/[ぁ-ゖ]/u.test(x)).join('・');
 $('detail-readings').hidden=category!=='Kanji'||hidden;
 setText('reading-on',on||'—');setText('reading-kun',kun||'—');
 const el=$('related-vocab');el.replaceChildren();
 if(hidden){el.append(node('p','empty-info','Volte ao modo guiado para revelar os exemplos.'));return}
 const examples=(vocab.byChar[char]||[]).map(i=>vocab.words[i]).filter(Boolean);
 if(examples.length)for(const w of examples)el.append(wordRow(w,true));
 else el.append(node('p','empty-info',category==='Kanji'?'Ainda não há exemplos relacionados no catálogo.':'Selecione um kanji para ver palavras relacionadas e suas leituras.'));
}
function invalidateAssessment(){currentAssessment=null;focusedStroke=-1;$('evaluation').hidden=true;$('strokeOverlay').querySelector('.assessment-layer')?.remove()}
renderStrokeGuide=function(){originalGuide();if(currentAssessment)drawAssessmentOverlay()};
render=function(){
 const key=set+'|'+selected().char;
 if(key!==renderKey){renderKey=key;invalidateAssessment()}
 originalRender();
 const dkey=selected().char+'|'+root.classList.contains('memory-writing')+'|'+completed().has(selected().char)+'|'+strokePaths.length;
 if(detailKey!==dkey){detailKey=dkey;updateDetail()}
 if(view==='words'&&activeWord)updateWordSequence();
};
const previous=$('previousChar').onclick,next=$('nextChar').onclick;
$('previousChar').onclick=()=>{if(view==='words')wordStep(wordPosition-1);else previous()};
$('nextChar').onclick=()=>{if(view==='words')wordStep(wordPosition+1);else next()};
$('done').onclick=()=>{
 if(view!=='words'||!activeWord){oldDone();return}
 if(!strokes.length&&!wordDone.has(wordPosition)){wordSessionMessage='Desenhe o caractere antes de concluir esta etapa.';updateWordSequence();return}
 if(!completed().has(selected().char))oldDone();
 wordDone.add(wordPosition);const n=Array.from(activeWord[0]).length;
 if(wordDone.size===n){
  if(!wordRecords.some(w=>w.jp===activeWord[0])){const nextWords=[{jp:activeWord[0],date:Date.now()},...wordRecords];if(persist(keys.words,nextWords))wordRecords=nextWords;else showNote('Palavra concluída, mas não foi possível salvar o histórico.')}
  wordSessionMessage='Palavra concluída! '+activeWord[0]+' · '+activeWord[1];refreshPerformance();updateWordSequence();return;
 }
 const todo=Array.from({length:n},(_,i)=>i).find(i=>!wordDone.has(i)&&i>wordPosition)??Array.from({length:n},(_,i)=>i).find(i=>!wordDone.has(i));
 wordSessionMessage='';wordStep(todo)
};
$('stroke-filter').onchange=()=>render();
const random=$('random').onclick;$('random').onclick=()=>{if(view==='words'&&activeWord){let ws=vocab.lessons.filter(isSupported);startWord(ws[Math.floor(Math.random()*ws.length)]);return}random()};
const modeButtons=document.querySelectorAll('[data-mode]');
for(const b of modeButtons){const handler=b.onclick;b.onclick=()=>{invalidateAssessment();if(view==='words'&&b.dataset.mode==='challenge'){setNav('practice',false)};handler();detailKey='';updateDetail()}}
/* Pen controls and notebook. */
window.KotobaWritingInk={color:null,width:7};
const inkColors={auto:null,blue:'#4389df',red:'#db4d62'};
document.querySelectorAll('[data-ink]').forEach(b=>b.onclick=()=>{
 window.KotobaWritingInk.color=inkColors[b.dataset.ink];document.querySelectorAll('[data-ink]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));paint()
});
$('pen-size').oninput=e=>{window.KotobaWritingInk.width=Number(e.target.value);paint()};
$('saveDrawing').onclick=()=>{
 if(!strokes.length){showNote('Desenhe antes de salvar no caderno.');return}
 const record={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),char:selected().char,strokes:strokes.map(s=>s.length<=300?s:Array.from({length:300},(_,i)=>s[Math.round(i*(s.length-1)/299)])),date:Date.now(),ink:window.KotobaWritingInk.color,width:window.KotobaWritingInk.width};
 // Never silently discard saved sketches when saving a new one.
 const next=[record,...journal];if(!persist(keys.journal,next)){showNote('Não foi possível salvar. O armazenamento pode estar cheio.');return}
 journal=next;showNote('Desenho salvo no caderno.');refreshJournal()
};
function showNote(message){
 const old=$('studio-notice');if(old)old.remove();const el=node('div','studio-notice',message);el.id='studio-notice';el.setAttribute('role','status');$('write-panel').append(el);setTimeout(()=>el.remove(),3500)
}
function refreshJournal(){
 setText('journal-count',journal.length);$('journal-empty').hidden=!!journal.length;const el=$('journal-grid');el.replaceChildren();
 for(const j of journal){
  const item=node('div','journal-item'),b=node('button','journal-preview');b.type='button';b.setAttribute('aria-label','Abrir desenho de '+j.char);
  const svg=svgNode('svg',{viewBox:'0 0 100 100','aria-hidden':true});
  svg.append(svgNode('path',{d:'M50 0V100M0 50H100',stroke:'currentColor','stroke-dasharray':'2 3',opacity:'.18'}));
  for(const st of j.strokes||[])if(st.length)svg.append(svgNode('polyline',{points:st.map(p=>p[0]*100+','+p[1]*100).join(' '),fill:'none',stroke:j.ink||'currentColor','stroke-width':Math.max(1.3,(j.width||7)/3),'stroke-linecap':'round','stroke-linejoin':'round'}));
  b.append(svg);b.onclick=()=>{setNav('practice',false);selectCharacter(j.char);strokes=JSON.parse(JSON.stringify(j.strokes));window.KotobaWritingInk.color=j.ink||null;window.KotobaWritingInk.width=j.width||7;$('pen-size').value=window.KotobaWritingInk.width;document.querySelectorAll('[data-ink]').forEach(x=>x.setAttribute('aria-pressed',String(inkColors[x.dataset.ink]===window.KotobaWritingInk.color)));paint();$('write-panel').scrollIntoView({block:'start'});};
  const foot=node('div','journal-foot');foot.append(node('b','',j.char));let del=node('button','journal-remove','Excluir');del.type='button';del.setAttribute('aria-label','Excluir desenho de '+j.char);del.onclick=()=>{const next=journal.filter(x=>x.id!==j.id);if(persist(keys.journal,next)){journal=next;refreshJournal()}};foot.append(del);item.append(b,foot);el.append(item)
 }
}
/* Geometry: compare sampled references with corresponding strokes, then show
   direction, approximate position and a per-stroke visual overlay. */
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const mean=(a,b)=>a.reduce((acc,p,i)=>acc+dist(p,b[i]),0)/Math.max(1,a.length);
function sample(points,n=28){
 if(!points.length)return [];
 const acc=[0];for(let i=1;i<points.length;i++)acc.push(acc[i-1]+dist(points[i],points[i-1]));const total=acc.at(-1);if(total<.001)return Array.from({length:n},()=>points[0]);
 let k=1;return Array.from({length:n},(_,i)=>{const t=total*i/(n-1);while(k<points.length-1&&acc[k]<t)k++;const a=points[k-1],b=points[k],d=acc[k]-acc[k-1],v=d?(t-acc[k-1])/d:0;return[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v]});
}
function references(){
 const svg=$('strokeOverlay'),group=svgNode('g',{opacity:0});svg.append(group);
 try{return strokePaths.map(d=>{const el=svgNode('path',{d});group.append(el);let n=el.getTotalLength();return Array.from({length:28},(_,i)=>{const p=el.getPointAtLength(n*i/27);return[p.x/109,p.y/109]})})}finally{group.remove()}
}
function drawAssessmentOverlay(){
 const svg=$('strokeOverlay');svg.querySelector('.assessment-layer')?.remove();if(!currentAssessment)return;
 const g=svgNode('g',{class:'assessment-layer','pointer-events':'none'});
 currentAssessment.items.forEach((x,i)=>{
  if(!x.points?.length)return;
  const colored=x.status==='good'?'#229d7b':x.status==='missing'?'#d99129':'#e35c6b';
  const focus=focusedStroke===-1||focusedStroke===i;
  const line=svgNode('polyline',{points:x.points.map(p=>p[0]*109+','+p[1]*109).join(' '),fill:'none',stroke:colored,'stroke-width':focus?3.7:1.8,'stroke-linecap':'round','stroke-linejoin':'round',opacity:focus?.94:.2});
  if(x.status==='missing')line.setAttribute('stroke-dasharray','3 3');
  g.append(line);
  const p=x.points[0];if(focus){const px=Math.min(103,Math.max(6,p[0]*109-2)),py=Math.min(103,Math.max(6,p[1]*109-2));g.append(svgNode('circle',{cx:px,cy:py,r:4.4,fill:colored,stroke:'#fff','stroke-width':.6}));const text=svgNode('text',{x:px,y:py+.3,'font-size':5,'font-weight':700,'text-anchor':'middle','dominant-baseline':'central',fill:'#fff'});text.textContent=i+1;g.append(text)}
 });
 svg.append(g);
}
function renderAssessment(){
 const a=currentAssessment;if(!a)return;const el=$('evaluation');el.hidden=false;el.dataset.result=a.score>=75&&a.items.every(x=>x.status==='good')?'good':'retry';el.replaceChildren();
 const top=node('div','assessment-head');const left=node('div','assessment-score');left.append(node('strong','',a.score+'%'),node('small','','Semelhança geométrica'));top.append(left);
 const right=node('div','assessment-summary');right.append(node('b','',a.number+' / '+a.expected+' traços desenhados'),node('span','',a.items.filter(x=>x.status==='good').length+' traços próximos do modelo'));top.append(right);el.append(top);
 const legend=node('p','assessment-help','Toque em um traço abaixo para destacá-lo no desenho.');el.append(legend);
 const list=node('div','stroke-results');a.items.forEach((x,i)=>{
  const b=node('button','stroke-result '+x.status);b.type='button';b.setAttribute('aria-pressed',String(i===focusedStroke));b.append(node('strong','stroke-result-num',String(i+1)),node('span','',x.label));b.onclick=()=>{focusedStroke=focusedStroke===i?-1:i;renderAssessment();drawAssessmentOverlay()};list.append(b)
 });el.append(list);
 el.append(node('small','assessment-disclaimer','Estimativa experimental de posição, forma e direção; não equivale a uma avaliação de caligrafia.'));
 drawAssessmentOverlay();
}
$('assess').onclick=()=>{
 if(!strokePaths.length){showNote('Este caractere não tem guia geométrico disponível.');return}
 if(!strokes.length){showNote('Faça pelo menos um traço antes de avaliar.');return}
 const refs=references(),items=[],n=Math.max(refs.length,strokes.length);let total=0;
 for(let i=0;i<n;i++){
  const target=refs[i],user=strokes[i]?.length?sample(strokes[i]):null;
  if(!target){items.push({status:'extra',label:'Traço excedente',points:user});continue}
  if(!user){items.push({status:'missing',label:'Traço faltando',points:target});continue}
  const error=mean(user,target),reverse=mean([...user].reverse(),target);let label='Traço próximo',status='good';
  let best=i,bestError=error;refs.forEach((r,j)=>{if(j===i)return;const e=mean(user,r);if(e<bestError){bestError=e;best=j}});
  if(best!==i&&bestError+.055<error){status='order';label='Possível troca de ordem'}
  else if(reverse+.045<error&&reverse<.15){status='direction';label='Rever direção'}
  else if(error>.12){status='shape';label='Rever forma e posição'}
  let similarity=Math.max(0,Math.min(1,1-error/.32));if(status==='direction'||status==='order')similarity=Math.min(similarity,.55);
  total+=similarity;
  items.push({status,label,points:user})
 }
 currentAssessment={score:Math.round(total/Math.max(1,n)*100),number:strokes.length,expected:refs.length,items};focusedStroke=-1;
 const nextAttempts=[{char:selected().char,score:currentAssessment.score,date:Date.now(),count:strokes.length,expected:refs.length},...attempts];if(persist(keys.attempts,nextAttempts))attempts=nextAttempts;else showNote('Avaliação realizada, mas não foi possível salvar o histórico.');
 renderAssessment();refreshPerformance();$('evaluation').scrollIntoView({block:'nearest',behavior:'smooth'})
};
$('pad').addEventListener('pointerdown',invalidateAssessment);
$('undo').onclick=()=>{invalidateAssessment();oldUndo()};$('clear').onclick=()=>{invalidateAssessment();oldClear()};
function refreshPerformance(){
 setText('attempt-total',attempts.length);setText('attempt-average',attempts.length?Math.round(attempts.reduce((a,b)=>a+b.score,0)/attempts.length)+'%':'—');setText('word-total',wordRecords.length);
 $('attempt-empty').hidden=!!attempts.length;const el=$('attempt-list');el.replaceChildren();
 attempts.slice(0,8).forEach(a=>{const b=node('button','attempt-row');b.type='button';b.append(node('strong','attempt-char',a.char),node('span','',a.count+' / '+a.expected+' traços'),node('b',a.score>=75?'score-good':'score-retry',a.score+'%'));b.onclick=()=>{setNav('practice',false);selectCharacter(a.char);$('write-panel').scrollIntoView({block:'start'})};el.append(b)});
 $('reviewDifficult').disabled=!attempts.some(a=>a.score<75);
}
$('reviewDifficult').onclick=()=>{
 const find=[...attempts].filter(a=>a.score<75).sort((a,b)=>a.score-b.score)[0];if(find){setNav('practice',false);selectCharacter(find.char);$('write-panel').scrollIntoView({block:'start'})}
};
refreshPerformance();refreshJournal();showWordList();
setNav('practice',false);selectCharacter('学');render();requestAnimationFrame(()=>resize());
})();
