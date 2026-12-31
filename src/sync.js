/* Optional Supabase synchronization. Password is used only for the explicit
   Auth request, never stored. Session tokens stay in this browser tab. */
(function(){
 const $=id=>document.getElementById(id);if(!$('syncNow'))return;
 const sessionKey='kotoba_v258_sync_session',configKey='kotoba_v258_sync_config';let session=null,config=null,busy=false,generation=0;
 const say=s=>$('syncStatus').textContent=s;
 function read(storage,key){try{return JSON.parse(storage.getItem(key)||'null')}catch{return null}}
 function safeConfig(input){
  const url=new URL(input.url);if(url.protocol!=='https:'||!/^([a-z0-9-]+)\.supabase\.co$/i.test(url.hostname)||url.pathname!=='/'||url.port||url.search||url.hash||url.username||url.password)throw Error('Informe a URL HTTPS do projeto Supabase (https://projeto.supabase.co).');
  const key=String(input.key||'').trim();if(key.startsWith('sb_secret_'))throw Error('Use exclusivamente uma chave pública.');
  if(!key.startsWith('sb_publishable_')){
   try{const role=JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role;if(role!=='anon')throw Error()}catch{throw Error('Chave inválida. Use publishable ou anon; nunca service_role.')}
  }
  return{url:url.origin,key}
 }
 function display(){const signed=!!session?.access_token;$('syncNow').disabled=!signed||busy;$('syncLogout').classList.toggle('hidden',!signed);$('syncLogin').disabled=signed||busy;$('syncSignup').disabled=signed||busy;for(const id of ['syncUrl','syncKey','syncEmail','syncPassword'])$(id).disabled=signed||busy;}
 function saveSession(s){session=s;try{if(s)sessionStorage.setItem(sessionKey,JSON.stringify(s));else sessionStorage.removeItem(sessionKey)}catch{}display()}
 function authSession(data){return{access_token:data.access_token,refresh_token:data.refresh_token,expires_at:Number(data.expires_at)||Math.floor(Date.now()/1000)+Number(data.expires_in||3600),email:data.user?.email||session?.email||''}}
 async function request(path,{body,token,method='POST',cfg=config}={}){
  if(!cfg)throw Error('Configure o Supabase.');const response=await fetch(cfg.url+path,{method,headers:{apikey:cfg.key,Accept:'application/json','Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
  const text=await response.text();let data=null;try{data=JSON.parse(text)}catch{}
  if(!response.ok){const msg=data?.msg||data?.message||data?.error_description||data?.error||('HTTP '+response.status);throw Error(typeof msg==='string'?msg:'Erro de sincronização')}
  return data
 }
 async function auth(signup){
  if(busy)return;let password=$('syncPassword').value;
  try{
   busy=true;display();config=safeConfig({url:$('syncUrl').value.trim(),key:$('syncKey').value});
   const email=$('syncEmail').value.trim();if(!email||!password)throw Error('Informe e-mail e senha.');
   if(signup&&!confirm('Criar uma conta no seu projeto Supabase? A senha será enviada somente ao serviço de autenticação.'))return;
   try{localStorage.setItem(configKey,JSON.stringify(config))}catch{}
   say(signup?'Criando conta…':'Entrando…');
   const data=await request(signup?'/auth/v1/signup':'/auth/v1/token?grant_type=password',{body:{email,password}});
   if(data?.access_token){saveSession(authSession(data));say('Conectado como '+(session.email||email)+'. Pressione Sincronizar agora para enviar/receber dados.')}else say('Conta solicitada. Confirme seu e-mail e depois entre com a mesma conta.');
  }catch(err){say('Não foi possível conectar: '+err.message)}finally{password='';$('syncPassword').value='';busy=false;display()}
 }
 async function token(){if(!session)throw Error('Entre na sua conta.');if(!session.expires_at||session.expires_at<=Math.floor(Date.now()/1000)+60){const data=await request('/auth/v1/token?grant_type=refresh_token',{body:{refresh_token:session.refresh_token}});saveSession(authSession(data))}return session.access_token}
 async function sync(){
  if(busy||!session)return;const run=++generation;
  try{
   busy=true;display();say('Preparando dados locais…');await Store.ready;await Store.flush();
   if(!loaded)throw Error('Aguarde o catálogo e a migração local.');
   if(!navigator.onLine)throw Error('Sem conexão. Os dados continuam salvos no aparelho.');
   if(!confirm('Mesclar seus dados pessoais com esta conta Supabase? As alterações mais recentes de cada registro prevalecem.'))return;
   const access=await token(),entries=Object.entries(Store.records());
   for(let i=0;i<entries.length;i+=300){
    say('Sincronizando '+Math.min(i+300,entries.length)+' de '+entries.length+' registros…');
    await request('/rest/v1/rpc/kotoba_merge_v258',{token:access,body:{p_records:Object.fromEntries(entries.slice(i,i+300)),p_return:false}});
   }
   const records=await request('/rest/v1/rpc/kotoba_merge_v258',{token:access,body:{p_records:{},p_return:true}});
   if(run!==generation)return;
   if(!records||typeof records!=='object'||Array.isArray(records)||!Object.entries(records).every(([k,r])=>M.validRecord(k,r)))throw Error('Resposta inválida do servidor. Verifique o script SQL.');
   const ok=await Store.merge(records,true);
   say(ok?'Sincronização concluída em '+new Date().toLocaleString('pt-BR')+'.':'Dados recebidos, mas o aparelho não conseguiu persistir. Exporte um backup.');
  }catch(err){say('Sincronização não concluída: '+err.message+' Os dados locais permanecem disponíveis.')}finally{busy=false;display()}
 }
 $('syncLogin').onclick=()=>auth(false);$('syncSignup').onclick=()=>auth(true);$('syncNow').onclick=sync;
 $('syncLogout').onclick=async()=>{generation++;const previous=session;saveSession(null);try{if(previous?.access_token)await request('/auth/v1/logout',{token:previous.access_token})}catch{}say('Desconectado. Dados locais preservados.');display()};
 try{const saved=read(localStorage,configKey);if(saved){config=safeConfig(saved);$('syncUrl').value=config.url;$('syncKey').value=config.key;const s=read(sessionStorage,sessionKey);if(s?.access_token&&s.refresh_token){session=s;$('syncEmail').value=s.email||'';say('Conectado nesta aba. Pressione Sincronizar agora.')}}}catch{saveSession(null)}
 // Supabase email confirmation can return an access-token fragment. Clear it;
 // the user signs in normally afterwards. Never expose a token in navigation.
 if(location.hash.includes('access_token='))history.replaceState(null,'','#account');
 display();
})();
