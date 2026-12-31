function backupDocument(records=Store.records()){return{format:'kotoba-v258',exportedAt:new Date().toISOString(),catalogVersion:'v258',records:M.clone(records),words:M.materialize(catalog,records),writingProgress:M.progressFromRecords(records),history:searchHistory,theme:document.documentElement.dataset.theme}}
function downloadJSON(data,name){
 const contents=JSON.stringify(data,null,2);
 if(window.KotobaAndroid?.saveJson){window.KotobaAndroid.saveJson(name,contents);return}
 const blob=new Blob([contents],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
$('export').onclick=()=>{if(!loaded)return;downloadJSON(backupDocument(),'kotoba-backup-'+new Date().toISOString().slice(0,10)+'.json')};
$('recoverBackup').onclick=async()=>{const previous=await Store.snapshots();if(!previous.length){$('backupStatus').textContent='Nenhum ponto de recuperação anterior disponível. Exporte um backup completo.';return}downloadJSON(backupDocument(previous[0].state.records),'kotoba-recuperacao-'+new Date(previous[0].date).toISOString().slice(0,10)+'.json');$('backupStatus').textContent='Ponto anterior exportado. Nenhum dado atual foi alterado.'};
$('import').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 if(!loaded)return;
 try{
  const file=e.target.files?.[0];if(!file)return;const data=JSON.parse(await file.text());
  if(data?.format==='kotoba-v258'&&data.records&&typeof data.records==='object'&&!Array.isArray(data.records)){
   if(!Object.entries(data.records).every(([k,r])=>M.validRecord(k,r)))throw Error('Registros inválidos.');
   if(!confirm('Mesclar o backup? Os registros mais recentes prevalecem; um ponto de recuperação será guardado antes.'))return;
   const ok=await Store.merge(data.records,true);if(!ok)throw Error('Falha ao guardar a mesclagem.');
   if(Array.isArray(data.history)){searchHistory=[...new Set([...searchHistory,...data.history.filter(x=>typeof x==='string')])].slice(0,60);try{localStorage.setItem(searchHistoryKey,JSON.stringify(searchHistory))}catch{}drawSearchHistory();}
  }else if(Array.isArray(data)&&data.every(w=>M.cleanWord(w))){
   if(!confirm('Importar backup antigo? Palavras adicionais e favoritos serão recuperados sem substituir as alterações pessoais existentes.'))return;
   const changes=M.legacyChanges(data,catalog,jlpt),existing=Store.records(),protectedChanges={};let conflicting=0;
   for(const [k,v]of Object.entries(changes)){
    if(k.startsWith('w:')&&existing[k]&&JSON.stringify(existing[k].v)!==JSON.stringify(v)){
     const id='import-'+(crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2));protectedChanges['w:'+id]={...v,id};if(changes['f:'+k.slice(2)])protectedChanges['f:'+id]=true;conflicting++;
    }else if(!existing[k]||k.startsWith('f:'))protectedChanges[k]=v;
   }
   const ok=await Store.applyChanges(protectedChanges,true);if(!ok)throw Error('Falha ao guardar backup.');if(conflicting)notify(conflicting+' versões conflitantes foram preservadas como fichas adicionais.');
  }else throw Error('Formato não reconhecido.');
  $('backupStatus').textContent='Backup mesclado. Seus dados foram preservados.';
 }catch(err){$('backupStatus').textContent='Não foi possível importar: '+err.message}finally{e.target.value=''}
};
function setTheme(t){document.documentElement.dataset.theme=t;try{localStorage.setItem('kotoba_theme',t)}catch{}$('theme').textContent=t==='dark'?'☀':'☾'}
$('theme').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
setTheme(document.documentElement.dataset.theme||'dark');
init();
