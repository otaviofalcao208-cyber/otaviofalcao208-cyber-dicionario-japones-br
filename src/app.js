/* Kotoba v258. UI and handwriting routines adapted from the user's v257. */
const M=window.KotobaModel,Store=window.KotobaStore,$=id=>document.getElementById(id);
let words=[],catalog=[],jlpt=new Map(),wordById=new Map(),searchIndex=new Map(),sortedPt=[],sortedJp=[],readingLexicon=null,loaded=false;
const notify=(message)=>{$('appNotice').textContent=message;};
function makeReadingLexicon(){
 const result=new Map(Object.entries(kotobaCommonReadings||{}));for(const w of words){if(w.jp&&w.kana&&/^[ぁ-ヿー]+$/u.test(w.kana)&&!result.has(w.jp))result.set(w.jp,M.hira(w.kana))}return result;
}
function refresh(){
 if(!loaded)return;
 words=M.materialize(catalog,Store.records());wordById=new Map(words.map(w=>[w.id,w]));
 searchIndex=new Map(words.map(w=>[w.id,M.searchText([w.jp,w.kana,w.romaji,w.pt].join(' '))]));
 sortedJp=[...words].sort(sortJapanese);sortedPt=[...words].sort(sortPortuguese);readingLexicon=null;
 const categories=[...new Set(words.map(w=>w.category))].sort(ptCollator.compare);
 for(const id of ['category','catEdit']){const e=$(id),prev=e.value,opts=id==='category'?['',...categories]:categories;e.replaceChildren(...opts.map(v=>new Option(v||'Todas as categorias',v)));if(opts.includes(prev))e.value=prev}
 $('count').textContent=words.length.toLocaleString('pt-BR');window.refreshCafe?.();window.Kotoba260?.dashboard();if(!$('dictionary').classList.contains('hidden'))render();
}
let refreshTimer;window.addEventListener('kotoba-state',()=>{clearTimeout(refreshTimer);refreshTimer=setTimeout(refresh,20)});
window.addEventListener('kotoba-storage',e=>notify(e.detail.msg));
async function init(){
 try{
  await Store.ready;window.aberturaKotoba?.(.22);
  const [r,l]=await Promise.all([fetch('./data/catalog-v258.json'),fetch('./jlpt-niveis-v111.json')]);if(!r.ok)throw Error('Catálogo indisponível');window.aberturaKotoba?.(.52);catalog=await r.json();if(!Array.isArray(catalog)||catalog.length<8000)throw Error('Catálogo inválido');
  if(l.ok)jlpt=M.jlptIndex(await l.json());window.aberturaKotoba?.(.76);const migrated=await Store.migrate(catalog,jlpt);
  loaded=true;window.kotobaWordsLoadedV200=true;refresh();window.Kotoba260?.loaded();window.aberturaKotoba?.(1);notify(migrated?'':'Catálogo pronto, mas os dados pessoais não foram persistidos. Exporte um backup antes de fechar.');
 }catch(error){window.aberturaKotoba?.('erro');$('entries').textContent='Não foi possível carregar o catálogo. Conecte-se e atualize a página. Seus dados locais foram preservados.';notify(error.message);console.error(error)}
}
function kotobaKanaRomaji(input){
 const dig={きゃ:"kya",きゅ:"kyu",きょ:"kyo",しゃ:"sha",しゅ:"shu",しょ:"sho",ちゃ:"cha",ちゅ:"chu",ちょ:"cho",にゃ:"nya",にゅ:"nyu",にょ:"nyo",ひゃ:"hya",ひゅ:"hyu",ひょ:"hyo",みゃ:"mya",みゅ:"myu",みょ:"myo",りゃ:"rya",りゅ:"ryu",りょ:"ryo",ぎゃ:"gya",ぎゅ:"gyu",ぎょ:"gyo",じゃ:"ja",じゅ:"ju",じょ:"jo",びゃ:"bya",びゅ:"byu",びょ:"byo",ぴゃ:"pya",ぴゅ:"pyu",ぴょ:"pyo",ふぁ:"fa",ふぃ:"fi",ふぇ:"fe",ふぉ:"fo",てぃ:"ti",でぃ:"di",うぃ:"wi",うぇ:"we",うぉ:"wo"};
 const map="あ:a い:i う:u え:e お:o か:ka き:ki く:ku け:ke こ:ko さ:sa し:shi す:su せ:se そ:so た:ta ち:chi つ:tsu て:te と:to な:na に:ni ぬ:nu ね:ne の:no は:ha ひ:hi ふ:fu へ:he ほ:ho ま:ma み:mi む:mu め:me も:mo や:ya ゆ:yu よ:yo ら:ra り:ri る:ru れ:re ろ:ro わ:wa を:wo ん:n が:ga ぎ:gi ぐ:gu げ:ge ご:go ざ:za じ:ji ず:zu ぜ:ze ぞ:zo だ:da ぢ:ji づ:zu で:de ど:do ば:ba び:bi ぶ:bu べ:be ぼ:bo ぱ:pa ぴ:pi ぷ:pu ぺ:pe ぽ:po ゔ:vu".split(" ").reduce((a,x)=>{const [k,v]=x.split(":");a[k]=v;return a},{});
 const kana=Array.from(String(input||"")).map(c=>{const n=c.charCodeAt(0);return n>=0x30a1&&n<=0x30f6?String.fromCharCode(n-0x60):c}).join("");
 let out="";for(let i=0;i<kana.length;i++){const c=kana[i];if(c==="っ"){const next=dig[kana.slice(i+1,i+3)]||map[kana[i+1]]||"";out+=next.startsWith("ch")?"t":next[0]||"";continue}if(c==="ー"){const v=out.match(/[aeiou]$/);if(v)out+=v[0];continue}const pair=dig[kana.slice(i,i+2)];if(pair){out+=pair;i++;continue}out+=map[c]||c}return out;
}

let singleReadingEntries=null;
async function loadSingleReadingDictionary(){
  try{
    const response=await fetch("./jmdict-leitura-unica.json",{cache:"no-store"});
    if(!response.ok)throw Error("Arquivo ainda não publicado");
    const data=await response.json();
    if(!Array.isArray(data)||data.length<10000)throw Error("Base incompleta");
    singleReadingEntries=data;
    renderSingleReadingResults();
  }catch(e){$("singleReadingStatus").textContent="A base de leitura única está sendo publicada. Tente atualizar a página mais tarde."}
}
function renderSingleReadingResults(){
  if(!singleReadingEntries)return;
  const q=$("search").value.trim().toLocaleLowerCase("pt-BR");
  const favoritesOnly=dictionaryTab==="favorites"||$("onlyFav").value==="yes";
  const host=$("singleReadingResults");
  if(!q){$("singleReadingStatus").textContent=singleReadingEntries.length.toLocaleString("pt-BR")+" entradas com uma única leitura disponíveis. Digite uma palavra na busca para consultar a base.";host.innerHTML="";return}
  const matches=[];
  for(const w of singleReadingEntries){
    if((w.jp+" "+w.kana+" "+w.pt).toLocaleLowerCase("pt-BR").includes(q)){
      const existing=words.find(x=>x.jp===w.jp&&x.kana===w.kana);
      if(favoritesOnly&&!existing?.fav)continue;
      matches.push({w,existing});
      if(matches.length>=60)break;
    }
  }
  $("singleReadingStatus").textContent=matches.length+" resultado(s) da base ampliada (até 60 por pesquisa).";
  host.innerHTML=matches.map(({w,existing})=>'<article class="entry"><button type="button" class="star-favorite" data-single-fav="1" data-jp="'+escapeHtml(w.jp)+'" data-kana="'+escapeHtml(w.kana)+'" aria-label="'+(existing?.fav?'Remover dos favoritos':'Adicionar aos favoritos')+'" aria-pressed="'+!!existing?.fav+'">'+(existing?.fav?'★':'☆')+'</button><h3 class="kotoba-word-furigana">'+kotobaFurigana(w.jp,w.kana)+'</h3><div class="meaning">'+escapeHtml(kotobaCapitalizeTranslations(w.pt))+'</div><span class="tag">JMdict-PT · leitura única</span></article>').join("");
}
$("singleReadingResults").addEventListener("click",e=>{
  const b=e.target.closest("button[data-single-fav]");if(!b)return;
  const w=singleReadingEntries?.find(x=>x.jp===b.dataset.jp&&x.kana===b.dataset.kana);if(!w)return;
  let existing=words.find(x=>x.jp===w.jp&&x.kana===w.kana);
  if(existing)existing.fav=!existing.fav;
  else words.push({jp:w.jp,kana:w.kana,romaji:"",pt:w.pt,category:"Dicionário ampliado",level:"Sem nível",id:"jmdict_single_"+Date.now()+"_"+Math.random().toString(36).slice(2),fav:true});
  persist();
});

