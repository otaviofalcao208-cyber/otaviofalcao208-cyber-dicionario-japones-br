/* Uses the same IndexedDB and sync/backup records as v259. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),M=window.KotobaModel,Store=window.KotobaStore, byId=id=>wordById.get(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const prefKey='kotoba_v260_prefs';
const cats=['00-original','01-piscando','02-professor','03-sakura','04-leitor','05-aceno','06-fones','07-matcha','08-hachimaki'];
let prefs={name:'',cat:8,size:'normal'};
try{const p=JSON.parse(localStorage.getItem(prefKey)||'{}');if(typeof p.name==='string')prefs.name=p.name.slice(0,36);if(Number.isInteger(p.cat)&&cats[p.cat])prefs.cat=p.cat;if(p.size==='large')prefs.size='large'}catch{}
function catUrl(i){return './mascotes/'+cats[i]+'.png'}
function applyPrefs(){
 const logo=document.querySelector('header .brand img');
 logo.src=prefs.cat===8?'./icons/neko-192.png':catUrl(prefs.cat);
 document.documentElement.dataset.readingSize=prefs.size;
 $('v260-greeting').textContent=prefs.name?'Olá, '+prefs.name+'!':'Seu japonês, todos os dias.';
 if($('v260-name').value!==prefs.name)$('v260-name').value=prefs.name;
 $('v260-size').value=prefs.size;
 $('v260-cats').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===prefs.cat)));
}
function savePrefs(){try{localStorage.setItem(prefKey,JSON.stringify(prefs))}catch{notify('Não foi possível salvar a preferência neste aparelho.')}applyPrefs()}
$('v260-cats').innerHTML=cats.map((c,i)=>'<button type="button" data-cat="'+i+'" aria-label="'+esc(c.slice(3))+'"><img loading="lazy" alt="'+esc(c.slice(3))+'" src="'+catUrl(i)+'"></button>').join('');
$('v260-cats').onclick=e=>{const b=e.target.closest('[data-cat]');if(b){prefs.cat=+b.dataset.cat;savePrefs()}};
$('v260-name').onchange=e=>{prefs.name=e.target.value.trim().slice(0,36);savePrefs()};
$('v260-size').onchange=e=>{prefs.size=e.target.value==='large'?'large':'normal';savePrefs()};
applyPrefs();

function day(t=new Date()){return [t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-')}
const prefix='p:kotoba260-dia-';
function activityKey(kind,name){return prefix+day()+':'+encodeURIComponent(kind+' '+String(name).slice(0,140))}
async function activity(kind,name){const key=activityKey(kind,name);
 if(Store.records()[key]?.v===true)return;
 await Store.applyChanges({[key]:true});dashboard()
}
function statistics(){
 let dates=new Map(),xp=0;
 for(const [key,record] of Object.entries(Store.records())){
  if(!key.startsWith(prefix)||record.v!==true)continue;
  const d=key.slice(prefix.length,prefix.length+10);
  dates.set(d,(dates.get(d)||0)+1);
 }
 for(const n of dates.values())xp+=n*10+(n>=10?30:0);
 const now=new Date();let streak=0;if(!dates.has(day(now)))now.setDate(now.getDate()-1);
 for(let i=0;i<3660&&dates.has(day(now));i++){streak++;now.setDate(now.getDate()-1)}
 let learned=0;const levels=Object.fromEntries(M.LEVELS.map(l=>[l,{total:0,good:0}]));
 for(const w of words){
  const l=levels[w.level];if(l)l.total++;
  if((Store.records()['s:'+w.id]?.v?.interval||0)>=3*M.DAY){learned++;if(l)l.good++}
 }
 return {xp,streak,learned,today:dates.get(day())||0,levels}
}
function dashboard(){
 if(!loaded)return;
 const t=statistics(),n=t.today;
 $('v260-streak').textContent=t.streak+' '+(t.streak===1?'dia':'dias');
 $('v260-learned').textContent=t.learned.toLocaleString('pt-BR');
 $('v260-xp').textContent=t.xp.toLocaleString('pt-BR')+' XP';
 $('v260-today').textContent=n>=10?'Meta de hoje concluída!':(10-n)+' atividades para a meta de hoje.';
 $('v260-goal').textContent=n+' de 10 atividades';
 $('v260-percent').textContent=Math.min(100,n*10)+'%';
 $('v260-ring').style.setProperty('--p',Math.min(100,n*10)+'%');
 const queue=M.dueQueue(words,Store.records(),Date.now(),30);
 $('v260-due').textContent=queue.due?queue.due+' para revisar':'Revisão espaçada';
 [...$('levels').children].forEach((b,i)=>{
  const l=M.LEVELS[i],v=t.levels[l],p=v.total?Math.round(v.good/v.total*100):0;
  const colors=['#46ba98','#6c9eff','#a88def','#f4ac65','#ef89ad'];
  b.innerHTML='<b>'+l+'</b><span class="v260-meter"><span style="width:'+p+'%;background:'+colors[i]+'"></span></span><small>'+p+'%</small>';
  b.setAttribute('aria-label',l+' — '+v.good+' de '+v.total+' palavras consolidadas');
 });
 const ms=$('mission-summary');ms.textContent=n+' atividades hoje · '+t.xp+' XP acumulados';
}
let reviewId=null,busy=false;
function review(){
 const box=$('review-box'),status=$('review-status');
 if(!loaded){box.textContent='Preparando vocabulário…';return}
 const pool=M.dueQueue(words,Store.records(),Date.now(),30);
 status.textContent=pool.due+' revisões vencidas · '+pool.fresh+' novas palavras disponíveis';
 if(!pool.ids.length){box.textContent='Tudo revisado! Volte quando houver palavras agendadas.';return}
 if(!pool.ids.includes(reviewId))reviewId=pool.ids[0];
 const w=byId(reviewId);
 box.innerHTML='<div class="muted">'+esc(w.level||'Sem nível')+'</div><h2 class="review-word" lang="ja">'+esc(w.jp)+'</h2><div class="actions"><button id="review-audio">Ouvir</button><button id="review-answer">Revelar resposta</button></div><div id="review-hidden" hidden><h3>'+kotobaFurigana(w.jp,w.kana)+'</h3><p>'+esc(w.romaji)+'</p><h2>'+esc(w.pt)+'</h2>'+exampleMarkup(w)+'<div class="v260-grade">'+[['again','Repetir'],['hard','Difícil'],['good','Bom'],['easy','Fácil']].map(([v,t])=>'<button data-grade="'+v+'">'+t+'</button>').join('')+'</div></div>';
 $('review-audio').onclick=()=>speak(w.jp);
 $('review-answer').onclick=()=>{$('review-hidden').hidden=false;$('review-answer').hidden=true};
 box.querySelectorAll('[data-grade]').forEach(b=>b.onclick=async()=>{
  if(busy)return;busy=true;box.querySelectorAll('[data-grade]').forEach(x=>x.disabled=true);
  try{const when=Date.now(),key='s:'+w.id,record=M.schedule(Store.records()[key]?.v,b.dataset.grade,when);
   const ok=await Store.applyChanges({[key]:record,[activityKey('review',w.id)]:true});
   if(!ok){status.textContent='Falha ao salvar. Exporte um backup e tente novamente.';box.querySelectorAll('[data-grade]').forEach(x=>x.disabled=false);return}
   reviewId=null;if(!$('review').classList.contains('hidden'))review();dashboard()
  }finally{busy=false}
 })
}
const lessons=[
 ['に · Destino','学校に行きます。','がっこうにいきます。','Vou à escola.','に indica o destino de um movimento.'],
 ['を · Objeto','本を読みます。','ほんをよみます。','Leio um livro.','を marca o objeto direto da ação.'],
 ['で · Local','図書館で勉強します。','としょかんでべんきょうします。','Estudo na biblioteca.','で marca o local onde uma ação acontece.'],
 ['Verbos · Forma polida','昨日、映画を見ました。','きのう、えいがをみました。','Ontem vi um filme.','〜ます (presente), 〜ません (negativo), 〜ました (passado), 〜ませんでした (passado negativo).']
];
function grammar(){
 $('grammar-box').innerHTML=lessons.map(([title,jp,kana,pt,ex],i)=>'<article class="panel"><h2>'+esc(title)+'</h2>'+exampleMarkup({example:jp,exampleHiragana:kana,translation:pt})+'<p>'+esc(ex)+'</p><button data-grammar="'+i+'">Ouvir exemplo</button></article>').join('');
 $('grammar-box').querySelectorAll('[data-grammar]').forEach(b=>b.onclick=()=>{const i=+b.dataset.grammar;speak(lessons[i][1]);activity('grammar',i)})
}
const sentences=[
 [['学校','に','行きます'],['がっこう','に','いきます'],'Vou à escola.'],
 [['本','を','読みます'],['ほん','を','よみます'],'Leio um livro.'],
 [['図書館','で','勉強します'],['としょかん','で','べんきょうします'],'Estudo na biblioteca.']
];
let sentence=0;
function order(){
 const [jp,kana,pt]=sentences[sentence],box=$('order-box'),pick=[];
 box.innerHTML='<p>'+pt+'</p><div class="panel" id="order-answer" lang="ja">…</div><div class="v260-choices">'+[2,0,1].map(i=>'<button data-part="'+i+'">'+kotobaFurigana(jp[i],kana[i])+'</button>').join('')+'</div><p role="status" id="order-feedback"></p><div class="actions"><button id="order-reset">Recomeçar</button><button id="order-next" hidden>Próxima frase →</button></div>';
 box.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>{const i=+b.dataset.part;pick.push(i);b.disabled=true;$('order-answer').innerHTML=pick.map(k=>kotobaFurigana(jp[k],kana[k])).join('');
 if(pick.length===3){const correct=pick.join('')==='012';$('order-feedback').textContent=correct?'Correto!':'Tente novamente.';if(correct){activity('order',sentence);$('order-next').hidden=false;speak(jp.join(''))}}});
 $('order-reset').onclick=order;$('order-next').onclick=()=>{sentence=(sentence+1)%sentences.length;order()}
}
let quizQueue=[],quizIndex=0,quizRight=0,quizLevel='';
function quizStart(){
 if(!loaded)return;
 quizLevel=$('quiz-level').value;const pool=words.filter(w=>w.level===quizLevel&&w.pt);
 quizQueue=pool.slice().sort(()=>Math.random()-.5).slice(0,5);quizIndex=quizRight=0;quiz()
}
function quiz(){
 const box=$('quiz-box');if(!loaded){box.textContent='Carregando…';return}
 if(!quizQueue.length){box.innerHTML='<p>Pratique cinco palavras classificadas no nível escolhido. Exercício de vocabulário.</p><button id="quiz-start">Iniciar</button>';$('quiz-start').onclick=quizStart;return}
 if(quizIndex>=quizQueue.length){box.innerHTML='<h2>Resultado: '+quizRight+' de '+quizQueue.length+'</h2><button id="quiz-start">Novo exercício</button>';$('quiz-start').onclick=quizStart;return}
 const w=quizQueue[quizIndex],choices=[w,...words.filter(x=>x.level===quizLevel&&x.pt!==w.pt).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5);
 box.innerHTML='<p>Questão '+(quizIndex+1)+' / '+quizQueue.length+' · '+quizLevel+'</p><h2 lang="ja">'+kotobaFurigana(w.jp,w.kana)+'</h2><div class="v260-choices">'+choices.map((c,i)=>'<button data-quiz="'+i+'">'+esc(c.pt)+'</button>').join('')+'</div><p id="quiz-feedback" role="status"></p><button id="quiz-next" hidden>Continuar →</button>';
 box.querySelectorAll('[data-quiz]').forEach(b=>b.onclick=()=>{const ok=choices[+b.dataset.quiz].id===w.id;quizRight+=Number(ok);box.querySelectorAll('[data-quiz]').forEach(x=>x.disabled=true);$('quiz-feedback').textContent=ok?'Correto!':'Resposta: '+w.pt;$('quiz-next').hidden=false;activity('quiz',w.id)});
 $('quiz-next').onclick=()=>{quizIndex++;quiz()}
}
$('quiz-level').onchange=()=>{quizQueue=[];quiz()};
function missions(){
 dashboard();
 const steps=[['review','Revisar vocabulário','review'],['cafe','Completar o quiz do Café','study'],['video','Assistir a um episódio','interativo'],['order','Montar uma frase','order'],['quiz','Praticar vocabulário JLPT','quiz']];
 const records=Object.entries(Store.records());
 $('mission-list').innerHTML=steps.map(([key,title,page])=>{
  const done=records.some(([k,r])=>k.startsWith(prefix+day()+':'+encodeURIComponent(key+' '))&&r.v===true);
  return '<div class="panel row"><span>'+esc(title)+'<small>'+ (done?'Concluída':'10 XP por atividade')+'</small></span><button data-mission="'+page+'">'+(done?'Praticar':'Começar')+'</button></div>'
 }).join('');
 $('mission-list').querySelectorAll('[data-mission]').forEach(b=>b.onclick=()=>{location.hash=b.dataset.mission});
}
window.addEventListener('message',e=>{
 const frame=document.querySelector('#interativo iframe');
 if(e.origin!==location.origin||e.source!==frame.contentWindow||!e.data||typeof e.data!=='object')return;
 if(e.data.type==='kotoba-episode-completed'&&Number.isInteger(e.data.episode)&&e.data.episode>=1&&e.data.episode<=60)activity('video',e.data.episode)
});
window.addEventListener('kotoba-state',()=>{setTimeout(()=>{dashboard();if(!$('missions').classList.contains('hidden'))missions()},45)});
window.Kotoba260={activity,dashboard,loaded(){if(!$('review').classList.contains('hidden'))review();if(!$('quiz').classList.contains('hidden'))quiz()},route(page){dashboard();if(page==='review')review();if(page==='grammar')grammar();if(page==='quiz')quiz();if(page==='order')order();if(page==='missions')missions()}};
Store.ready.then(()=>{dashboard()});
})();
