(()=>{
 const practice=!!document.getElementById('pad');
 const links=document.querySelectorAll('[data-go]');
 const pages=['home','dictionary','study','interativo','account','backup','review','activities','grammar','quiz','order','missions'];
 function active(key){links.forEach(b=>{const yes=b.dataset.go===key;b.classList.toggle('active',yes);if(yes)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}
 function route(){
 if(practice){active('write');return}
 const raw=location.hash.slice(1)||'home';
 if(['write','writing'].includes(raw)){location.replace('./pratica.html');return}
 const key=raw==='dictionary'?'dict':raw,page=['fav','dict'].includes(key)?'dictionary':pages.includes(key)?key:'home';
 pages.forEach(p=>$(p).classList.toggle('hidden',p!==page));
 active(key==='backup'?'account':key);
 const player=document.querySelector('#interativo iframe');
 if(page==='interativo'){
  if(!player.hasAttribute('src')){
   const episode=new URLSearchParams(location.search).get('ep');
   player.src='./src/interativo/player.html'+(/^\d{1,3}$/.test(episode||'')?'?ep='+episode:'');
  }
 }else if(player.hasAttribute('src')){
  player.contentDocument?.querySelector('video')?.pause();
 }
 if(page==="dictionary"){
 $("searchPanel").classList.remove("hidden");$("searchToggle").setAttribute("aria-expanded","true");
 dictionaryTab=key==='fav'?'favorites':'all';
 $('onlyFav').value=key==='fav'?'yes':'';
 $('search').value='';$('category').value='';
 $('level').value=history.state?.level||'';
 document.querySelectorAll('[data-dict-tab]').forEach(b=>{b.classList.toggle('active',key==='fav');b.setAttribute('aria-selected',String(key==='fav'))});
 window.kotobaVisibleLimitV200=10;
 if(loaded)render();
 }
 window.Kotoba260?.route(page);window.scrollTo(0,0);
 }
 function visit(key,level=''){
 if(key==='write'){if(!practice)location.href='./pratica.html';return}
 if(practice){location.href='./index.html#'+key;return}
 history.pushState({level},'','#'+key);route()
 }
 links.forEach(b=>b.onclick=()=>visit(b.dataset.go));
 if(!practice){
 ['Iniciante','Básico','Intermediário','Avançado','Superior'].forEach((name,n)=>{
 const b=document.createElement('button'),lv='N'+(5-n);b.innerHTML=lv+'<small>'+name+'</small>';b.onclick=()=>visit('dict',lv);$('levels').append(b)
 });
 window.addEventListener('popstate',route);window.addEventListener('hashchange',route);
 }
 route();
})();