const escapeHtml=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const FULL_DICT_URL=new URL("./jmdict-pt.jsonx",location.href).href;
const FULL_DICT_CACHE="kotoba-jmdict-pt-v1";let fullEntries=null,fullTimer=null,fullBusy=false;
function fullStatus(msg){$("fullDictStatus").textContent=msg}
async function decodeFullDictionary(response){if(!("DecompressionStream"in window))throw Error("Seu navegador não suporta descompactação gzip. Atualize o Chrome ou Edge.");const stream=response.body.pipeThrough(new DecompressionStream("gzip"));const text=await new Response(stream).text();const data=JSON.parse(text);if(!Array.isArray(data.entries))throw Error("Arquivo de dicionário inválido");return data.entries}
async function loadFullDictionary(download=false){if(fullBusy)return;fullBusy=true;$("installFullDict").disabled=true;try{if(fullEntries){fullStatus("✓ "+fullEntries.length.toLocaleString("pt-BR")+" entradas disponíveis para pesquisa.");return}if(!("caches"in window))throw Error("Armazenamento offline indisponível neste navegador");const cache=await caches.open(FULL_DICT_CACHE);let response=await cache.match(FULL_DICT_URL);if(!response&&download){if(!navigator.onLine)throw Error("Conecte-se à internet para baixar a base pela primeira vez.");fullStatus("Baixando a base completa. Aguarde…");response=await fetch(FULL_DICT_URL);if(!response.ok)throw Error("Download falhou (HTTP "+response.status+")");await cache.put(FULL_DICT_URL,response.clone())}if(!response){fullStatus("Clique em Instalar dicionário offline para baixar a base diretamente deste aplicativo.");return}fullStatus("Carregando e preparando "+(download?"o dicionário":"a base offline")+"…");fullEntries=await decodeFullDictionary(response);fullStatus("✓ "+fullEntries.length.toLocaleString("pt-BR")+" entradas carregadas. Pesquise em japonês, kana ou português.");$("installFullDict").textContent="✓ Dicionário baixado";searchFullDictionary()}catch(e){fullStatus("⚠️ "+e.message+" Se o arquivo ainda não estiver disponível no site, aguarde a publicação da base ou importe o arquivo manualmente.");}finally{fullBusy=false;$("installFullDict").disabled=false}}
function searchFullDictionary(){if(!fullEntries)return;const q=$("search").value.trim().toLocaleLowerCase("pt-BR");const host=$("fullDictResults");if(!q){host.innerHTML="<p>Digite uma palavra na busca acima para consultar a base completa.</p>";return}const matches=[];for(const e of fullEntries){const k=(e.k||[]),r=(e.r||[]),s=(e.s||[]);const jp=k.some(x=>String(x).toLocaleLowerCase().includes(q))||r.some(x=>String(x).toLocaleLowerCase().includes(q));const pt=!jp&&s.some(x=>(x.g||[]).some(g=>String(g).toLocaleLowerCase("pt-BR").includes(q)));if(jp||pt){matches.push(e);if(matches.length>=300)break}}const order=$("sortDirection").value;const fullJp=e=>(e.r||[])[0]||(e.k||[])[0]||"";const fullPt=e=>(e.s||[]).flatMap(s=>s.g||[])[0]||"";matches.sort((a,b)=>order==="pt"?ptCollator.compare(fullPt(a),fullPt(b))||jpCollator.compare(fullJp(a),fullJp(b)):jpCollator.compare(fullJp(a),fullJp(b))||ptCollator.compare(fullPt(a),fullPt(b)));const visible=matches.slice(0,40);host.innerHTML=visible.length?'<p>Resultados da base completa (até 40 por pesquisa, em ordem alfabética):</p>'+visible.map(e=>'<article class="entry">'+(order==='pt'?'<h3>'+escapeHtml(fullPt(e))+'</h3><div class="reading">'+escapeHtml((e.k||[])[0]||(e.r||[])[0]||'')+' • '+escapeHtml((e.r||[]).slice(0,3).join(' · '))+'</div>':'<h3>'+escapeHtml((e.k||[])[0]||(e.r||[])[0]||'')+'</h3><div class="reading">'+escapeHtml((e.r||[]).slice(0,3).join(' · '))+'</div><div class="meaning">'+escapeHtml((e.s||[]).flatMap(s=>s.g||[]).slice(0,5).join('; '))+'</div>')+'</article>').join(""):"<p>Nenhuma entrada encontrada na base completa.</p>"}
$("importFullDict").onclick=()=>$("fullDictFile").click();
$("fullDictFile").onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{fullStatus("Analisando "+file.name+" ("+(file.size/1048576).toFixed(1)+" MB)…");const header=new Uint8Array(await file.slice(0,4).arrayBuffer());const gzip=header[0]===31&&header[1]===139;const zip=header[0]===80&&header[1]===75;if(zip)throw Error("Você selecionou um ZIP (Yomitan). Escolha o arquivo jmdict-pt.jsonx da seção Assets do release.");let data;if(gzip){if(!("DecompressionStream"in window))throw Error("Seu navegador não suporta gzip; use Chrome ou Edge atualizado.");const stream=file.stream().pipeThrough(new DecompressionStream("gzip"));data=JSON.parse(await new Response(stream).text())}else{const preview=await file.slice(0,150).text();if(!/^[\\s]*[\\{\\[]/.test(preview))throw Error("Este arquivo não é JSON nem gzip. Arquivo selecionado: "+file.name);data=JSON.parse(await file.text())}const entries=Array.isArray(data)?data:data?.entries;if(!Array.isArray(entries)){const fields=data&&typeof data==="object"?Object.keys(data).slice(0,8).join(", "):typeof data;throw Error("Arquivo incorreto: "+file.name+"; campos encontrados: "+fields+". Escolha jmdict-pt.jsonx (não dict-meta.json, source.json nem ZIP).")}if(!entries.length||!entries[0]||!Array.isArray(entries[0].s))throw Error("O arquivo contém entradas em formato diferente do JMdict-PT. Arquivo: "+file.name);fullEntries=entries;const cache=await caches.open(FULL_DICT_CACHE);await cache.put(FULL_DICT_URL,new Response(file,{headers:{"Content-Type":"application/octet-stream"}}));fullStatus("✓ "+fullEntries.length.toLocaleString("pt-BR")+" entradas importadas e salvas para uso offline.");$("installFullDict").textContent="✓ Dicionário importado";searchFullDictionary()}catch(err){fullStatus("⚠️ Falha ao importar "+file.name+": "+err.message)}finally{e.target.value=""}};
$("installFullDict").onclick=()=>fullStatus("O catálogo externo foi desativado. Adicione suas próprias palavras.");
$("search").addEventListener("input",()=>{clearTimeout(fullTimer);fullTimer=setTimeout(searchFullDictionary,350)});
// Teclado japonês integrado à pesquisa; preserva o campo e aciona todos os filtros existentes.
const jpKeyboard=$("japaneseKeyboard"), jpSearch=$("search");
const hwPanel=$("handwritingPanel"),hwCanvas=$("handwritingCanvas"),hwCtx=hwCanvas.getContext("2d");
const hwStrokes=[];let hwCurrent=null;

let hwPointer=null,hwLast=null;
let hwRecognitionTimer=null,hwRecognitionRevision=0,hwRecognitionController=null;
function hwCancelRecognition(){clearTimeout(hwRecognitionTimer);hwRecognitionRevision++;if(hwRecognitionController){hwRecognitionController.abort();hwRecognitionController=null}}
function hwScheduleRecognition(){hwCancelRecognition();if(!hwStrokes.length)return;const revision=hwRecognitionRevision;hwRecognitionTimer=setTimeout(()=>hwRecognize(revision),700)}
function hwPoint(e){const rect=hwCanvas.getBoundingClientRect();return {x:(e.clientX-rect.left)*hwCanvas.width/rect.width,y:(e.clientY-rect.top)*hwCanvas.height/rect.height}}
function hwStyle(){hwCtx.strokeStyle="#172740";hwCtx.fillStyle="#172740";hwCtx.lineWidth=4;hwCtx.lineCap="round";hwCtx.lineJoin="round"}
function hwLine(a,b){hwStyle();hwCtx.beginPath();hwCtx.moveTo(a.x,a.y);hwCtx.lineTo(b.x,b.y);hwCtx.stroke()}
function redrawHandwriting(){hwCtx.clearRect(0,0,hwCanvas.width,hwCanvas.height);for(const stroke of hwStrokes){if(!stroke.length)continue;hwStyle();hwCtx.beginPath();hwCtx.moveTo(stroke[0].x,stroke[0].y);if(stroke.length===1)hwCtx.lineTo(stroke[0].x+.01,stroke[0].y+.01);else for(let i=1;i<stroke.length;i++)hwCtx.lineTo(stroke[i].x,stroke[i].y);hwCtx.stroke()}}
hwCanvas.addEventListener("pointerdown",e=>{if(hwPointer!==null)return;e.preventDefault();hwCancelRecognition();hwPointer=e.pointerId;hwCanvas.setPointerCapture(e.pointerId);const p=hwPoint(e);hwCurrent=[p];hwLast=p;hwLine(p,{x:p.x+.01,y:p.y+.01})});
hwCanvas.addEventListener("pointermove",e=>{if(e.pointerId!==hwPointer||!hwCurrent)return;e.preventDefault();const events=typeof e.getCoalescedEvents==="function"?e.getCoalescedEvents():[e];for(const item of events){const p=hwPoint(item);if(p.x===hwLast.x&&p.y===hwLast.y)continue;hwLine(hwLast,p);hwCurrent.push(p);hwLast=p}});
function finishHw(e){if(e.pointerId!==hwPointer)return;if(hwCurrent)hwStrokes.push(hwCurrent);hwCurrent=null;hwLast=null;hwPointer=null;hwScheduleRecognition()}
hwCanvas.addEventListener("pointerup",finishHw);hwCanvas.addEventListener("pointercancel",finishHw);
$("handwritingToggle").addEventListener("click",()=>{const open=!hwPanel.classList.toggle("hidden");$("handwritingToggle").setAttribute("aria-expanded",String(open))});
$("handwritingUndo").addEventListener("click",()=>{hwStrokes.pop();redrawHandwriting();$("handwritingCandidates").replaceChildren();hwScheduleRecognition()});
$("handwritingClear").addEventListener("click",()=>{hwCancelRecognition();hwStrokes.length=0;hwCurrent=null;redrawHandwriting();$("handwritingCandidates").replaceChildren();$("handwritingStatus").textContent="Desenhe um caractere para receber sugestões automáticas."});
$("handwritingSave").addEventListener("click",()=>{const out=document.createElement("canvas");out.width=hwCanvas.width;out.height=hwCanvas.height;const ctx=out.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,out.width,out.height);ctx.drawImage(hwCanvas,0,0);const a=document.createElement("a");a.download="kanji-desenhado.png";a.href=out.toDataURL("image/png");if(window.KotobaAndroid?.saveImage){window.KotobaAndroid.saveImage(a.download,a.href);return;}a.click()});

// Reconhecimento local por comparação geométrica com traços KanjiVG instalados.
let hwTemplatesPromise=null;
function hwLoadTemplates(){
 if(window.KOTOBA_STROKES)return Promise.resolve(window.KOTOBA_STROKES);
 if(!hwTemplatesPromise)hwTemplatesPromise=new Promise((resolve,reject)=>{
  const script=document.createElement("script");script.src="./tracos.js";
  script.onload=()=>window.KOTOBA_STROKES?resolve(window.KOTOBA_STROKES):reject(Error("Dados indisponíveis"));
  script.onerror=()=>reject(Error("Dados de escrita não estão em cache"));
  document.head.appendChild(script);
 }).catch(e=>{hwTemplatesPromise=null;throw e});
 return hwTemplatesPromise;
}
function hwNormalize(strokes){
 const points=strokes.flat();if(!points.length)return strokes;
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y),minX=Math.min(...xs),minY=Math.min(...ys);
 const size=Math.max(Math.max(...xs)-minX,Math.max(...ys)-minY,1);
 return strokes.map(st=>st.map(p=>({x:(p.x-minX)/size,y:(p.y-minY)/size})));
}
function hwResample(points,count=16){
 if(!points.length)return [];
 const cumulative=[0];for(let i=1;i<points.length;i++)cumulative.push(cumulative[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y));
 const total=cumulative.at(-1);if(!total)return Array.from({length:count},()=>points[0]);
 const output=[];let j=1;
 for(let i=0;i<count;i++){const target=total*i/(count-1);while(j<cumulative.length-1&&cumulative[j]<target)j++;const prev=cumulative[j-1],next=cumulative[j],t=next===prev?0:(target-prev)/(next-prev);output.push({x:points[j-1].x+(points[j].x-points[j-1].x)*t,y:points[j-1].y+(points[j].y-points[j-1].y)*t})}
 return output;
}
function hwTemplatePaths(paths){
 const svg="http://www.w3.org/2000/svg";
 return paths.map(d=>{const path=document.createElementNS(svg,"path");path.setAttribute("d",d);const len=path.getTotalLength();return Array.from({length:40},(_,i)=>{const p=path.getPointAtLength(len*i/39);return {x:p.x,y:p.y}})});
}
function hwDistance(a,b){
 if(a.length!==b.length)return 100+Math.abs(a.length-b.length)*20;
 const aa=hwNormalize(a).map(st=>hwResample(st)),bb=hwNormalize(b).map(st=>hwResample(st));
 let total=0;
 for(let i=0;i<aa.length;i++)for(let j=0;j<aa[i].length;j++)total+=Math.hypot(aa[i][j].x-bb[i][j].x,aa[i][j].y-bb[i][j].y);
 return total/(aa.length*16);
}
let hwCachedTemplateData=null;
async function hwRecognize(revision){
 const status=$("handwritingStatus"),host=$("handwritingCandidates");host.replaceChildren();
 if(!hwStrokes.length)return;
 status.textContent="Comparando traços no dispositivo (offline)…";
 try{
  const data=await hwLoadTemplates();if(revision!==hwRecognitionRevision)return;
  if(!hwCachedTemplateData)hwCachedTemplateData=Object.entries(data).map(([char,paths])=>({char,paths,sampled:null}));
  const count=hwStrokes.length;
  const matching=hwCachedTemplateData.filter(item=>item.paths.length===count);
  const nearby=matching.length>=6?matching:hwCachedTemplateData.filter(item=>Math.abs(item.paths.length-count)<=1);
  const candidates=nearby.map(item=>({char:item.char,score:hwDistance(hwStrokes,item.sampled||(item.sampled=hwTemplatePaths(item.paths)))})).sort((a,b)=>a.score-b.score).slice(0,6);
  if(revision!==hwRecognitionRevision)return;
  status.textContent="Sugestões offline (base inicial limitada). Escolha o caractere correto:";
  for(const {char} of candidates){const key=document.createElement("button");key.type="button";key.className="alt";key.textContent=char;key.style.cssText="font-size:24px;min-width:48px;min-height:48px";key.addEventListener("click",()=>{const a=jpSearch.selectionStart??jpSearch.value.length,b=jpSearch.selectionEnd??a;jpSearch.setRangeText(char,a,b,"end");jpSearch.dispatchEvent(new Event("input",{bubbles:true}));jpSearch.focus();hwCancelRecognition();hwStrokes.length=0;hwCurrent=null;hwPointer=null;hwLast=null;redrawHandwriting();host.replaceChildren();status.textContent=char+" inserido na pesquisa. Desenhe outro caractere."});host.appendChild(key)}
 }catch(e){if(revision===hwRecognitionRevision)status.textContent="Os modelos locais ainda não foram baixados. Conecte-se uma vez e atualize a página."}
}
$("handwritingStatus").textContent="Desenhe hiragana, katakana ou kanji. As sugestões aparecem automaticamente após uma pausa de 0,7 segundo.";

