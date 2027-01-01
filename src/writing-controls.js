/* Writing controls. The original data and storage engine remain unchanged. */
(()=>{
'use strict';
const byId=id=>document.getElementById(id);
let mode='guided',lastChar='',animationGeneration=0,animating=false;
const button=id=>byId(id);
const sayEval=(message,state='neutral')=>{const el=byId('evaluation');el.hidden=false;el.dataset.result=state;el.textContent=message;};
const clearEval=()=>{byId('evaluation').hidden=true;};
const originalRender=render,originalStrokeGuide=renderStrokeGuide;
const currentLabel=()=>{
 const family=set.startsWith('hiragana')?'Hiragana':set.startsWith('katakana')?'Katakana':'Kanji';
 if(family==='Kanji')return 'Kanji · '+(kanjiCategorySelect.selectedOptions[0]?.textContent.replace(/^.*?(?=[\p{L}])/u,'').replace(/\s*\(\d+\)$/,'')||'Todos');
 const subtype=set.endsWith('_dakuon')?'Dakuon':set.endsWith('_handakuon')?'Handakuon':'Básico';return family+' · '+subtype;
};
function refreshMetrics(){
 const n=sets[set].length, done=completed().size,pct=Math.round(100*done/Math.max(1,n));
 byId('progress-percent').textContent=pct+'%';byId('practice-meter').style.width=pct+'%';
 byId('completed-count').textContent=done;byId('pending-count').textContent=Math.max(0,n-done);
 byId('table-total').textContent=byId('characters').querySelectorAll('.tile').length;
 byId('table-caption').textContent=currentLabel();
 byId('empty-characters').hidden=!!byId('characters').querySelector('.tile');
 byId('character-index').textContent=(index+1)+' de '+n;
 byId('previousChar').disabled=index===0;byId('nextChar').disabled=index===n-1;
 byId('stroke-count').textContent=strokePaths.length?strokePaths.length+(strokePaths.length===1?' traço':' traços'):'Sem guia';
 byId('animateStroke').disabled=mode!=='guided'||!strokePaths.length;
 byId('stepStroke').disabled=mode!=='guided'||!strokePaths.length;
 byId('allStrokes').disabled=mode!=='guided'||!strokePaths.length;
 byId('toggleArrows').disabled=mode!=='guided'||!strokePaths.length;
 byId('assess').disabled=!strokePaths.length;
}
function cancelAnimation(){
 animationGeneration++;animating=false;byId('animateStroke').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l12 7-12 7z"/></svg> Animar';
 document.querySelector('#strokeOverlay .animation-layer')?.remove();
}
renderStrokeGuide=function(){
 originalStrokeGuide();
 const count=strokePaths.length;
 byId('stroke-count').textContent=count?count+(count===1?' traço':' traços'):'Sem guia';
 byId('toggleArrows').textContent=showArrows?'Ocultar setas':'Mostrar setas';
 byId('animateStroke').disabled=mode!=='guided'||!count;
 byId('assess').disabled=!count;
};
render=function(){
 const key=set+'|'+selected().char;
 if(lastChar!==key){cancelAnimation();clearEval();lastChar=key}
 originalRender();refreshMetrics();
 if(mode!=='guided'){
 byId('status').textContent=mode==='challenge'?'Desafio: escreva o caractere indicado pela leitura.':'Escreva de memória usando a leitura acima.';
 byId('strokeHelp').textContent='Volte ao modo Guiada para visualizar os traços.';
 }else if(strokePaths.length&&!strokeStep){
 byId('strokeHelp').textContent=strokePaths.length+' traços · siga os números e as setas.';
 }
};
function setMode(next){
 cancelAnimation();mode=next;document.body.classList.toggle('memory-writing',mode!=='guided');
 if(next==='challenge'&&sets[set].length>1){let n=Math.floor(Math.random()*(sets[set].length-1));if(n>=index)n++;index=n;strokes=[];paint()}
 document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mode===mode)));
 showGuide=mode==='guided';showArrows=mode==='guided';strokeStep=0;clearEval();render();
}
document.querySelectorAll('[data-mode]').forEach(x=>x.onclick=()=>setMode(x.dataset.mode));
const oldGuide=byId('guide').onclick;byId('guide').onclick=()=>{if(mode!=='guided'){setMode('guided');return}cancelAnimation();oldGuide()};
for(const id of ['toggleArrows','stepStroke','allStrokes']){
 const handler=byId(id).onclick;byId(id).onclick=()=>{cancelAnimation();handler();refreshMetrics()};
}
byId('character-search').addEventListener('input',()=>render());
function move(delta){
 const n=sets[set].length,next=index+delta;if(next<0||next>=n)return;
 index=next;strokes=[];paint();render();
}
byId('previousChar').onclick=()=>move(-1);byId('nextChar').onclick=()=>move(1);
for(const id of ['undo','clear','random']){
 const handler=byId(id).onclick;byId(id).onclick=()=>{cancelAnimation();clearEval();handler()};
}
byId('pad').addEventListener('pointerdown',()=>{cancelAnimation();clearEval()});
byId('expandPad').onclick=()=>{
 const expanded=document.body.classList.toggle('focus-writing');
 byId('expandPad').setAttribute('aria-label',expanded?'Restaurar área de escrita':'Ampliar área de escrita');
 byId('expandPad').setAttribute('aria-pressed',String(expanded));
 byId('expandPad').title=expanded?'Restaurar':'Ampliar';requestAnimationFrame(()=>{resize();byId('write-panel').scrollIntoView({block:'start'})});
};
new ResizeObserver(()=>resize()).observe(byId('pad'));
document.querySelectorAll('.writing-subnav [data-view]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('.writing-subnav [data-view]').forEach(x=>x.classList.toggle('active',x===b));
 if(document.body.classList.contains('focus-writing')&&b.dataset.view!=='practice'){byId('expandPad').click()}
 const ids={practice:'inicio',characters:'character-panel',quiz:'quiz-panel',progress:'progress-panel'};if(b.dataset.view==='practice'){window.scrollTo({top:0,behavior:'smooth'})}else{byId(ids[b.dataset.view]).scrollIntoView({block:'start'})}
});
byId('animateStroke').onclick=async()=>{
 if(animating){cancelAnimation();renderStrokeGuide();return}
 if(!strokePaths.length||mode!=='guided')return;
 cancelAnimation();const token=animationGeneration;animating=true;
 byId('animateStroke').textContent='Parar';const svg=byId('strokeOverlay');
 // Use the original geometric guide, then draw each genuine stroke path in order.
 svg.replaceChildren();if(showGuide)for(const d of strokePaths)svg.append(svgNode('path',{d,class:'stroke-background'}));
 const g=svgNode('g',{class:'animation-layer'});svg.append(g);
 for(let i=0;i<strokePaths.length;i++){
  if(token!==animationGeneration||!g.isConnected){cancelAnimation();return}
  const path=svgNode('path',{d:strokePaths[i],fill:'none',stroke:'#4686dc','stroke-width':3.3,'stroke-linecap':'round','stroke-linejoin':'round'});
  g.append(path);const len=path.getTotalLength();path.style.strokeDasharray=String(len);path.style.strokeDashoffset=String(len);
  byId('strokeHelp').textContent='Traço '+(i+1)+' de '+strokePaths.length;
  const a=path.animate([{strokeDashoffset:len},{strokeDashoffset:0}],{duration:Math.max(200,Math.min(1750,len*8/Number(byId("animation-speed").value))),fill:'forwards',easing:'ease-in-out'});
  try{await a.finished}catch{}
  if(token!==animationGeneration)return;
  path.style.strokeDashoffset='0';
 }
 if(token===animationGeneration){animating=false;byId('animateStroke').innerHTML='<svg viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z"/></svg> Animar';byId('strokeHelp').textContent='Animação concluída. Repita os traços na mesma ordem.';}
};
function resample(points,n=26){
 if(!points.length)return [];
 const cumulative=[0];for(let i=1;i<points.length;i++)cumulative.push(cumulative[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 const len=cumulative.at(-1);if(len<.001)return Array.from({length:n},()=>points[0]);
 let k=1;return Array.from({length:n},(_,i)=>{const t=len*i/(n-1);while(k<points.length-1&&cumulative[k]<t)k++;const a=points[k-1],b=points[k],diff=cumulative[k]-cumulative[k-1],v=diff>0?(t-cumulative[k-1])/diff:0;return[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v]});
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function mean(a,b){return a.reduce((sum,p,i)=>sum+distance(p,b[i]),0)/a.length}
byId('assess').onclick=()=>{
 if(!strokePaths.length){sayEval('Este caractere não possui guia geométrico disponível.');return}
 if(!strokes.length){sayEval('Faça um desenho na área de escrita antes de avaliar.');return}
 if(strokes.length!==strokePaths.length){sayEval('Quantidade: você fez '+strokes.length+' de '+strokePaths.length+' traços. Confira a ordem e tente novamente.','retry');return}
 const svg=byId('strokeOverlay'),layer=svgNode('g',{opacity:0});svg.append(layer);
 let sum=0,reversed=0,errors=[];
 try{
 for(let i=0;i<strokePaths.length;i++){
  const path=svgNode('path',{d:strokePaths[i]});layer.append(path);const len=path.getTotalLength();
  const ref=Array.from({length:26},(_,j)=>{const p=path.getPointAtLength(len*j/25);return[p.x/109,p.y/109]});
  const user=resample(strokes[i]);const f=mean(user,ref),rev=mean([...user].reverse(),ref);
  sum+=f;if(rev+.05<f)reversed++;
  if(f>.13)errors.push(i+1);
 }
 }catch{sayEval('Não consegui comparar este guia. Tente a prática guiada.');return}finally{layer.remove()}
 const sim=Math.max(0,Math.min(100,Math.round(100*(1-sum/strokePaths.length/.32))));
 const good=sim>=75&&reversed===0&&errors.length===0;
 const message='Semelhança aproximada: '+sim+'%. '+(good?'Boa aproximação dos traços!':(reversed?'Verifique a direção de '+reversed+' traço(s). ':'')+(errors.length?'Observe a forma e a posição dos traços '+errors.join(', ')+'.':'Confira a forma e tente mais uma vez.'));
 sayEval(message,good?'good':'retry');
};
document.querySelector('[data-family=kanji] .script-label small').textContent=sets.kanji.length.toLocaleString('pt-BR')+' caracteres';
render();
})();
