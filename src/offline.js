(function(){
 const status=document.getElementById('offlineStatus'),detail=document.getElementById('offlineDetail');
 const native=!!window.KotobaAndroid,prepare=document.getElementById('offlinePrepare'),install=document.getElementById('installApp');let prompt=null,registration=null,checked=false;
 function show(msg,err=false){if(status){status.textContent=msg;status.dataset.state=err?'error':'ok'}if(detail)detail.textContent=msg}
 const timeout=(p,ms=12000)=>Promise.race([p,new Promise((_,reject)=>setTimeout(()=>reject(Error('tempo de preparação excedido')),ms))]);
 async function offlineStatus(worker){
  const channel=new MessageChannel();
  try{
   return await timeout(new Promise(resolve=>{
    channel.port1.onmessage=e=>resolve(e.data);
    worker.postMessage({type:'OFFLINE_STATUS'},[channel.port2]);
   }),5000);
  }finally{channel.port1.close()}
 }
 async function verify(){
  if(native){show('Offline pronto · arquivos no aplicativo');return}
  try{
   if(!('serviceWorker'in navigator)||!isSecureContext)throw Error('Abra por HTTPS ou localhost');
   show('Preparando arquivos offline…');registration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
   registration.update().catch(()=>{});
   const offer=()=>{if(!registration.waiting)return;show('Nova versão disponível');if(detail){const link=document.createElement('a');link.href='./atualizar.html';link.textContent=' Atualizar agora';detail.append(link)}};
   registration.addEventListener('updatefound',()=>{const incoming=registration.installing;incoming?.addEventListener('statechange',()=>{if(incoming.state==='installed')offer()})});
   const ready=await timeout(navigator.serviceWorker.ready,60000);
   const worker=ready.active;if(!worker)throw Error('Cache ainda incompleto');
   let result;
   try{result=await offlineStatus(worker)}
   catch(error){
    const pending=registration.installing||registration.waiting;
    if(pending){
     show('Atualizando os arquivos offline…');
     await timeout(new Promise((resolve,reject)=>{
      function onState(){
       if(!['activated','redundant'].includes(pending.state))return;
       pending.removeEventListener('statechange',onState);
       if(pending.state==='activated')resolve();
       else reject(Error('Falha na atualização. Verifique a conexão e tente novamente.'));
      }
      pending.addEventListener('statechange',onState);onState();
     }),90000);
    }
    if(!registration.active||registration.active===worker)throw error;
    result=await offlineStatus(registration.active);
   }
   if(!result?.ok)throw Error('Arquivos ainda incompletos. Atualize quando estiver conectado');
   checked=true;show(navigator.onLine?'Offline pronto':'Modo offline ativo');
   if(registration.waiting)offer();
  }catch(e){show('Offline: '+e.message,true)}
 }
 if(prepare)prepare.onclick=verify;
 if(install)install.onclick=async()=>{if(native){show('O aplicativo Android já está instalado');return}if(prompt){await prompt.prompt();prompt=null;return}show('No Chrome/Edge, abra o menu do navegador e escolha Instalar aplicativo ou Adicionar à tela inicial.')};
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e});
 window.addEventListener('offline',()=>show(checked?'Modo offline ativo':'Sem conexão; cache ainda não confirmado',!checked));
 window.addEventListener('online',verify);
 if(native)show('Offline pronto · Android');else verify();
})();