const jpGroups=[
  "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん",
  "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン",
  "日月火水木金土人本語学校先生学生大小上下左右中山川田口目耳手足心力時間年今明昨食飲見行来帰読書話聞買売車電駅国男女子父母友愛猫犬花雨空海天気新古高安長短白黒赤青一二三四五六七八九十百千万円"
];
const jpKeys=$("japaneseKeyboardKeys");
for(const [groupIndex,group] of jpGroups.entries()){
  if(groupIndex){const sep=document.createElement("div");sep.style.cssText="flex-basis:100%;height:1px;background:var(--line);margin:4px 0";jpKeys.appendChild(sep)}
  for(const char of Array.from(group)){const key=document.createElement("button");key.type="button";key.className="alt";key.textContent=char;key.setAttribute("aria-label","Inserir "+char);key.style.cssText="min-width:38px;min-height:38px;padding:6px;font-size:18px";key.addEventListener("click",()=>{const a=jpSearch.selectionStart??jpSearch.value.length,b=jpSearch.selectionEnd??a;jpSearch.setRangeText(char,a,b,"end");jpSearch.dispatchEvent(new Event("input",{bubbles:true}));jpSearch.focus()});jpKeys.appendChild(key)}
}
$("japaneseKeyboardToggle").addEventListener("click",()=>{const open=jpKeyboard.classList.toggle("hidden")===false;$("japaneseKeyboardToggle").setAttribute("aria-expanded",String(open));jpSearch.focus()});
$("japaneseKeyboardBackspace").addEventListener("click",()=>{const a=jpSearch.selectionStart??jpSearch.value.length,b=jpSearch.selectionEnd??a;const start=a===b?Math.max(0,a-1):a;jpSearch.setRangeText("",start,b,"end");jpSearch.dispatchEvent(new Event("input",{bubbles:true}));jpSearch.focus()});

