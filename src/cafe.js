(()=>{
const $=id=>document.getElementById('c-'+id),all=s=>document.querySelectorAll(s);
const ctx=$('cafeart').getContext('2d');ctx.scale(2,2);
function rect(x,y,w,h,c,r=0){ctx.fillStyle=c;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);ctx.fill()}
function oval(x,y,w,h,c,angle=0){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,Math.PI*2);ctx.fill()}
function poly(p,c){ctx.beginPath();p.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill()}
function line(p,c,w){ctx.beginPath();p.forEach(([x,y])=>ctx.lineTo(x,y));ctx.lineWidth=w;ctx.lineCap='round';ctx.strokeStyle=c;ctx.stroke()}
function grad(y,h,a,b){let g=ctx.createLinearGradient(0,y,0,h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function drawOriginal(){
rect(0,0,600,360,grad(0,350,'#182d55','#365995'));rect(96,-15,461,258,'#0e213f',9);rect(107,0,439,230,grad(0,220,'#2450a3','#98dafa'));
oval(427,72,39,39,'#d8f3ff');for(let j=0;j<38;j++)oval(110+j*31%430,10+j*47%109,j%3?1:2,1.3,'#d7f4ff');
poly([[107,151],[159,113],[191,137],[284,64],[378,143],[458,117],[546,160],[546,230],[107,230]],'#4879b3');poly([[238,100],[284,64],[330,103],[302,91],[294,98],[277,88],[269,98],[263,93]],'#e0f4ff');
for(let j=0;j<17;j++){let x=107+26*j,y=134+j*29%55;rect(x,y,23,230-y,j%2?'#305584':'#253f71');for(let k=0;k<7;k++)if(y+k*11<220)rect(x+4+(k%2)*8,y+6+k*11,5,4,k%3?'#88b7ef':'#ecfaff')}
for(let x of [204,387])rect(x,0,9,231,'#172f51');rect(107,116,439,7,'#172f51');rect(79,227,492,14,'#132745',4);rect(0,251,600,109,grad(251,360,'#5783b3','#2b4c7a'));for(let j=0;j<6;j++)line([[0,266+j*20],[600,258+j*20]],'#25436e55',2);
line([[58,0],[58,44]],'#111e39',4);oval(58,77,39,9,'#b5e8ff');poly([[15,76],[39,39],[77,39],[101,76]],'#0e2242');oval(58,79,24,5,'#f1ffff');
for(let j=0;j<9;j++){let a=(j-4)*.31;oval(65+Math.sin(a)*35,210-Math.cos(a)*49,13,39,j%2?'#4ca1b2':'#28768e',a)}
poly([[30,206],[101,206],[90,266],[41,266]],'#92c4f0');rect(26,202,78,12,'#c6e5ff',4);
oval(490,268,92,13,'#0a1e4355');ctx.beginPath();ctx.moveTo(499,253);ctx.bezierCurveTo(574,297,594,225,563,207);ctx.strokeStyle='#111f3a';ctx.lineWidth=19;ctx.stroke();oval(488,213,54,62,'#142744');oval(478,224,30,40,'#bccfeb');poly([[420,158],[417,87],[459,119],[490,115],[530,86],[528,163]],'#182b4c');oval(474,151,58,48,'#1a3053');for(let x of [449,499]){oval(x,154,8,10,'#a9e6ff');oval(x,154,3,8,'#071836');oval(x-2,150,2,2,'white');oval(x,265,19,9,'#b0c9e9')}poly([[468,167],[480,167],[474,173]],'#ecaec3');for(let f of [-1,1])for(let j=0;j<3;j++)line([[474+f*35,170+j*5],[474+f*72,163+j*11]],'#cbe7ff',1.4);
for(let [dy,c] of [[10,'#102d59'],[5,'#d6edff'],[0,'#2856a7']])poly([[77,272+dy],[218,258+dy],[244,307+dy],[101,327+dy]],c);line([[92,273],[114,323]],'#8db7f1',3);
oval(301,280,65,16,'#cfeaff');oval(301,279,51,11,'#719bc6');oval(349,246,22,20,'#d0edff');oval(349,246,14,12,'#5278a2');rect(254,219,91,61,'#ceeaff',[2,2,28,28]);oval(299,219,46,13,'#effaff');oval(299,220,40,10,'#4d3540');oval(298,219,22,6,'#bc9587');oval(298,219,17,4,'#674554');
oval(411,328,42,7,'#1b365c88');oval(399,301,23,27,'#de617a',-.3);oval(420,302,22,26,'#c84e70',.3);line([[410,282],[405,266]],'#252445',4);oval(419,271,14,6,'#52b59f',-.5);
}
const originalWords=[['猫','ねこ · neko','Gato','<ruby>猫<rt>ねこ</rt></ruby>は<ruby>窓<rt>まど</rt></ruby>のそばにいます。','O gato está perto da janela.',79,33,"kotoba_100_v124_46"],['本','ほん · hon','Livro','<ruby>本<rt>ほん</rt></ruby>を<ruby>読<rt>よ</rt></ruby>んでいます。','Estou lendo um livro.',27,81,"kotoba_100_v124_3"],['コーヒー','kōhī','Café','コーヒーを<ruby>飲<rt>の</rt></ruby>みます。','Tomo café.',50,69,"kotoba_v189_77"],['りんご','ringo','Maçã','りんごを<ruby>食<rt>た</rt></ruby>べます。','Como uma maçã.',69,84,"kotoba_100_v124_12"],['窓','まど · mado','Janela','<ruby>窓<rt>まど</rt></ruby>を<ruby>開<rt>あ</rt></ruby>けます。','Abro a janela.',43,19,"kotoba_100_v124_19"],['植物','しょくぶつ · shokubutsu','Planta','<ruby>植物<rt>しょくぶつ</rt></ruby>に<ruby>水<rt>みず</rt></ruby>をあげます。','Rego a planta.',11,51,"kotoba_v228_52"]];

const lessons=[{id:'cafe',title:'Café à noite',description:'Café azul com janela, gato, livro, café, maçã e planta',words:originalWords},...window.KotobaCafeScenes.scenes];
const modes={translation:'Tradução',japanese:'Reconhecer japonês',picture:'Encontrar objeto'};
let lessonIndex=0,data=lessons[0].words,i=0,quiz=false,turn=0,score=0,locked=false,mode='translation';
const el=id=>document.getElementById(id);
const daily=()=>words.length?words[Math.floor(Date.now()/86400000)%words.length]:null;
const progressKey='kotoba-cafe-best-v1';
let best={};try{const saved=JSON.parse(localStorage.getItem(progressKey)||'{}');if(saved&&!Array.isArray(saved)&&typeof saved==='object')best=saved}catch{}
const key=()=>lessons[lessonIndex].id+':'+mode;
function showBest(){const n=best[key()];$('best').textContent=Number.isInteger(n)?'Melhor: '+n+' / '+data.length:'Ainda não jogado'}
function saveBest(){const k=key();if(!Number.isInteger(best[k])||score>best[k]){const next={...best,[k]:score};try{localStorage.setItem(progressKey,JSON.stringify(next));best=next}catch{}}showBest()}
function mark(btn,w){
 btn.disabled=!w;btn.textContent=w?.fav?'♥':'♡';
 btn.setAttribute('aria-pressed',String(!!w?.fav));
 btn.setAttribute('aria-label',!w?'Ficha indisponível':(w.fav?'Remover dos favoritos: ':'Favoritar: ')+w.jp);
}
async function toggle(w){
 if(!w||!loaded)return;
 await Store.applyChanges({['f:'+w.id]:!Store.records()['f:'+w.id]?.v});
}
window.refreshCafe=()=>{
 const w=daily(),f=words.filter(x=>x.fav).length;
 el('total').textContent=words.length.toLocaleString('pt-BR')+' palavras';
 el('num').textContent=f+(f===1?' palavra salva':' palavras salvas');
 el('dailyCard').hidden=!w;
 if(w){
 const card=el('dailyCard'),sub=card.querySelectorAll('small');
 card.querySelector('b').textContent=Array.from(w.jp)[0];sub[0].textContent=w.level;
 card.querySelector('strong').textContent=w.jp;sub[1].textContent=[w.kana,w.romaji].filter(Boolean).join(' · ');
 card.querySelector('div').lastChild.textContent=w.pt;
 }
 mark(el('daily'),w);mark($('love'),wordById.get(data[i][7]));
};
el('dailyCard').hidden=true;
el('daily').onclick=()=>toggle(daily());
el('sound').onclick=()=>{if(daily())speak(daily().jp)};
$('love').onclick=()=>toggle(wordById.get(data[i][7]));
$('listen').onclick=()=>speak(data[i][0]);
$('quiz-listen').onclick=()=>speak(data[i][0]);
function drawLesson(){
 const lesson=lessons[lessonIndex];
 if(lessonIndex===0)drawOriginal();else window.KotobaCafeScenes.draw(ctx,lesson.id);
 $('cafeart').setAttribute('aria-label',lesson.description);
 $('pins').innerHTML=data.map((w,j)=>'<button type="button" data-pin="'+j+'" style="left:'+w[5]+'%;top:'+w[6]+'%"><span>+</span></button>').join('');
}
function shuffle(a){const b=[...a];for(let j=b.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[b[j],b[k]]=[b[k],b[j]]}return b}
function scene(){
 const w=data[i];locked=false;
 const picture=quiz&&mode==='picture',japanese=quiz&&mode==='japanese';
 $('pins').setAttribute('data-picture-quiz',String(picture));
 all('[data-pin]').forEach((b,j)=>{
  const selected=!picture&&i===j;b.classList.toggle('sel',selected);b.classList.toggle('correct',false);b.classList.toggle('wrong',false);
  b.disabled=quiz&&!picture;b.setAttribute('aria-label',quiz?'Objeto '+(j+1):data[j][2]);b.firstChild.textContent=selected?'•':'+';
 });
 $('jp').textContent=picture||japanese?w[2]:w[0];
 $('jp').setAttribute('lang',picture||japanese?'pt-BR':'ja');
 $('kana').textContent=picture?'Encontre o objeto na imagem':japanese?'Selecione a palavra em japonês':w[1];
 $('meaning').textContent=w[2];
 $('example').innerHTML='<span lang="ja">'+w[3]+'</span><small>'+w[4]+'</small>';
 $('position').textContent=(i+1)+' de '+data.length;
 for(const k of ['meaning','example','move','love'])$(k).hidden=quiz;
 $('quiz-listen').hidden=true;
 $('toggle').textContent=quiz?'Sair do quiz':'Iniciar quiz';
 $('lesson').disabled=quiz;$('mode').disabled=quiz;
 $('feedback').textContent=quiz?'Questão '+(turn+1)+' de '+data.length+' · '+(picture?'Toque no objeto correto.':japanese?'Qual é a palavra em japonês?':'Qual é a tradução?'):'';
 $('advance').hidden=true;
 const options=shuffle([i,...shuffle(data.map((_,j)=>j).filter(j=>j!==i)).slice(0,2)]);
 $('answers').innerHTML=quiz&&!picture?options.map(j=>'<button type="button" data-pick="'+j+'" lang="'+(japanese?'ja':'pt-BR')+'">'+data[j][japanese?0:2]+'</button>').join(''):'';
 mark($('love'),wordById.get(w[7]));showBest();
}
function answer(pick){
 if(locked||!quiz)return;
 locked=true;const ok=pick===i;if(ok)score++;
 const w=data[i],last=turn===data.length-1;
 $('jp').textContent=w[0];$('jp').setAttribute('lang','ja');$('kana').textContent=w[1];$('meaning').hidden=false;
 $('example').hidden=false;$('quiz-listen').hidden=false;
 $('feedback').textContent=(ok?'Acertou! ':w[0]+' significa '+w[2].toLowerCase()+'. ')+(last?'Resultado: '+score+' de '+data.length+'.':'');
 $('advance').hidden=false;$('advance').textContent=last?'Voltar ao cenário':'Próxima palavra →';
 all('[data-pick]').forEach(x=>{const n=Number(x.dataset.pick);x.disabled=true;x.classList.toggle('correct',n===i);x.classList.toggle('wrong',n===pick&&!ok)});
 if(mode==='picture')all('[data-pin]').forEach((b,j)=>{b.disabled=true;b.classList.toggle('correct',j===i);b.classList.toggle('wrong',j===pick&&!ok);b.firstChild.textContent=j===i?'✓':j===pick?'×':'+'});
 if(last){saveBest();window.Kotoba260?.activity('cafe',lessonIndex===0&&mode==='translation'?'quiz':key())}
}
$('pins').onclick=e=>{const b=e.target.closest('[data-pin]');if(!b)return;const n=Number(b.dataset.pin);if(quiz){if(mode==='picture')answer(n)}else{i=n;scene()}};
$('answers').onclick=e=>{const b=e.target.closest('[data-pick]');if(b)answer(Number(b.dataset.pick))};
$('toggle').onclick=()=>{quiz=!quiz;turn=score=0;scene()};
$('prev').onclick=()=>{i=(i+data.length-1)%data.length;scene()};
$('next').onclick=()=>{i=(i+1)%data.length;scene()};
$('advance').onclick=()=>{if(!quiz||!locked)return;if(turn===data.length-1){quiz=false}else{turn++;i=(i+1)%data.length}scene()};
$('lesson').innerHTML=lessons.map((l,j)=>'<option value="'+j+'">'+l.title+'</option>').join('');
$('lesson').value='0';
$('lesson').onchange=e=>{if(quiz)return;const n=Number(e.target.value);if(!Number.isInteger(n)||!lessons[n])return;lessonIndex=n;data=lessons[n].words;i=0;drawLesson();scene()};
$('mode').onchange=e=>{if(quiz)return;if(Object.hasOwn(modes,e.target.value)){mode=e.target.value;showBest()}};
$('mode').value='translation';
$('catalog-count').textContent=lessons.length+' cenários · '+lessons.reduce((n,l)=>n+l.words.length,0)+' palavras';
drawLesson();scene();
})();