$("sortDirection").addEventListener("change",()=>{render();searchFullDictionary()});
// Base externa desativada: dicionário começa vazio.
$("searchExtended").onclick=()=>{const q=$("search").value.trim();window.open("https://jisho.org/search/"+encodeURIComponent(q||"日本語"),"_blank","noopener,noreferrer")};
function persist(){
 const before=new Map(M.materialize(catalog,Store.records()).map(w=>[w.id,w])),changes={};
 for(const w of words){const old=before.get(w.id);if(!old||JSON.stringify({...old,fav:false})!==JSON.stringify({...w,fav:false}))changes['w:'+w.id]={...w,fav:false};if(!old||old.fav!==w.fav)changes['f:'+w.id]=!!w.fav;before.delete(w.id)}
 for(const id of before.keys())changes['w:'+id]=null;
 return Store.applyChanges(changes)
}
function speak(s){if(window.KotobaAndroid?.speak){window.KotobaAndroid.speak(s);return}if(!("speechSynthesis"in window))return alert("Áudio não disponível neste navegador.");speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang="ja-JP";speechSynthesis.speak(u)}
const jpCollator=new Intl.Collator("ja",{sensitivity:"base",numeric:true});const ptCollator=new Intl.Collator("pt-BR",{sensitivity:"base",numeric:true});const sortJapanese=(a,b)=>jpCollator.compare(a.kana||a.jp||"",b.kana||b.jp||"")||jpCollator.compare(a.jp||"",b.jp||"");const sortPortuguese=(a,b)=>ptCollator.compare(a.pt||"",b.pt||"")||sortJapanese(a,b);
let dictionaryTab="all";
document.querySelectorAll("[data-dict-tab]").forEach(btn=>btn.addEventListener("click",()=>{dictionaryTab=btn.dataset.dictTab==="favorites"&&dictionaryTab==="favorites"?"all":btn.dataset.dictTab;document.querySelectorAll("[data-dict-tab]").forEach(tab=>{const selected=tab.dataset.dictTab===dictionaryTab;tab.classList.toggle("active",selected);tab.setAttribute("aria-selected",String(selected))});$("onlyFav").value=dictionaryTab==="favorites"?"yes":"";render()}));
/* v163: preencher leituras verificáveis, sem inventar leitura de kanji desconhecido. */
const kotobaExampleReadingOverrides={
"このお茶は後味がさっぱりしています。":"このおちゃはあとあじがさっぱりしています。",
"混んでいたので相席しました。":"こんでいたのであいせきしました。",
"早起きして朝焼けを見ました。":"はやおきしてあさやけをみました。"
};
const kotobaCommonReadings={
"混":"こ","混んで":"こんで","相席":"あいせき","今日":"きょう","毎朝":"まいあさ","毎月":"まいつき","毎日":"まいにち","朝":"あさ","夜":"よる","日曜日":"にちようび","水曜日":"すいようび","金曜日":"きんようび","週末":"しゅうまつ","仕事":"しごと","学校":"がっこう","家族":"かぞく","友達":"ともだち","母":"はは","父":"ちち","新しい":"あたらしい","古い":"ふるい","寒い":"さむい","高い":"たかい","安い":"やすい","強い":"つよい","買いました":"かいました","買います":"かいます","使います":"つかいます","使いました":"つかいました","確認しました":"かくにんしました","確認します":"かくにんします","入れます":"いれます","入れました":"いれました","出します":"だします","出しました":"だしました","見ました":"みました","見ます":"みます","読みました":"よみました","書きました":"かきました","飲みました":"のみました","食べました":"たべました","帰ります":"かえります","帰宅":"きたく","出発":"しゅっぱつ","旅行":"りょこう","駅":"えき","電車":"でんしゃ","銀行":"ぎんこう","店員":"てんいん","商品":"しょうひん","書類":"しょるい","番号":"ばんごう","住所":"じゅうしょ","名前":"なまえ","荷物":"にもつ","携帯":"けいたい","電話":"でんわ","時間":"じかん","三十分":"さんじゅっぷん","四十分":"よんじゅっぷん","十":"じゅう","一":"いち","二":"に","三":"さん","四":"よん","六":"ろく","円":"えん","後":"あと","前":"まえ","中":"ちゅう","部屋":"へや","机":"つくえ","紙":"かみ","靴":"くつ","服":"ふく","冬":"ふゆ","春":"はる","雨":"あめ","雪":"ゆき","風":"かぜ","顔":"かお","爪":"つめ","茶":"ちゃ","お茶":"おちゃ","新":"しん","交換":"こうかん","掃除":"そうじ","洗濯":"せんたく","買":"か","使":"つか","見":"み","書":"か","読":"よ","飲":"の","入":"い","出":"だ","切":"き","持":"も","帰":"かえ","行":"い","来":"き","歩":"ある","取":"と","払":"はら","待":"ま","置":"お","渡":"わた","届":"とど","直":"なお","洗":"あら","拭":"ふ","履":"は","着":"き","寝":"ね","起":"お","止":"と","選":"えら","探":"さが","開":"あ","閉":"し","残":"のこ","送":"おく","受":"う","終":"お","始":"はじ","変":"か","高":"たか","安":"やす","弱":"よわ","強":"つよ","長":"なが","短":"みじか","多":"おお","少":"すく"
};
/* v166: ampliar leituras seguras para exemplos de estudo. */
Object.assign(kotobaCommonReadings,{
"先生":"せんせい","友達":"ともだち","日本語":"にほんご","授業":"じゅぎょう","練習":"れんしゅう","正しい":"ただしい","教えます":"おしえます","毎晩":"まいばん","勉強":"べんきょう","新しい":"あたらしい","短い":"みじかい","一度":"いちど","読んで":"よんで","書きます":"かきます","書きました":"かきました","作文":"さくぶん","付けました":"つけました","必要":"ひつよう","探しました":"さがしました","本":"ほん","青い":"あおい","雑誌":"ざっし","地図":"ちず","付いて":"ついて","使って":"つかって","言葉":"ことば","難しい":"むずかしい","説明":"せつめい","論文":"ろんぶん","資料":"しりょう","引用":"いんよう","写真":"しゃしん","確認":"かくにん","記事":"きじ","三行":"さんぎょう","大学":"だいがく","環境問題":"かんきょうもんだい","今日":"きょう","九時":"くじ","始まります":"はじまります","研究":"けんきゅう","相談":"そうだん","兄":"あに","文学部":"ぶんがくぶ","経済学":"けいざいがく","来月":"らいげつ","妹":"いもうと","卒業式":"そつぎょうしき","出ます":"でます","朝":"あさ","夕方":"ゆうがた","昼":"ひる","毎週":"まいしゅう","毎年":"まいとし","昨日":"きのう","明日":"あした","先週":"せんしゅう","先月":"せんげつ","来週":"らいしゅう","来年":"らいねん","時間":"じかん","午後":"ごご","午前":"ごぜん","会社":"かいしゃ","駅":"えき","電車":"でんしゃ","車":"くるま","家":"いえ","店":"みせ","道":"みち","病院":"びょういん","図書館":"としょかん","公園":"こうえん","旅行":"りょこう","料理":"りょうり","食事":"しょくじ","朝食":"ちょうしょく","昼食":"ちゅうしょく","夕食":"ゆうしょく","新聞":"しんぶん","音楽":"おんがく","映画":"えいが","電話":"でんわ","手紙":"てがみ","問題":"もんだい","答え":"こたえ","質問":"しつもん","意味":"いみ","理由":"りゆう","結果":"けっか","方法":"ほうほう","予定":"よてい","約束":"やくそく","会議":"かいぎ","仕事":"しごと","生活":"せいかつ","経験":"けいけん","気持ち":"きもち","場合":"ばあい","最近":"さいきん","自分":"じぶん","相手":"あいて","全部":"ぜんぶ","一緒":"いっしょ","少し":"すこし","多く":"おおく","本当に":"ほんとうに","大切":"たいせつ","重要":"じゅうよう","簡単":"かんたん","便利":"べんり","安全":"あんぜん","注意":"ちゅうい","準備":"じゅんび","必要":"ひつよう","利用":"りよう","参加":"さんか","紹介":"しょうかい","連絡":"れんらく","相談":"そうだん","変更":"へんこう","確認":"かくにん","説明":"せつめい","場合":"ばあい","方法":"ほうほう","状態":"じょうたい","場所":"ばしょ","内容":"ないよう","情報":"じょうほう","資料":"しりょう","受付":"うけつけ","番号":"ばんごう","予約":"よやく","注文":"ちゅうもん","料金":"りょうきん","支払い":"しはらい","商品":"しょうひん","荷物":"にもつ","郵便":"ゆうびん","住所":"じゅうしょ","名前":"なまえ","教室":"きょうしつ","試験":"しけん","宿題":"しゅくだい","勉強":"べんきょう","研究":"けんきゅう","発表":"はっぴょう","報告":"ほうこく","調査":"ちょうさ","計画":"けいかく","目的":"もくてき","目標":"もくひょう","理由":"りゆう","原因":"げんいん","影響":"えいきょう","改善":"かいぜん","解決":"かいけつ","実施":"じっし","実際":"じっさい","実験":"じっけん","分析":"ぶんせき","評価":"ひょうか","比較":"ひかく","選択":"せんたく","決定":"けってい","必要":"ひつよう","可能":"かのう","不可能":"ふかのう","問題":"もんだい","成功":"せいこう","失敗":"しっぱい","努力":"どりょく","協力":"きょうりょく","理解":"りかい","記録":"きろく","保存":"ほぞん","印刷":"いんさつ","入力":"にゅうりょく","検索":"けんさく","画面":"がめん","設定":"せってい","更新":"こうしん","追加":"ついか","削除":"さくじょ","登録":"とうろく","確認":"かくにん","通知":"つうち","受信":"じゅしん","送信":"そうしん","配達":"はいたつ","交換":"こうかん","返却":"へんきゃく","返事":"へんじ","挨拶":"あいさつ","会話":"かいわ","発音":"はつおん","文法":"ぶんぽう","単語":"たんご","文章":"ぶんしょう","段落":"だんらく","題名":"だいめい","目次":"もくじ","表紙":"ひょうし","裏表紙":"うらびょうし","付録":"ふろく","索引":"さくいん","脚注":"きゃくちゅう","出典":"しゅってん","要約":"ようやく","講義":"こうぎ","教授":"きょうじゅ","学部":"がくぶ","学科":"がっか","専攻":"せんこう"
});
function kotobaInferExampleKana(japanese){
 const original=String(japanese||"").trim();
 if(!original)return "";
 if(kotobaExampleReadingOverrides[original])return kotobaExampleReadingOverrides[original];
 const toHira=s=>String(s).replace(/[\u30a1-\u30f6]/g,ch=>String.fromCharCode(ch.charCodeAt(0)-96));
 const lexicon=new Map(Object.entries(kotobaCommonReadings));
 for(const w of words){
  if(!w.jp||!w.kana||! /^[\u3040-\u30ffー]+$/u.test(w.kana))continue;
  if(!lexicon.has(w.jp))lexicon.set(w.jp,toHira(w.kana));
 }
 const keys=[...lexicon.keys()].filter(k=>k&&/[\u3400-\u9fff々]/u.test(k)).sort((a,b)=>b.length-a.length);
 const memo=new Map();
 function resolve(i){
  if(i===original.length)return "";
  if(memo.has(i))return memo.get(i);
  const ch=original[i];let result=null;
  if(/[\u3040-\u30ffー]/u.test(ch)){
   const tail=resolve(i+1);
   if(tail!==null)result=toHira(ch)+tail;
  }else if(!/[\u3400-\u9fff々]/u.test(ch)){
   const tail=resolve(i+1);
   if(tail!==null)result=ch+tail;
  }else{
   for(const key of keys){
    if(!original.startsWith(key,i))continue;
    const tail=resolve(i+key.length);
    if(tail!==null){result=toHira(lexicon.get(key))+tail;break}
   }
  }
  memo.set(i,result);return result;
 }
 return resolve(0)||"";
}
// Match both the original sentence and its old reading. Never edit user records.
const legacyExamples=new Map(Object.entries({
 "交通系ICカードを改札で使います。": [
  "こうつうけいあいしーかーどをかいさつでつかいます。",
  "こうつうけいICカードをかいさつでつかいます。"
 ],
 "棚に調味料を並べました。": [
  "りょうりにあうちょうみりょうをえらびます。",
  "たなにちょうみりょうをならべました。"
 ],
 "スープに香辛料を加えました。": [
  "このりょうりにはこうしんりょうがはいっています。",
  "スープにこうしんりょうをくわえました。"
 ],
 "お玉でスープをよそいました。": [
  "おたまでスープをすくいます。",
  "おたまでスープをよそいました。"
 ],
 "水が沸騰したら麺を入れます。": [
  "みずがふっとうしたらひをよわめます。",
  "みずがふっとうしたらめんをいれます。"
 ],
 "卵を中火で焼きます。": [
  "やさいをちゅうびでいためます。",
  "たまごをちゅうびでやきます。"
 ],
 "肉を強火で焼きました。": [
  "さいしょはつよびでなべをあたためます。",
  "にくをつよびでやきました。"
 ],
 "夕食の下ごしらえを済ませました。": [
  "ゆうしょくのしたごしらえをします。",
  "ゆうしょくのしたごしらえをすませました。"
 ],
 "昼食を持ち帰りで注文しました。": [
  "このりょうりをもちかえりでおねがいします。",
  "ちゅうしょくをもちかえりでちゅうもんしました。"
 ],
 "友達と食べ放題の店に行きました。": [
  "このみせはやさいがたべほうだいです。",
  "ともだちとたべほうだいのみせにいきました。"
 ],
 "このコースには飲み放題が付いています。": [
  "このコースにはのみほうだいがあります。",
  "このコースにはのみほうだいがついています。"
 ],
 "このパンは食感が軽いです。": [
  "このパンはやわらかいしょっかんです。",
  "このパンはしょっかんがかるいです。"
 ],
 "窓側に空席を見つけました。": [
  "でんしゃにくうせきがありました。",
  "まどがわにくうせきをみつけました。"
 ],
 "台風で電車が運休になりました。": [
  "ゆきのためバスがうんきゅうしました。",
  "たいふうででんしゃがうんきゅうになりました。"
 ],
 "道で落とし物を拾いました。": [
  "おとしものをえきにとどけました。",
  "みちでおとしものをひろいました。"
 ],
 "道順を教えてください。": [
  "えきまでのみちじゅんをききました。",
  "みちじゅんをおしえてください。"
 ],
 "公園を通る近道を見つけました。": [
  "こうえんをとおるとちかみちです。",
  "こうえんをとおるちかみちをみつけました。"
 ],
 "工事中なので遠回りしました。": [
  "こうじちゅうなのでとおまわりします。",
  "こうじちゅうなのでとおまわりしました。"
 ],
 "信号待ちの間に時計を見ました。": [
  "しんごうまちのあいだにとけいをみます。",
  "しんごうまちのあいだにとけいをみました。"
 ],
 "カフェのWi-Fiを使いました。": [
  "カフェのワイファイをつかいました。",
  "カフェのWi-Fiをつかいました。"
 ],
 "Bluetoothでイヤホンをつなぎました。": [
  "ブルートゥースでイヤホンをつなぎました。",
  "Bluetoothでイヤホンをつなぎました。"
 ],
 "家のWi-Fiは自動接続にしています。": [
  "いえのワイファイはじどうせつぞくにしています。",
  "いえのWi-Fiはじどうせつぞくにしています。"
 ],
 "Tシャツをあついひにきます。": [
  "てぃーしゃつをあついひにきます。",
  "Tシャツをあついひにきます。"
 ],
 "旅行の写真で国を見ました。": [
  "りょこうしゃしんくにみました。",
  "りょこうのしゃしんでくにをみました。"
 ],
 "地図でドイツの場所を調べました。": [
  "ちずばしょしらべました。",
  "ちずでドイツのばしょをしらべました。"
 ],
 "友達はジャマイカに住んでいます。": [
  "ともだちすんでいます。",
  "ともだちはジャマイカにすんでいます。"
 ],
 "授業でブラジルの文化を学びました。": [
  "じゅぎょうぶんかまなびました。",
  "じゅぎょうでブラジルのぶんかをまなびました。"
 ],
 "ニュースでアメリカの話題を聞きました。": [
  "わだいききました。",
  "ニュースでアメリカのわだいをききました。"
 ],
 "旅行の本でアメリカ合衆国について読みました。": [
  "りょこうほんあめりかがっしゅうこくよみました。",
  "りょこうのほんでアメリカがっしゅうこくについてよみました。"
 ],
 "図書館で中国の地図を探しました。": [
  "としょかんちゅうごくちずさがしました。",
  "としょかんでちゅうごくのちずをさがしました。"
 ],
 "先生は韓国の歴史を説明しました。": [
  "せんせいかんこくれきしせつめいしました。",
  "せんせいはかんこくのれきしをせつめいしました。"
 ],
 "昨日、北朝鮮の音楽を聞きました。": [
  "きのうきたちょうせんおんがくききました。",
  "きのう、きたちょうせんのおんがくをききました。"
 ],
 "私は台湾の料理に興味があります。": [
  "わたしたいわんりょうりきょうみがあります。",
  "わたしはたいわんのりょうりにきょうみがあります。"
 ],
 "旅行の写真でイギリスを見ました。": [
  "りょこうしゃしんみました。",
  "りょこうのしゃしんでイギリスをみました。"
 ],
 "地図でフランスの場所を調べました。": [
  "ちずばしょしらべました。",
  "ちずでフランスのばしょをしらべました。"
 ],
 "友達はイタリアに住んでいます。": [
  "ともだちすんでいます。",
  "ともだちはイタリアにすんでいます。"
 ],
 "授業でスペインの文化を学びました。": [
  "じゅぎょうぶんかまなびました。",
  "じゅぎょうでスペインのぶんかをまなびました。"
 ],
 "ニュースでポルトガルの話題を聞きました。": [
  "わだいききました。",
  "ニュースでポルトガルのわだいをききました。"
 ],
 "旅行の本でカナダについて読みました。": [
  "りょこうほんよみました。",
  "りょこうのほんでカナダについてよみました。"
 ],
 "図書館でメキシコの地図を探しました。": [
  "としょかんちずさがしました。",
  "としょかんでメキシコのちずをさがしました。"
 ],
 "先生はアルゼンチンの歴史を説明しました。": [
  "せんせいれきしせつめいしました。",
  "せんせいはアルゼンチンのれきしをせつめいしました。"
 ],
 "昨日、チリの音楽を聞きました。": [
  "きのうおんがくききました。",
  "きのう、チリのおんがくをききました。"
 ],
 "私はペルーの料理に興味があります。": [
  "わたしりょうりきょうみがあります。",
  "わたしはペルーのりょうりにきょうみがあります。"
 ],
 "旅行の写真でコロンビアを見ました。": [
  "りょこうしゃしんみました。",
  "りょこうのしゃしんでコロンビアをみました。"
 ],
 "地図でウルグアイの場所を調べました。": [
  "ちずばしょしらべました。",
  "ちずでウルグアイのばしょをしらべました。"
 ],
 "友達はパラグアイに住んでいます。": [
  "ともだちすんでいます。",
  "ともだちはパラグアイにすんでいます。"
 ],
 "授業でボリビアの文化を学びました。": [
  "じゅぎょうぶんかまなびました。",
  "じゅぎょうでボリビアのぶんかをまなびました。"
 ],
 "ニュースでエクアドルの話題を聞きました。": [
  "わだいききました。",
  "ニュースでエクアドルのわだいをききました。"
 ],
 "旅行の本でベネズエラについて読みました。": [
  "りょこうほんよみました。",
  "りょこうのほんでベネズエラについてよみました。"
 ],
 "図書館でキューバの地図を探しました。": [
  "としょかんちずさがしました。",
  "としょかんでキューバのちずをさがしました。"
 ],
 "先生はパナマの歴史を説明しました。": [
  "せんせいれきしせつめいしました。",
  "せんせいはパナマのれきしをせつめいしました。"
 ],
 "昨日、コスタリカの音楽を聞きました。": [
  "きのうおんがくききました。",
  "きのう、コスタリカのおんがくをききました。"
 ],
 "私はグアテマラの料理に興味があります。": [
  "わたしりょうりきょうみがあります。",
  "わたしはグアテマラのりょうりにきょうみがあります。"
 ],
 "旅行の写真でホンジュラスを見ました。": [
  "りょこうしゃしんみました。",
  "りょこうのしゃしんでホンジュラスをみました。"
 ],
 "地図でニカラグアの場所を調べました。": [
  "ちずばしょしらべました。",
  "ちずでニカラグアのばしょをしらべました。"
 ],
 "友達はエルサルバドルに住んでいます。": [
  "ともだちすんでいます。",
  "ともだちはエルサルバドルにすんでいます。"
 ],
 "授業でドミニカ共和国の文化を学びました。": [
  "じゅぎょうどみにかきょうわこくぶんかまなびました。",
  "じゅぎょうでドミニカきょうわこくのぶんかをまなびました。"
 ],
 "ニュースでハイチの話題を聞きました。": [
  "わだいききました。",
  "ニュースでハイチのわだいをききました。"
 ],
 "旅行の本でバハマについて読みました。": [
  "りょこうほんよみました。",
  "りょこうのほんでバハマについてよみました。"
 ],
 "図書館でオーストラリアの地図を探しました。": [
  "としょかんちずさがしました。",
  "としょかんでオーストラリアのちずをさがしました。"
 ],
 "先生はニュージーランドの歴史を説明しました。": [
  "せんせいれきしせつめいしました。",
  "せんせいはニュージーランドのれきしをせつめいしました。"
 ],
 "昨日、インドの音楽を聞きました。": [
  "きのうおんがくききました。",
  "きのう、インドのおんがくをききました。"
 ],
 "私はインドネシアの料理に興味があります。": [
  "わたしりょうりきょうみがあります。",
  "わたしはインドネシアのりょうりにきょうみがあります。"
 ],
 "旅行の写真でベトナムを見ました。": [
  "りょこうしゃしんみました。",
  "りょこうのしゃしんでベトナムをみました。"
 ],
 "地図でフィリピンの場所を調べました。": [
  "ちずばしょしらべました。",
  "ちずでフィリピンのばしょをしらべました。"
 ],
 "友達はマレーシアに住んでいます。": [
  "ともだちすんでいます。",
  "ともだちはマレーシアにすんでいます。"
 ],
 "授業でシンガポールの文化を学びました。": [
  "じゅぎょうぶんかまなびました。",
  "じゅぎょうでシンガポールのぶんかをまなびました。"
 ],
 "ニュースでカンボジアの話題を聞きました。": [
  "わだいききました。",
  "ニュースでカンボジアのわだいをききました。"
 ],
 "旅行の本でラオスについて読みました。": [
  "りょこうほんよみました。",
  "りょこうのほんでラオスについてよみました。"
 ],
 "図書館でミャンマーの地図を探しました。": [
  "としょかんちずさがしました。",
  "としょかんでミャンマーのちずをさがしました。"
 ],
 "先生はネパールの歴史を説明しました。": [
  "せんせいれきしせつめいしました。",
  "せんせいはネパールのれきしをせつめいしました。"
 ],
 "昨日、ブータンの音楽を聞きました。": [
  "きのうおんがくききました。",
  "きのう、ブータンのおんがくをききました。"
 ],
 "私はバングラデシュの料理に興味があります。": [
  "わたしりょうりきょうみがあります。",
  "わたしはバングラデシュのりょうりにきょうみがあります。"
 ],
 "旅行の写真でパキスタンを見ました。": [
  "りょこうしゃしんみました。",
  "りょこうのしゃしんでパキスタンをみました。"
 ],
 "地図でスリランカの場所を調べました。": [
  "ちずばしょしらべました。",
  "ちずでスリランカのばしょをしらべました。"
 ],
 "友達はモンゴルに住んでいます。": [
  "ともだちすんでいます。",
  "ともだちはモンゴルにすんでいます。"
 ],
 "授業でカザフスタンの文化を学びました。": [
  "じゅぎょうぶんかまなびました。",
  "じゅぎょうでカザフスタンのぶんかをまなびました。"
 ],
 "ニュースでウズベキスタンの話題を聞きました。": [
  "わだいききました。",
  "ニュースでウズベキスタンのわだいをききました。"
 ],
 "旅行の本でキルギスについて読みました。": [
  "りょこうほんよみました。",
  "りょこうのほんでキルギスについてよみました。"
 ],
 "図書館でタジキスタンの地図を探しました。": [
  "としょかんちずさがしました。",
  "としょかんでタジキスタンのちずをさがしました。"
 ],
 "先生はトルクメニスタンの歴史を説明しました。": [
  "せんせいれきしせつめいしました。",
  "せんせいはトルクメニスタンのれきしをせつめいしました。"
 ],
 "昨日、トルコの音楽を聞きました。": [
  "きのうおんがくききました。",
  "きのう、トルコのおんがくをききました。"
 ],
 "私はギリシャの料理に興味があります。": [
  "わたしりょうりきょうみがあります。",
  "わたしはギリシャのりょうりにきょうみがあります。"
 ],
 "旅行の写真でスイスを見ました。": [
  "りょこうしゃしんみました。",
  "りょこうのしゃしんでスイスをみました。"
 ],
 "地図でオーストリアの場所を調べました。": [
  "ちずばしょしらべました。",
  "ちずでオーストリアのばしょをしらべました。"
 ],
 "友達はベルギーに住んでいます。": [
  "ともだちすんでいます。",
  "ともだちはベルギーにすんでいます。"
 ],
 "授業でオランダの文化を学びました。": [
  "じゅぎょうぶんかまなびました。",
  "じゅぎょうでオランダのぶんかをまなびました。"
 ],
 "ニュースでルクセンブルクの話題を聞きました。": [
  "わだいききました。",
  "ニュースでルクセンブルクのわだいをききました。"
 ],
 "旅行の本でデンマークについて読みました。": [
  "りょこうほんよみました。",
  "りょこうのほんでデンマークについてよみました。"
 ],
 "図書館でスウェーデンの地図を探しました。": [
  "としょかんちずさがしました。",
  "としょかんでスウェーデンのちずをさがしました。"
 ],
 "先生はノルウェーの歴史を説明しました。": [
  "せんせいれきしせつめいしました。",
  "せんせいはノルウェーのれきしをせつめいしました。"
 ],
 "昨日、フィンランドの音楽を聞きました。": [
  "きのうおんがくききました。",
  "きのう、フィンランドのおんがくをききました。"
 ],
 "私はアイスランドの料理に興味があります。": [
  "わたしりょうりきょうみがあります。",
  "わたしはアイスランドのりょうりにきょうみがあります。"
 ],
 "旅行の写真でアイルランドを見ました。": [
  "りょこうしゃしんみました。",
  "りょこうのしゃしんでアイルランドをみました。"
 ],
 "地図でポーランドの場所を調べました。": [
  "ちずばしょしらべました。",
  "ちずでポーランドのばしょをしらべました。"
 ],
 "友達はチェコに住んでいます。": [
  "ともだちすんでいます。",
  "ともだちはチェコにすんでいます。"
 ],
 "授業でスロバキアの文化を学びました。": [
  "じゅぎょうぶんかまなびました。",
  "じゅぎょうでスロバキアのぶんかをまなびました。"
 ],
 "ニュースでハンガリーの話題を聞きました。": [
  "わだいききました。",
  "ニュースでハンガリーのわだいをききました。"
 ],
 "旅行の本でルーマニアについて読みました。": [
  "りょこうほんよみました。",
  "りょこうのほんでルーマニアについてよみました。"
 ],
 "図書館でブルガリアの地図を探しました。": [
  "としょかんちずさがしました。",
  "としょかんでブルガリアのちずをさがしました。"
 ],
 "先生はクロアチアの歴史を説明しました。": [
  "せんせいれきしせつめいしました。",
  "せんせいはクロアチアのれきしをせつめいしました。"
 ],
 "昨日、セルビアの音楽を聞きました。": [
  "きのうおんがくききました。",
  "きのう、セルビアのおんがくをききました。"
 ],
 "私はスロベニアの料理に興味があります。": [
  "わたしりょうりきょうみがあります。",
  "わたしはスロベニアのりょうりにきょうみがあります。"
 ],
 "旅行の写真でボスニア・ヘルツェゴビナを見ました。": [
  "りょこうしゃしんみました。",
  "りょこうのしゃしんでボスニア・ヘルツェゴビナをみました。"
 ],
 "地図でモンテネグロの場所を調べました。": [
  "ちずばしょしらべました。",
  "ちずでモンテネグロのばしょをしらべました。"
 ],
 "友達はアルバニアに住んでいます。": [
  "ともだちすんでいます。",
  "ともだちはアルバニアにすんでいます。"
 ],
 "授業で北マケドニアの文化を学びました。": [
  "じゅぎょうきたまけどにあぶんかまなびました。",
  "じゅぎょうできたマケドニアのぶんかをまなびました。"
 ],
 "ニュースでウクライナの話題を聞きました。": [
  "わだいききました。",
  "ニュースでウクライナのわだいをききました。"
 ],
 "旅行の本でロシアについて読みました。": [
  "りょこうほんよみました。",
  "りょこうのほんでロシアについてよみました。"
 ],
 "図書館でベラルーシの地図を探しました。": [
  "としょかんちずさがしました。",
  "としょかんでベラルーシのちずをさがしました。"
 ],
 "先生はエストニアの歴史を説明しました。": [
  "せんせいれきしせつめいしました。",
  "せんせいはエストニアのれきしをせつめいしました。"
 ],
 "昨日、ラトビアの音楽を聞きました。": [
  "きのうおんがくききました。",
  "きのう、ラトビアのおんがくをききました。"
 ],
 "私はリトアニアの料理に興味があります。": [
  "わたしりょうりきょうみがあります。",
  "わたしはリトアニアのりょうりにきょうみがあります。"
 ],
 "旅行の写真でジョージアを見ました。": [
  "りょこうしゃしんみました。",
  "りょこうのしゃしんでジョージアをみました。"
 ],
 "地図でアルメニアの場所を調べました。": [
  "ちずばしょしらべました。",
  "ちずでアルメニアのばしょをしらべました。"
 ],
 "友達はアゼルバイジャンに住んでいます。": [
  "ともだちすんでいます。",
  "ともだちはアゼルバイジャンにすんでいます。"
 ],
 "授業でエジプトの文化を学びました。": [
  "じゅぎょうぶんかまなびました。",
  "じゅぎょうでエジプトのぶんかをまなびました。"
 ],
 "ニュースでモロッコの話題を聞きました。": [
  "わだいききました。",
  "ニュースでモロッコのわだいをききました。"
 ],
 "旅行の本でアルジェリアについて読みました。": [
  "りょこうほんよみました。",
  "りょこうのほんでアルジェリアについてよみました。"
 ],
 "図書館でチュニジアの地図を探しました。": [
  "としょかんちずさがしました。",
  "としょかんでチュニジアのちずをさがしました。"
 ],
 "先生はリビアの歴史を説明しました。": [
  "せんせいれきしせつめいしました。",
  "せんせいはリビアのれきしをせつめいしました。"
 ],
 "昨日、南アフリカの音楽を聞きました。": [
  "きのうみなみあふりかおんがくききました。",
  "きのう、みなみアフリカのおんがくをききました。"
 ],
 "私はナイジェリアの料理に興味があります。": [
  "わたしりょうりきょうみがあります。",
  "わたしはナイジェリアのりょうりにきょうみがあります。"
 ]
}));
function exampleMarkup(w){
 const [sentence,inline]=String(w.example||'').split(/\n\s*ひらがな\s*[:：]\s*/);
 const jp=sentence.trim();
 let kana=String(w.exampleHiragana||inline||'').trim();
 const repair=legacyExamples.get(jp);
 if(repair && kana===repair[0])kana=repair[1];
 const annotated=kotobaFurigana(jp,kana);
 const fallback=kana && !annotated.includes('<ruby>') && /[㐀-鿿々]/u.test(jp)
  ? '<div lang="ja">'+escapeHtml(kana)+'</div>' : '';
 return '<div class="example kotoba-example-lines"><div lang="ja" class="example-jp">'+annotated+'</div>'+fallback+
  '<div lang="pt-BR">'+escapeHtml(w.translation||'')+'</div></div>';
}
/* v164: normalizar dados antigos salvos no aparelho, inclusive lotes importados.
   Não substitui leituras fornecidas pelo usuário nem atribui JLPT sem confirmação. */
const kotobaReadingRepairV164="kotoba_readings_repair_v164";
/* v165: corrigir entradas antigas persistidas no dispositivo. */
/* v168: leituras individuais revisadas, inclusive dados já salvos no celular. */
const kotobaIndividualReadingsV168={"挨拶":"あさ、せんせいにあいさつしました。","返事":"ともだちのメールにへんじをしました。","会話":"じゅぎょうでにほんごのかいわをれんしゅうします。","発音":"せんせいがただしいはつおんをおしえます。","文法":"まいばん、にほんごのぶんぽうをべんきょうします。","単語":"あたらしいたんごをノートにかきます。","文章":"みじかいぶんしょうをにほんごでかきました。","段落":"このだんらくをもういちどよんでください。","題名":"さくぶんにだいめいをつけました。","目次":"もくじでひつようなページをさがしました。","表紙":"このほんのひょうしはあおいです。","裏表紙":"うらびょうしにほんのしょうかいがあります。","付録":"ざっしのふろくにちずがついています。","索引":"さくいんをつかってことばをさがします。","脚注":"むずかしいことばはきゃくちゅうでせつめいされています。","引用":"ろんぶんでしりょうをいんようしました。","出典":"しゃしんのしゅってんをかくにんしてください。","要約":"きじのようやくをさんぎょうでかきます。","論文":"だいがくでかんきょうもんだいのろんぶんをかいています。","講義":"きょうのこうぎはくじにはじまります。","教授":"きょうじゅにけんきゅうのそうだんをしました。","学部":"あにはぶんがくぶでべんきょうしています。","学科":"このだいがくにはあたらしいがっかがあります。","専攻":"だいがくではけいざいがくをせんこうしています。","卒業式":"らいげつ、いもうとのそつぎょうしきにでます。","入学式":"しがつににゅうがくしきがおこなわれます。","留学":"らいねん、にほんへりゅうがくするよていです。","奨学金":"だいがくからしょうがくきんをもらいました。","学費":"りょうしんがだいがくのがくひをはらっています。","授業料":"じゅぎょうりょうはまいつきぎんこうではらいます。","出席":"あしたのかいぎにはかならずしゅっせきします。","欠席":"ねつがあるのでじゅぎょうをけっせきします。","遅刻":"でんしゃがおくれてじゅぎょうにちこくしました。","早退":"たいちょうがわるくてかいしゃをそうたいしました。","宿題":"ゆうしょくのまえにしゅくだいをおわらせます。","課題":"せんせいからあたらしいかだいがでました。","提出":"レポートをきんようびまでにていしゅつします。","締切":"もうしこみのしめきりはあしたです。","筆記試験":"ごぜんちゅうにひっきしけんをうけました。","合格":"にほんごのしけんにごうかくしました。","不合格":"こんかいはふごうかくでしたが、またちょうせんします。","証明書":"がっこうでそつぎょうしょうめいしょをうけとりました。","申込書":"うけつけでもうしこみしょをていしゅつしました。","経歴":"めんせつでじぶんのけいれきをせつめいしました。","志望動機":"りれきしょにしぼうどうきをかきました。","特技":"わたしのとくぎはピアノをひくことです。","趣味":"ちちのしゅみはしゃしんをとることです。","長所":"めんせつでじぶんのちょうしょをはなしました。","短所":"じぶんのたんしょをなおしたいです。","性格":"いもうとはあかるいせいかくです。","習慣":"あさにさんぽするしゅうかんがあります。","生活費":"まいつきのせいかつひをけいさんします。","家賃":"やちんはげつまつまでにはらいます。","敷金":"へやをかりるときにしききんをはらいました。","礼金":"このへやはれいきんがひつようありません。","解約":"ひっこすまえにけいやくをかいやくしました。","引っ越し":"らいしゅう、あたらしいいえへひっこしをします。","郵便番号":"ふうとうにゆうびんばんごうをかいてください。","宛先":"にもつのあてさきをかくにんしました。","差出人":"ふうとうのうらにさしだしにんのなまえをかきます。","受取人":"うけとりにんがにもつにしょめいしました。","配達":"にもつはあしたのごごにはいたつされます。","宅配便":"たくはいびんでともだちにもつをおくりました。","小包":"ははからこづつみがとどきました。","封筒":"てがみをしろいふうとうにいれました。","切手":"てがみにきってをはりました。","銀行口座":"あたらしいぎんこうこうざをかいせつしました。","預金":"ぎんこうのよきんをかくにんしました。","貯金":"りょこうのためにまいつきちょきんしています。","引き出し":"つくえのひきだしにしょるいがあります。","振込":"やちんのふりこみをきょうすませました。","手数料":"かいがいそうきんにはてすうりょうがかかります。","残高":"アプリでこうざのざんだかをかくにんします。","明細書":"ぎんこうのめいさいしょをいんさつしました。","注文書":"しょうひんをかうためちゅうもんしょをかきました。","納品書":"はこのなかにのうひんしょがはいっています。","返品":"サイズがちがったのでへんぴんしました。","交換":"こわれたしょうひんをあたらしいものとこうかんしました。","返金":"みせからだいきんのへんきんをうけました。","値引き":"きずがあったのでねびきしてもらいました。","定価":"このほんはていかではんばいされています。","税込":"このしょうひんはぜいこみでせんえんです。","税抜":"ひょうじかかくはぜいぬきです。","消費税":"かいもののさいにしょうひぜいをはらいます。","支払い":"でんきだいのしはらいをわすれないでください。","小銭":"さいふにこぜにがたくさんあります。","お釣り":"てんいんからおつりをうけとりました。"};
const kotobaIndividualReadingsV169={"鍵穴":"かぎあなにかぎをさしこみました。","屋上":"おくじょうからまちのけしきをみました。","地下室":"ふるいかぐをちかしつにおきました。","洗面所":"あさ、せんめんじょでかおをあらいます。","浴室":"ちちがよくしつをそうじしています。","居間":"かぞくはいまでテレビをみています。","物置":"つかわないどうぐをものおきにしまいます。","収納":"このへやにはしゅうのうがたくさんあります。","押し入れ":"ふとんをおしいれにしまいました。","洗濯機":"せんたくきでふくをあらいます。","冷凍庫":"れいとうこにアイスをいれました。","換気扇":"りょうりするときはかんきせんをつけます。","網戸":"なつはあみどをしめてむしをふせぎます。","調味料":"りょうりにあうちょうみりょうをえらびます。","香辛料":"このりょうりにはこうしんりょうがはいっています。","酢":"サラダにすをかけました。","胡椒":"スープにこしょうをいれます。","小麦粉":"パンのためにこむぎこをかいました。","片栗粉":"かたくりこでソースをこくします。","米粉":"こめこでおかしをつくりました。","生地":"パンのきじをやすませます。","発酵":"きじをいちじかんはっこうさせます。","酵母":"こうぼをつかってパンをやきます。","食材":"ゆうしょくのしょくざいをいちばでかいました。","食料品":"しゅうまつにしょくりょうひんをかいます。","青果":"せいかうりばでやさいをかいました。","鮮魚":"いちばにはせんぎょがならびます。","精肉":"せいにくうりばでとりにくをかいました。","惣菜":"いそがしいひはそうざいをかいます。","弁当箱":"べんとうばこにごはんをつめます。","水筒":"がっこうへすいとうをもっていきます。","食器":"しょくじのあとでしょっきをあらいます。","茶碗":"ちゃわんにごはんをもります。","箸置き":"しょくたくにはしおきをならべました。","お玉":"おたまでスープをすくいます。","菜箸":"さいばしでやさいをいためます。","まな板":"まないたでやさいをきります。","包丁":"ほうちょうをつかうときはきをつけます。","鍋蓋":"にるときはなべぶたをしめます。","蒸し器":"むしきでやさいをむします。","炊飯器":"すいはんきでごはんをたきます。","電子レンジ":"でんしレンジでべんとうをあたためます。","オーブン":"オーブンでパンをやきます。","冷蔵庫":"ぎゅうにゅうをれいぞうこにいれます。","食欲":"きょうはしょくよくがありません。","満腹":"ひるごはんをたべてまんぷくです。","空腹":"くうふくなのでちゅうしょくをたべます。","栄養":"こどもにはじゅうぶんなえいようがひつようです。","栄養素":"やさいにはえいようそがふくまれます。","食物繊維":"まめにはしょくもつせんいがおおいです。","脂質":"しょくひんのししつをかくにんします。","糖質":"しょうひんのとうしつをかくにんしました。","蛋白質":"たまごにはたんぱくしつがあります。","炭水化物":"こめにはたんすいかぶつがおおいです。","塩分":"このスープはえんぶんがすくないです。","水分":"うんどうのあとはすいぶんをほきゅうします。","賞味期限":"ぎゅうにゅうのしょうみきげんをかくにんします。","消費期限":"べんとうのしょうひきげんはきょうです。","保存方法":"ほぞんほうほうをふくろでかくにんします。","常温":"このしょくひんはじょうおんでほぞんできます。","冷蔵":"かいふうごはれいぞうしてください。","冷凍":"あまったりょうりをれいとうしました。","解凍":"にくをれいぞうこでかいとうします。","加熱":"たべるまえにかねつしてください。","沸騰":"みずがふっとうしたらひをよわめます。","弱火":"ソースをよわびでにます。","中火":"やさいをちゅうびでいためます。","強火":"さいしょはつよびでなべをあたためます。","下ごしらえ":"ゆうしょくのしたごしらえをします。","味付け":"このりょうりのあじつけはうすめです。","盛り付け":"りょうりのもりつけをくふうしました。","献立":"いっしゅうかんのこんだてをかんがえます。","主食":"こめはにほんのしゅしょくのひとつです。","副菜":"ゆうしょくにやさいのふくさいをつくります。","主菜":"きょうのしゅさいはやきざかなです。","前菜":"ぜんさいにサラダがでました。","食後":"しょくごにおちゃをのみます。","食前":"しょくぜんにてをあらいます。","間食":"ごごにかるいかんしょくをとります。","夜食":"べんきょうのあとでやしょくをたべました。","外食":"しゅうまつはかぞくとがいしょくします。","自炊":"まいにちいえでじすいします。","持ち帰り":"このりょうりをもちかえりでおねがいします。","食べ放題":"このみせはやさいがたべほうだいです。","飲み放題":"このコースにはのみほうだいがあります。","予約席":"まどがわのよやくせきにすわりました。","相席":"こんでいたのであいせきしました。","会計":"しょくじがおわったのでかいけいをおねがいします。","別会計":"ともだちとべつかいけいにしました。","領収証":"しょくじだいのりょうしゅうしょうをもらいました。","食中毒":"なつはしょくちゅうどくにきをつけます。","衛生":"ちょうりばのえいせいをかくにんします。","消毒":"ちょうりだいをしょうどくします。","殺菌":"きぐをあらってからさっきんします。","手洗い":"りょうりのまえはてあらいがたいせつです。","うがい":"きたくしたらうがいをします。","血圧計":"ちちはまいあさけつあつけいをつかいます。","服用":"くすりのふくようほうほうをかくにんします。","副作用":"くすりのふくさようについてききました。","用量":"くすりのようりょうをまもってください。","用法":"くすりのようほうをかくにんしました。"};
const kotobaIndividualReadingsV170={"定期検診":"ねんにいちどていきけんしんをうけます。","健康診断":"かいしゃでけんこうしんだんをうけました。","予防接種":"こどものよぼうせっしゅをよやくしました。","回復":"けがからのかいふくにはじかんがかかります。","安静":"いしにあんせいをすすめられました。","試食":"みせでおかしをししょくしました。","試飲":"おちゃのしいんをしてからかいました。","薄味":"そぼはうすあじのりょうりがすきです。","濃い味":"おとうとはこいあじのスープがすきです。","食感":"このパンはやわらかいしょっかんです。","歯応え":"このやさいははごたえがあります。","湿地":"しっちにはめずらしいとりがすんでいます。","砂丘":"かいがんのさきゅうをみにいきました。","渓谷":"けいこくのはしからかわをながめました。","湖畔":"こはんでおべんとうをたべました。","地下水":"このちいきではちかすいをりようしています。","波音":"よるはなみおとをききながらねむりました。","海流":"かいりゅうによってすいおんがかわります。","朝焼け":"はやおきしてあさやけをみました。","木漏れ日":"こうえんでこもれびをたのしみました。","落葉":"あきになるとらくようがふえます。","紅葉狩り":"かぞくでもみじがりにでかけました。","茎":"はなのくきをきずつけないようにします。","枝先":"えださきにちいさなとりがとまりました。","樹皮":"このきのじゅひはあついです。","年輪":"きりかぶのねんりんをかぞえました。","種子":"はるにやさいのしゅしをまきます。","苗木":"がっこうのにわになえぎをうえました。","植林":"がくせいたちがやまでしょくりんをしました。","伐採":"もりのばっさいについてはなしあいました。","保護区":"このしまはとりのほごくです。","自然保護":"がっこうでしぜんほごについてまなびます。","環境汚染":"こうじょうのかんきょうおせんをちょうさしました。","大気汚染":"たいきおせんをへらすほうほうをかんがえます。","水質":"けんきゅうしゃがかわのすいしつをしらべました。","排水":"こうじょうのはいすいをてきせつにしょりします。","廃棄物":"かいしゃははいきぶつをぶんべつしています。","再生可能":"さいせいかのうなエネルギーをふやします。","発電所":"まちのちかくにはつでんしょがあります。","送電線":"やまのうえにそうでんせんがみえます。","避難所":"おおあめのためひなんじょがひらかれました。","避難経路":"たてもののひなんけいろをかくにんしました。","非常口":"ひじょうぐちのまえにもつをおかないでください。","防火":"たてもののぼうかせつびをてんけんしました。","火災報知器":"けむりをかんちしてかさいほうちきがなりました。","救助":"たいいんがやまでとざんしゃをきゅうじょしました。","応急処置":"けがをしたひとにおうきゅうしょちをしました。","包帯":"かんごしがうでにほうたいをまきました。","絆創膏":"ゆびのきずにばんそうこうをはりました。","松葉杖":"あしをけがしたのでまつばづえをつかいます。","車椅子":"えきいんがくるまいすをよういしました。","担架":"きゅうじょたいがたんかでかんじゃをはこびました。","救命":"きゅうめいのこうしゅうをうけました。","脈拍":"かんごしがみゃくはくをはかりました。","呼吸":"うんどうのあとはこきゅうをととのえます。","体調":"きょうはたいちょうがよいのでさんぽします。","疲労":"ちょうじかんのさぎょうでひろうがたまりました。","睡眠不足":"すいみんぶそくでじゅぎょうちゅうにねむくなりました。","寝不足":"さくやはねぶそくでしゅうちゅうできません。","不眠":"ふみんがつづいたのでいしにそうだんしました。","頭痛":"ずつうがするのでしずかなへやでやすみます。","腹痛":"きゅうなふくつうでびょういんへいきました。","腰痛":"ながくすわっているとようつうがひどくなります。","肩こり":"しごとのあとでかたこりをかんじます。","筋肉痛":"きのうはしったのできんにくつうです。","捻挫":"かいだんであしくびをねんざしました。","骨折":"ころんでうでをこっせつしました。","打撲":"しあいちゅうにひざをだぼくしました。","擦り傷":"ころんでひざにすりきずができました。","切り傷":"ゆびのきりきずをみずであらいました。","やけど":"あついなべにふれてやけどしました。","虫刺され":"うでのむしさされがかゆいです。","花粉症":"はるになるとかふんしょうのしょうじょうがでます。","鼻水":"かぜではなみずがとまりません。","鼻詰まり":"はなづまりでよるによくねむれません。","咳":"せきがつづくのでびょういんにいきます。","くしゃみ":"ほこりでくしゃみがでました。","喉":"のどがいたいのであたたかいのみものをのみます。","発熱":"はつねつしたのでがっこうをやすみました。","悪寒":"ねつがでるまえにおかんをかんじました。","めまい":"きゅうにたちあがってめまいがしました。","吐き気":"のりもののなかではきけをかんじました。","食欲不振":"しょくよくふしんがつづいています。","脱水":"あついひはだっすいにちゅういしてください。","貧血":"けんさでひんけつがみつかりました。","血糖値":"いしがけっとうちをかくにんしました。","脳":"じゅぎょうでのうのはたらきをまなびました。","心臓":"うんどうするとしんぞうがはやくうごきます。","肺":"いしがはいのじょうたいをしらべました。","胃":"いがいたいのでいしにそうだんしました。","腸":"じゅぎょうでちょうのやくわりをまなびました。","肝臓":"かんぞうはからだのなかでたいせつなはたらきをします。","腎臓":"じんぞうはけつえきからふようなぶっしつをとりのぞきます。","霧雨":"あさからきりさめがふっています。","霜柱":"ふゆのあさにしもばしらをみつけました。","雷鳴":"とおくかららいめいがきこえました。","稲光":"よぞらにいなびかりがみえました。","突風":"とっぷうでかさがうらがえりました。","強風":"きょうふうのためでんしゃがおくれました。","暴風雨":"ぼうふううのあいだはいえにいました。","浸水":"おおあめでいっかいがしんすいしました。","地滑り":"じすべりのきけんがあるみちをさけます。","落石":"やまみちではらくせきにちゅういしてください。","震源":"ニュースでしんげんのばしょをかくにんしました。","震度":"ちいきごとのしんどがはっぴょうされました。","津波警報":"つなみけいほうがでたのでたかだいへひなんしました。","避難訓練":"がっこうでひなんくんれんをおこないました。","防災用品":"ぼうさいようひんをげんかんのちかくにおきました。","非常食":"かぞくのためにひじょうしょくをじゅんびしました。","懐中電灯":"ていでんにそなえてかいちゅうでんとうをかいました。","携帯充電器":"りょこうにけいたいじゅうでんきをもっていきます。"};
const kotobaIndividualReadingsV171={"寝坊":"きょうはねぼうしてバスにのりおくれました。","二度寝":"やすみのひはにどねをします。","寝癖":"あさはねぐせをなおします。","歯磨き粉":"はみがきこがなくなりました。","歯ブラシ":"あたらしいはぶらしをかいました。","洗顔料":"せんがんりょうでかおをあらいます。","化粧水":"せんがんごにけしょうすいをつかいます。","日焼け止め":"がいしゅつまえにひやけどめをぬります。","髭剃り":"ちちはひげそりをつかいます。","爪切り":"つめきりでつめをきりました。","綿棒":"めんぼうをひきだしにしまいました。","洗濯物":"せんたくものをしつないにほします。","洗濯ばさみ":"せんたくばさみでふくをとめます。","掃除機":"にちようびにそうじきをかけます。","雑巾":"ぞうきんでつくえをふきました。","ほうき":"ほうきでげんかんをはきました。","ちりとり":"ちりとりでごみをあつめます。","ごみ袋":"ごみぶくろをこうかんしました。","ごみ箱":"かみをごみばこにすてました。","資源ごみ":"すいようびにしげんごみをだします。","燃えるごみ":"もえるごみをふくろにいれます。","玄関マット":"げんかんマットでくつをふきます。","靴べら":"くつべらをつかってくつをはきます。","靴紐":"くつひもをむすびなおしました。","傘立て":"かさたてにかさをおきます。","折り畳み傘":"おりたたみがさをもちあるきます。","雨具":"りょこうまえにあまぐをよういします。","長靴":"あめのひはながぐつをはきます。","上着":"さむいのでうわぎをきます。","下着":"りょこうようのしたぎをよういしました。","部屋着":"きたくごにへやぎにきがえます。","寝間着":"ねまきにきがえてねます。","衣替え":"はるにころもがえをしました。","衣装ケース":"いしょうケースにふゆふくをしまいます。","片付け":"ゆうしょくごにかたづけをします。","模様替え":"へやのもようがえをしました。","家具":"あたらしいかぐをえらびました。","本棚":"ほんをほんだなにもどします。","机上":"きじょうにしょるいをならべます。","卓上":"たくじょうカレンダーによていをかきます。","コンセント":"コンセントにじゅうでんきをさします。","充電切れ":"けいたいがじゅうでんぎれになりました。","画面保護":"がめんほごフィルムをはりました。","着信":"かいぎちゅうにちゃくしんがありました。","不在着信":"ははからふざいちゃくしんがありました。","留守番電話":"るすばんでんわにでんごんをのこしました。","連絡先":"ともだちのれんらくさきをとうろくしました。","電話帳":"でんわちょうでばんごうをさがしました。","通話":"かぞくとつうわしました。","通信料":"まいつきのつうしんりょうをかくにんします。","契約":"けいたいのけいやくをしました。","本人確認":"うけつけでほんにんかくにんをしました。","記入欄":"きにゅうらんにじゅうしょをかきます。","捺印":"しょるいになついんしました。","整理券":"ぎんこうでせいりけんをとりました。","順番待ち":"みせでじゅんばんまちをしました。","待ち時間":"まちじかんはさんじゅっぷんでした。","混雑":"あさのえきはこんざつしています。","空席":"でんしゃにくうせきがありました。","満席":"えいがかんはまんせきでした。","乗り換え":"つぎのえきでのりかえます。","遅延":"でんしゃのちえんがはっせいしました。","運休":"ゆきのためバスがうんきゅうしました。","忘れ物":"でんしゃにわすれものをしました。","落とし物":"おとしものをえきにとどけました。","拾得物":"しゅうとくぶつはえきでほかんします。","道順":"えきまでのみちじゅんをききました。","近道":"こうえんをとおるとちかみちです。","遠回り":"こうじちゅうなのでとおまわりします。","歩道橋":"ほどうきょうでどうろをわたりました。","信号待ち":"しんごうまちのあいだにとけいをみます。","駐車料金":"ちゅうしゃりょうきんをはらいました。","買い物袋":"かいものぶくろをもってでかけます。","買い置き":"せんざいをかいおきしています。","値札":"ねふだをかくにんしました。","特売":"とくばいでやさいをかいました。","品切れ":"ほしいしょうひんはしなぎれでした。","取扱説明書":"とりあつかいせつめいしょをよみました。","電球":"きれたでんきゅうをこうかんしました。","電気代":"こんげつのでんきだいがたかいです。","水道代":"すいどうだいをしはらいました。","管理費":"まいつきかんりひをはらいます。","光熱費":"ふゆはこうねつひがふえます。","手提げ袋":"てさげぶくろにしょるいをいれました。","名札":"しごとちゅうはなふだをつけます。","社員証":"いりぐちでしゃいんしょうをみせました。","通勤時間":"つうきんじかんはよんじゅっぷんです。","昼休み":"ひるやすみにさんぽしました。","休憩室":"きゅうけいしつでおちゃをのみます。","回覧板":"かいらんばんをとなりのいえにわたします。","配達員":"はいたついんがにもつをとどけました。","再配達":"さいはいたつをおねがいしました。","置き配":"おきはいでにもつをうけとりました。","追跡番号":"ついせきばんごうでにもつをしらべます。","郵便受け":"ゆうびんうけをかくにんしました。","通帳":"ぎんこうでつうちょうをこうしんしました。","小銭入れ":"こぜにいれからこうかをだします。","釣り銭":"つりせんをうけとりました。","現金払い":"げんきんばらいでかいました。","分割払い":"かぐをぶんかつばらいでかいました。"};
const kotobaVerifiedEntryFixesV165={
"相席":{example:"混んでいたので相席しました。",exampleHiragana:"こんでいたのであいせきしました。"},
"後味":{example:"このお茶は後味がさっぱりしています。",exampleHiragana:"このおちゃはあとあじがさっぱりしています。"},
"朝焼け":{example:"早起きして朝焼けを見ました。",exampleHiragana:"はやおきしてあさやけをみました。"}
};
/* v187: alinhamento por blocos, preservando katakana e pontuação.
   Se uma leitura não puder ser alinhada com segurança, mostra o texto sem ruby,
   em vez de colocar furigana incorreto. */
function kotobaFurigana(text, reading){
 const original=String(text||""), raw=String(reading||"").trim();
 if(!raw||!/[㐀-鿿々]/u.test(original))return escapeHtml(original);
 const hira=s=>String(s).replace(/[ァ-ヶ]/g,ch=>String.fromCharCode(ch.charCodeAt(0)-96));
 const kanaOnly=s=>hira(s).replace(/[^ぁ-ゟー]/g,"");
 const target=kanaOnly(raw);
 const tokens=original.match(/[㐀-鿿々]+|[ぁ-ヿー]+|[^㐀-鿿々ぁ-ヿー]+/gu)||[];
 const lexicon=readingLexicon||(readingLexicon=makeReadingLexicon());
 const memo=new Map();
 function solve(i,pos){
  const key=i+"|"+pos;
  if(memo.has(key))return memo.get(key);
  if(i===tokens.length)return pos===target.length?{score:0,parts:[]}:null;
  const token=tokens[i],kanji=/^[㐀-鿿々]+$/u.test(token);
  let best=null;
  function consider(end,parts,score){
   const tail=solve(i+1,end);
   if(!tail)return;
   const candidate={score:score+tail.score,parts:[...parts,...tail.parts]};
   if(!best||candidate.score>best.score)best=candidate;
  }
  if(!kanji){
   const fixed=kanaOnly(token);
   if(target.startsWith(fixed,pos))consider(pos+fixed.length,[{token,reading:null}],0);
  }else{
   const known=kanaOnly(lexicon.get(token)||"");
   if(known&&target.startsWith(known,pos))consider(pos+known.length,[{token,reading:known}],100+token.length*12);
   // Split a kanji run only when every piece has an independently
   // attested reading. Never divide a reading by character count.
   function splitRun(offset,at,parts,score){
    if(offset===token.length){consider(at,parts,score);return}
    for(let end=token.length;end>offset;end--){
     const part=token.slice(offset,end);
     const value=kanaOnly(lexicon.get(part)||"");
     if(!value||!target.startsWith(value,at))continue;
     splitRun(end,at+value,[...parts,{token:part,reading:value}],score+8+part.length*4);
    }
   }
   if(token.length>1)splitRun(0,pos,[],0);
   // Unknown compounds stay together, avoiding scrambled ruby placement.
   const max=Math.min(target.length,pos+Math.max(16,token.length*8));
   for(let end=pos+1;end<=max;end++){
    const segment=target.slice(pos,end);
    consider(end,[{token,reading:segment}],-20-Math.abs(segment.length-token.length*2));
   }
  }
  memo.set(key,best);return best;
 }
 const aligned=solve(0,0);
 if(!aligned)return escapeHtml(original);
 return aligned.parts.map(p=>p.reading?'<ruby>'+escapeHtml(p.token)+'<rt>'+escapeHtml(p.reading)+'</rt></ruby>':escapeHtml(p.token)).join("");
}
function kotobaCapitalizeRomaji(value){return String(value||'').replace(/\p{L}/u,letter=>letter.toUpperCase());}
function kotobaCapitalizeTranslations(value){
 return String(value||"").replace(/(^|[,;\/]|\s+\|\s+)(\s*)(\p{L})/gu,(all,separator,spaces,letter)=>separator+spaces+letter.toLocaleUpperCase("pt-BR"));
}
function render(){
 if(!loaded){$("entries").innerHTML='<div class="panel empty">Carregando seu dicionário…</div>';return;}
 const q=M.searchText($("search").value),l=$("level").value,c=$("category").value,f=$("onlyFav").value;
 const list=($("sortDirection").value==='pt'?sortedPt:sortedJp).filter(w=>(!q||searchIndex.get(w.id)?.includes(q))&&(!l||w.level===l)&&(!c||w.category===c)&&(!f||w.fav)&&(dictionaryTab!=='favorites'||w.fav));
 $("count").textContent=words.length;$("favcount").textContent=words.filter(w=>w.fav).length;$("favoriteTabCount").textContent=words.filter(w=>w.fav).length;$("resultcount").textContent=list.length;$("entries").innerHTML=list.length?list.slice(0,window.kotobaVisibleLimitV200||10).map(w=>'<article class="entry"><button class="star-favorite" data-action="fav" data-id="'+escapeHtml(w.id)+'" aria-label="'+(w.fav?'Remover dos favoritos':'Adicionar aos favoritos')+'" title="'+(w.fav?'Remover dos favoritos':'Adicionar aos favoritos')+'" aria-pressed="'+!!w.fav+'">'+(w.fav?'★':'☆')+'</button>'+($('sortDirection').value==='pt'?'<h3>'+escapeHtml(kotobaCapitalizeTranslations(w.pt))+'</h3><div class="reading kotoba-word-furigana">'+kotobaFurigana(w.jp,w.kana)+' <span class="kotoba-romaji">'+escapeHtml(kotobaCapitalizeRomaji(w.romaji))+'</span></div>':'<h3 class="kotoba-word-furigana">'+kotobaFurigana(w.jp,w.kana)+'</h3><div class="reading kotoba-romaji">'+escapeHtml(kotobaCapitalizeRomaji(w.romaji))+'</div><div class="meaning">'+escapeHtml(kotobaCapitalizeTranslations(w.pt))+'</div>')+'<span class="tag"'+(w.jlptEstimated?' title="Nível estimado por heurística; não é classificação oficial"':'')+'>'+(w.level?escapeHtml(w.level)+(w.jlptEstimated?' ≈':''):'Sem nível')+'</span><span class="tag">'+escapeHtml(w.category)+'</span>'+(w.example?exampleMarkup(w):'')+'<div class="actions"><button class="alt" data-action="speak" data-id="'+escapeHtml(w.id)+'"><svg class="word-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.5 8.5a5 5 0 0 1 0 7"></path><path d="M19 5a10 10 0 0 1 0 14"></path></svg> Ouvir</button><button type="button" class="alt" data-copy-word><svg class="word-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"></rect><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"></path></svg> Copiar</button><button class="alt" data-action="edit" data-id="'+escapeHtml(w.id)+'"><svg class="word-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L9 17l-4 1 1-4Z"></path></svg> Editar</button><button class="alt" data-action="delete" data-id="'+escapeHtml(w.id)+'"><svg class="word-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M5 6l1 15h12l1-15"></path><path d="M10 10v7M14 10v7"></path></svg> Excluir</button></div></article>').join(""):'<div class="panel">'+(dictionaryTab==="favorites"?"Você ainda não favoritou nenhuma palavra. Toque na estrela ☆ de uma palavra para salvá-la aqui.":"Nenhuma palavra encontrada.")+"</div>";if(list.length>(window.kotobaVisibleLimitV200||10)){
 const more=document.createElement("button");
 more.type="button";more.id="kotobaMoreV200";
 more.textContent="Mostrar mais palavras";
 more.onclick=()=>{window.kotobaVisibleLimitV200=(window.kotobaVisibleLimitV200||10)+10;render()};
 $("entries").appendChild(more);
}for(const card of $("entries").querySelectorAll("article.entry")){const id=card.querySelector("button[data-id]")?.dataset.id,w=wordById.get(id);if(w){const src={"lista-comunitaria":"JLPT: correspondência exata em lista comunitária (não oficial)","manual":"JLPT definido manualmente","legado":"Classificação anterior, não verificada pela lista","ambiguo":"Nível ambíguo na lista comunitária","sem-referencia":"Sem correspondência validada"}[w.levelSource];if(src){const el=document.createElement("small");el.className="level-note";el.textContent=src;card.querySelector(".actions")?.before(el)}}}renderSingleReadingResults()}
function edit(w){$("editor").classList.remove("hidden");$("newWord").setAttribute("aria-expanded","true");$("editorTitle").textContent=w?"Editar palavra":"Nova palavra";$("editId").value=w?.id||"";["jp","kana","romaji","pt","example","exampleHiragana","translation"].forEach(k=>$(k).value=w?.[k]||"");$("catEdit").value=w?.category||"Substantivos";$("levelEdit").value=w?.level||"Sem nível";/* Mantém a posição atual da página ao abrir o formulário. */}
$("entries").addEventListener("click",e=>{const b=e.target.closest("button[data-action]");if(!b||!loaded)return;const w=wordById.get(b.dataset.id);if(!w)return;
 if(b.dataset.action==='speak')speak(w.jp);if(b.dataset.action==='fav')Store.applyChanges({['f:'+w.id]:!w.fav});if(b.dataset.action==='edit')edit(w);if(b.dataset.action==='delete'&&confirm('Excluir esta palavra? Você poderá recuperá-la por um backup anterior.'))Store.applyChanges({['w:'+w.id]:null},true);
});
$("searchToggle").onclick=()=>{const panel=$("searchPanel"),open=panel.classList.toggle("hidden")===false;$("searchToggle").setAttribute("aria-expanded",String(open));if(open){$("search").focus({preventScroll:true})}else{$("search").value="";$("level").value="";$("category").value="";$("onlyFav").value="";dictionaryTab="all";document.querySelectorAll("[data-dict-tab]").forEach(tab=>{tab.classList.remove("active");tab.setAttribute("aria-selected","false")});window.kotobaVisibleLimitV200=10;render()}};
$("newWord").onclick=()=>{if(!$("editor").classList.contains("hidden")){$("editor").classList.add("hidden");$("newWord").setAttribute("aria-expanded","false")}else{edit();$("newWord").setAttribute("aria-expanded","true")}};$("cancel").onclick=()=>{$("editor").classList.add("hidden");$("newWord").setAttribute("aria-expanded","false")};
$("wordForm").onsubmit=async e=>{
 e.preventDefault();if(!loaded)return;const old=wordById.get($("editId").value),id=old?.id||('w-'+(crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)));
 const input={id,jp:$("jp").value,kana:$("kana").value,romaji:$("romaji").value.trim()||kotobaKanaRomaji($("kana").value),pt:$("pt").value,example:$("example").value,exampleHiragana:$("exampleHiragana").value,translation:$("translation").value,category:$("catEdit").value,level:$("levelEdit").value,levelSource:old?.level=== $("levelEdit").value?old.levelSource:$("levelEdit").value==='Sem nível'?'':'manual'};
 const w=M.classify(input,jlpt);if(!w)return;const ok=await Store.applyChanges({['w:'+id]:{...w,fav:false}},true);if(ok){$("editor").classList.add("hidden");$("newWord").setAttribute('aria-expanded','false');notify('Palavra salva')}else notify('Falha ao salvar. Exporte um backup antes de sair.');
};
let searchTimer;
$("search").addEventListener('input',()=>{clearTimeout(searchTimer);window.kotobaVisibleLimitV200=10;searchTimer=setTimeout(render,90)});
['level','category','onlyFav'].forEach(id=>$(id).addEventListener('change',()=>{window.kotobaVisibleLimitV200=10;render()}));
/* Histórico de pesquisas local: somente buscas concluídas, sem gravar cada tecla */
const searchHistoryKey="kotoba_search_history_v1";
let searchHistory=[];
try{const stored=JSON.parse(localStorage.getItem(searchHistoryKey)||"[]");if(Array.isArray(stored))searchHistory=stored.filter(x=>typeof x==="string"&&x.trim()).slice(0,60)}catch{}
$("historyToggle").addEventListener("click",()=>{
 const panel=$("searchHistoryPanel");
 const isOpen=panel.classList.toggle("hidden")===false;
 $("historyToggle").setAttribute("aria-expanded",String(isOpen));
 if(isOpen)panel.scrollIntoView({behavior:"smooth",block:"nearest"});
});
function drawSearchHistory(){
 const wrap=$("searchHistoryItems");wrap.replaceChildren();
 $("clearSearchHistory").disabled=searchHistory.length===0;
 if(!searchHistory.length){const empty=document.createElement("p");empty.className="search-history-empty";empty.textContent="Nenhuma pesquisa recente. Pesquise uma palavra para começar.";wrap.append(empty);return}
 searchHistory.forEach(term=>{
  const button=document.createElement("button");button.type="button";button.className="search-history-chip";
  const icon=document.createElement("span");icon.setAttribute("aria-hidden","true");icon.textContent="↗";
  const label=document.createElement("span");label.textContent=term;
  button.append(icon,label);button.title="Pesquisar novamente: "+term;
  button.addEventListener("click",()=>{
   $("search").value=term;
   $("searchPanel").classList.remove("hidden");
   $("searchToggle").setAttribute("aria-expanded","true");
   dictionaryTab="all";
   document.querySelectorAll("[data-dict-tab]").forEach(tab=>{const active=tab.dataset.dictTab==="all";tab.classList.toggle("active",active);tab.setAttribute("aria-selected",String(active))});
   $("onlyFav").value="";
   render();rememberSearch(term);$("searchHistoryPanel").classList.add("hidden");$("historyToggle").setAttribute("aria-expanded","false");$("search").focus();
  });
  wrap.append(button);
 });
}
function rememberSearch(value){
 const term=value.trim().replace(/\s+/g," ").slice(0,100);
 if(!term)return;
 searchHistory=[term,...searchHistory.filter(x=>x.toLocaleLowerCase()!==term.toLocaleLowerCase())].slice(0,60);
 try{localStorage.setItem(searchHistoryKey,JSON.stringify(searchHistory))}catch{}
 drawSearchHistory();
}
let historyDebounce;
$("search").addEventListener("input",()=>{
 clearTimeout(historyDebounce);
 const value=$("search").value.trim();
 if(value.length>=2)historyDebounce=setTimeout(()=>rememberSearch(value),1200);
});
$("search").addEventListener("keydown",e=>{if(e.key==="Enter"){clearTimeout(historyDebounce);rememberSearch($("search").value)}});
$("search").addEventListener("blur",()=>{clearTimeout(historyDebounce);if($("search").value.trim().length>=2)rememberSearch($("search").value)});
$("clearSearchHistory").addEventListener("click",()=>{if(!searchHistory.length)return;if(!confirm("Apagar todo o histórico de pesquisas deste dispositivo?"))return;searchHistory=[];try{localStorage.removeItem(searchHistoryKey)}catch{}drawSearchHistory()});
drawSearchHistory();
function syncSearchDirection(){
 const reversed=$("sortDirection").value==="pt";
 $("directionFrom").textContent=reversed?"Português":"Japonês";
 $("directionTo").textContent=reversed?"Japonês":"Português";
 $("swapDirection").setAttribute("aria-label",reversed?"Trocar para japonês → português":"Trocar para português → japonês");
 $("search").setAttribute("lang",reversed?"pt-BR":"ja");
 $("search").placeholder=reversed?"Pesquisar em português ou japonês":"Pesquisar em japonês ou português";
}
$("swapDirection").addEventListener("click",()=>{
 $("sortDirection").value=$("sortDirection").value==="pt"?"jp":"pt";
 syncSearchDirection();render();
});
$("sortDirection").addEventListener("change",syncSearchDirection);
syncSearchDirection();
