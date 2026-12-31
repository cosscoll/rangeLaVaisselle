// Couche de persistance. Les données de campagne restent compatibles avec la V6.
const Club=(()=>{
 const url=SUPABASE_URL.trim().replace(/\/+$/,''),token=SUPABASE_ANON_KEY.trim();
 const configured=!!(url&&token&&/^https:\/\//.test(url)&&!token.startsWith('sb_secret_'));
 const root='plouf7.'+location.pathname.replace(/index\.html$/,'')+'.',tenant=root+(configured?url:'demo')+'.';
 const read=(k,d=null)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
 function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{persistent=false;return false}}
 const demoList=()=>read(root+'users',[]);
 const accountKey=tenant+'account';
 let user=read(accountKey),sdk=null,online=false,starting=null,version=0,notice='',lock=false;
 let running=false,queued=false,retry=0,delay=4000;
 const signed=()=>user&&user.kind==='cloud';
 const friendly=/^[a-zA-Z0-9_]{3,18}$/;
 const validName=n=>friendly.test(n)?n:'Joueur';
 const ns=u=>u?(u.kind==='local'?root:tenant)+u.kind+'.'+u.id+'.save':key;
 const access=u=>u?ns(u)+'.owner':accessKey+'.ultimate';
 const sk=(u,m)=>ns(u)+({c:'.campaign',f:'.free',o:'.owner'})[m]+'.stats';
 const rk=(u,m)=>m==='o'?access(u):ns(u)+(m==='f'?'.free':'');
 const mode=()=>owner?'o':free?'f':'c';
 const modes=['c','f','o'];
 function snapshot(u){
  const payload={};
  for(const m of modes){
   const b=read(sk(u,m),{}).best||{},arr=read(rk(u,m),[]);
   for(let i=0;i<300;i++){
    const floor=[0,6,8,9.5][arr[i]||0]||0;
    if(!floor&&b[i]==null)continue;
    const value=Math.max(floor,Number(b[i])||0);
    if(value<=10)payload[m+(i+1)]=Math.round(value*10)/10
   }
  }
  return payload
 }
 function load(){
  scores=read(rk(user,'c'),[]);practice=read(rk(user,'f'),[]);personal=read(rk(user,'o'),[]);
 }
 function merge(u,incoming){
  const best=snapshot(u);
  for(const [k,v] of Object.entries(incoming))best[k]=Math.max(best[k]??0,v);
  let ok=true;
  for(const m of modes){
   const st=read(sk(u,m),{}),arr=[];st.best={};
   for(let i=0;i<300;i++){
    const n=best[m+(i+1)];if(n==null)continue;
    st.best[i]=n;if(n>=6)arr[i]=thresholds(n)
   }
   if(!save(sk(u,m),st)||!save(rk(u,m),arr))ok=false
  }
  if(u===user)load();return ok
 }
 function transfer(){
  if(!user)return;
  const guest=snapshot(null);
  if(!Object.keys(guest).length)return;
  if(merge(user,guest)){
   for(const m of modes){save(sk(null,m),{});save(rk(null,m),[])}
   notice='Progression invitée transférée.'
  }
 }
 function activate(u,move=false){
  version++;user=u;save(accountKey,u);notice='';load();
  if(move)transfer();
  if(!level)map();
 }
 function summary(best){
  let level_max=0,stars=0,sum=0,n=0;
  for(const [k,v] of Object.entries(best)){
   if(k[0]!=='c'||v<6)continue;
   level_max=Math.max(level_max,+k.slice(1));stars+=thresholds(v);sum+=v;n++
  }
  return {level_max,stars,average:n?+(sum/n).toFixed(3):0}
 }
 function demo(){
  const names=['Jade','Milo','Nina','Hugo','Lou','Sacha','Alix','Lina','Tom','Noa'];
  const rows=Array.from({length:64},(_,i)=>{
   const level_max=1+((63-i)*47%300);
   return {level_max,nickname:names[i%10]+' · '+(100+i),stars:level_max+Math.floor(level_max*(i%11)/5),average:6.1+(i%13)*.3,mine:false}
  });
  const accounts=demoList().map(u=>({kind:'local',id:u.id,nickname:u.nickname}));
  if(!user||signed())accounts.push(user);
  for(const u of accounts)rows.push({...summary(snapshot(u)),nickname:u?validName(u.nickname):'Invité',mine:u?.id===user?.id});
  return rows.sort((a,b)=>b.level_max-a.level_max||b.stars-a.stars||b.average-a.average||a.nickname.localeCompare(b.nickname)).map((row,i)=>({...row,position:i+1}))
 }
 const remote=()=>online&&navigator.onLine&&(!user||signed());
 function redraw(){if(!level&&$('app').querySelector('.world'))map(page)}
 function later(){
  clearTimeout(retry);
  if(!configured||!navigator.onLine||user?.kind==='local')return;
  retry=setTimeout(()=>{if(signed()&&sdk)sync();else init()},delay);
  delay=Math.min(120000,delay*2)
 }
 async function sync(){
  if(!signed()||!sdk||!navigator.onLine)return;
  if(running){queued=true;return}
  running=true;
  const u=user,stamp=version;
  try{
   const {data:session}=await sdk.auth.getSession();
   if(session?.session?.user.id!==u.id){
    if(stamp===version){online=false;notice='Session expirée. Reconnecte-toi pour synchroniser.'}
    return
   }
   if(stamp!==version)return;
   const {data,error}=await sdk.rpc('plouf_sync',{payload:snapshot(u)});
   if(stamp!==version)return;
   if(error||!data?.[0])throw Error();
   const row=data[0];u.nickname=validName(row.nickname);
   if(!merge(u,row.best))throw Error();
   save(accountKey,u);online=true;delay=4000;clearTimeout(retry);
   if(notice.startsWith('Synchronisation'))notice='';
   if(!level&&!modal.open)map()
  }catch{
   if(stamp===version){online=false;notice='Synchronisation en attente. Records conservés ici.';later()}
  }finally{running=false;if(queued){queued=false;sync()}}
 }
 function sdkLoad(){
  if(window.supabase)return Promise.resolve();
  return new Promise((ok,no)=>{
   const node=document.createElement('script');
   const timeout=setTimeout(()=>{node.remove();no(Error())},9000);
   node.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js';
   node.onload=()=>{clearTimeout(timeout);ok()};node.onerror=()=>{clearTimeout(timeout);node.remove();no(Error())};
   document.head.append(node)
  })
 }
 async function init(){
  if(!configured||!navigator.onLine||user?.kind==='local')return;
  if(starting)return starting;
  starting=(async()=>{
   try{
    await sdkLoad();
    if(!sdk)sdk=window.supabase.createClient(url,token,{auth:{storageKey:tenant+'auth',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true},global:{fetch:(input,opt={})=>fetch(input,{...opt,signal:opt.signal||AbortSignal.timeout(14000)})}});
    const {data,error}=await sdk.auth.getSession();if(error)throw error;
    if(data.session){
     const u=data.session.user;
     if(!signed()||user.id!==u.id)await identify(u);
     else await sync()
    }else if(signed()){online=false;notice='Session expirée. Reconnecte-toi pour synchroniser.'}
    else{
     const probe=await sdk.rpc('plouf_available',{candidate:'Plouf'});
     if(probe.error)throw probe.error;
     online=true;delay=4000
    }
   }catch{online=false;later()}finally{starting=null;redraw()}
  })();return starting
 }
 async function identify(u,newAccount=false){
  const pending=read(tenant+'pending');
  const move=newAccount||!!(pending&&pending===u.id);
  activate({id:u.id,kind:'cloud',nickname:validName(u.user_metadata?.nickname||'')},move);
  if(move)save(tenant+'pending',null);
  await sync()
 }
 async function digest(password,salt){
  if(!crypto.subtle)throw Error('Ouvre le fichier dans Chrome ou utilise HTTPS.');
  const enc=new TextEncoder(),raw=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
  const out=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:600000},raw,256);
  return Array.from(new Uint8Array(out)).join('.')
 }
 async function localAuth(create,nickname,email,password){
  const list=demoList();let u=list.find(a=>a.email===email);
  if(create){
   if(u||list.some(a=>a.nickname.toLowerCase()===nickname.toLowerCase()))throw Error('Pseudo ou e-mail déjà utilisé sur cet appareil.');
   const id=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
   u={id,nickname,email,verifier:await digest(password,id)};
   if(!save(root+'users',[...list,u]))throw Error('Le stockage local est désactivé.')
  }else if(!u||await digest(password,u.id)!==u.verifier)throw Error('Identifiants locaux incorrects.');
  activate({kind:'local',id:u.id,nickname:u.nickname},create)
 }
 async function cloudAuth(create,nickname,email,password){
  if(!sdk||!navigator.onLine)throw Error('Réseau indisponible. Réessaie une fois connecté.');
  if(create){
   const check=await sdk.rpc('plouf_available',{candidate:nickname});
   if(check.error)throw Error('Vérification indisponible. Vérifie la configuration Supabase.');
   if(!check.data)throw Error('Ce pseudo est déjà pris.');
  }
  const {data,error}=create?await sdk.auth.signUp({email,password,options:{data:{nickname},emailRedirectTo:location.origin+location.pathname}}):await sdk.auth.signInWithPassword({email,password});
  if(error)throw Error(error.code==='email_not_confirmed'?'Confirme ton e-mail, puis reconnecte-toi.':error.status===429?'Trop de tentatives. Réessaie plus tard.':create?'Inscription refusée. Vérifie ton adresse, le pseudo et le mot de passe.':'Connexion impossible. Vérifie tes identifiants.');
  if(!data.session){
   if(data.user?.id&&data.user.identities?.length)save(tenant+'pending',data.user.id);
   return 'Consulte tes e-mails pour confirmer ton compte. Reviens sur ce navigateur pour transférer tes records.'
  }
  await identify(data.user,create)
 }
 // L'interface n'insère que des pseudos validés et des valeurs numériques.
 const cup='<svg class="cup" aria-hidden="true" viewBox="0 0 24 24"><g stroke="#97570c" stroke-width="1.5" stroke-linejoin="round"><path fill="none" d="M7 5H2Q2 12 9 12M17 5h5q0 7-7 7"/><path fill="#ffc738" d="M6 3H18V7Q18 14 13 15V19H17V22H7V19H11V15Q6 14 6 7Z"/></g><path fill="#fff9cd" d="m12 5 1 2.2 2.4.4-1.8 1.7.5 2.4-2.1-1.1-2.1 1.1.5-2.4-1.8-1.7 2.4-.4z"/></svg>';
 const medal=n=>n>3?n:'<span class="medal m'+n+'" aria-label="'+n+(n===1?'er':'e')+'">'+n+'</span>';
 const action=(id,label,cls='')=>`<button type="button" class="${cls}" data-club="${id}">${label}</button>`;
 const close=()=>action('close','×','clubClose');
 function panel(title,body,kind=''){
  popup(`<div class="club ${kind}"><div class="clubHead"><h2>${title}</h2>${close()}</div>${body}</div>`)
 }
 const status=()=>remote()?'Supabase · en ligne':signed()?'Hors ligne · synchronisation en attente':configured?'Démo locale · cloud indisponible':'Démo locale · cet appareil';
 function account(){
  const m=summary(snapshot(user));
  const pending=signed()&&!online;
  panel(user?validName(user.nickname):'Mon compte',`
   <div class="chip">${status()}</div>
   <div class="numbers"><div><b>${m.level_max}</b> Niv. validé</div><div><b>${m.stars} ★</b> Étoiles</div><div><b>${m.average.toFixed(1)}</b> Moy. /10</div></div>
   <p>${notice||(!user?'Tu joues en invité. Crée un compte pour reprendre tes records.':signed()?'La campagne détermine ton rang. Les essais libres restent séparés.':'Compte de démonstration disponible uniquement sur cet appareil.')}</p>
   ${!persistent?'<p role="alert">Stockage local indisponible</p>':''}
   ${!user?action('signup','Créer mon compte','primary')+action('signin','Connexion','wide')+action('close','Continuer en invité','link'):
    (Object.keys(snapshot(null)).length?action('import','Importer ma progression invitée','wide'):'')+
    (pending?action('retry','Réessayer la synchronisation','wide')+action('reconnect','Renouveler la session','wide'):'')+
    action('board',cup+'Classement','wide')+action('signout','Déconnexion','link')}
   ${configured&&!user&&!online?action('retry','Réessayer Supabase','wide'):''}`)
 }
 function form(create,force=false){
  const cloud=force||remote();
  panel(create?'Inscription':'Connexion',`<div class="chip">${cloud?'Compte Supabase':'Compte de démo local'}</div>
   <form id="member" data-create="${+create}" data-cloud="${+cloud}">
   ${create?'<label>Pseudo<input name="nick" autocomplete="nickname" minlength="3" maxlength="18" pattern="[A-Za-z0-9_]{3,18}" required placeholder="3 à 18 lettres, chiffres ou _"></label>':''}
   <label>E-mail<input type="email" name="email" autocomplete="email" required placeholder="nom@exemple.fr" maxlength="254"></label>
   <label>Mot de passe<input type="password" name="password" required autocomplete="${create?'new':'current'}-password" minlength="8" maxlength="128" placeholder="8 caractères minimum"></label>
   <p>${cloud?'Ton pseudo et tes résultats de campagne seront publics.':'Démo sur cet appareil. Utilise un e-mail fictif et un mot de passe de test.'}</p>
   <div id="clubError" role="alert"></div>
   <button type="submit" class="primary">${create?'Créer mon compte':'Me connecter'}</button>
   ${force?'':action(create?'signin':'signup',create?'Déjà inscrit ? Connexion':'Créer mon compte','link')}
   </form>`)
 }
 async function board(){
  if(starting&&!user)await starting;
  const live=remote();
  panel('Classement','<p>Chargement…</p>','board');
  const current=modal.firstChild;
  let rows,world=false;
  if(live)try{
   if(signed())await sync();
   const res=await sdk.rpc('plouf_board');if(res.error||!Array.isArray(res.data))throw Error();
   rows=res.data;world=true
  }catch{online=false;later()}
  if(!modal.open||current!==modal.firstChild)return;
  if(!world)rows=demo();
  const me=rows.find(v=>v.mine),rank=v=>+v.position;
  const table=rows.filter(v=>rank(v)<=50).map(v=>`<tr class="${v.mine?'mine':''}"><td>${medal(rank(v))}</td>
   <td>${world?validName(v.nickname):v.nickname}</td><td>${+v.level_max}</td><td>${+v.stars}</td><td>${Number(v.average).toFixed(1)}</td></tr>`).join('');
  panel(cup+'Classement',`
   <div class="chip">${world?'Monde · Supabase':'Démonstration · joueurs fictifs'}</div>
   <p>Top 50 · Campagne</p>
   <div class="boardList"><table><thead><tr><th>Rang</th><th>Pseudo</th><th>Niv.</th><th>★</th><th>/10</th></tr></thead><tbody>${table}</tbody></table>
   ${!rows.length?'<p>Aucun joueur inscrit.</p>':''}</div>
   <div class="mineBar">${me?'Toi · #'+rank(me)+' · Niv. '+(+me.level_max)+' · '+(+me.stars)+' ★ · '+Number(me.average).toFixed(1)+'/10':'Connecte-toi pour apparaître ici.'}</div>`,'board')
 }
 async function submit(e){
  if(e.target.id!=='member')return;e.preventDefault();if(lock)return;
  const f=e.target,data=new FormData(f),create=f.dataset.create==='1',cloud=f.dataset.cloud==='1';
  const email=data.get('email').trim().toLowerCase(),pass=data.get('password'),nick=(data.get('nick')||'').trim();
  if(create&&!friendly.test(nick))return;
  const error=$('clubError');error.textContent='En cours…';lock=true;
  const b=f.querySelector('[type=submit]');b.disabled=true;
  try{
   const msg=await (cloud?cloudAuth:localAuth)(create,nick,email,pass);
   if(!f.isConnected)return;
   if(msg){error.textContent=msg;f.reset()}else account()
  }catch(err){error.textContent=err.message||'Réessaie dans un instant.'}
  finally{lock=false;b.disabled=false}
 }
 async function click(e){
  const el=e.target.closest('[data-club]');if(!el||lock||busy||gesture)return;
  e.stopPropagation();
  switch(el.dataset.club){
   case 'close':modal.close();modal.innerHTML='';return;
   case 'member':
    if(starting&&!user){
     panel('Mon compte','<p>Connexion à Supabase…</p>');const origin=modal.firstChild;
     await starting;if(!modal.open||origin!==modal.firstChild)return
    }
    account();return;
   case 'signup':form(true);return;
   case 'signin':form(false);return;
   case 'reconnect':form(false,true);return;
   case 'board':await board();return;
   case 'import':transfer();await sync();account();return;
   case 'retry':await init();account();return;
   case 'signout':
    lock=true;
    try{
     if(signed()&&sdk){try{await sdk.auth.signOut({scope:'local'})}catch{}}
     if(signed())try{localStorage.removeItem(tenant+'auth')}catch{}
     clearTimeout(retry);activate(null);free=false;map();modal.close();
     if(configured)init()
    }finally{lock=false}
  }
 }
 function boot(){
  if(user)load();
  modal.addEventListener('submit',submit);
  document.addEventListener('click',click);
  window.addEventListener('offline',()=>{online=false;redraw()});
  window.addEventListener('online',init);
  window.addEventListener('focus',()=>{if(configured&&!level&&!modal.open)init()});
  if(configured)init()
 }
 return {boot,load,sync,statsKey:()=>sk(user,mode()),recordKey:()=>rk(user,mode()),summary,snapshot,board,
  links:()=>action('member',user?validName(user.nickname):'Compte','memberBtn')+action('board',cup+'Classement','boardBtn'),
  trophy:()=>`<button class="trophyBtn" data-club="board" aria-label="Classement" title="Classement">${cup}</button>`}
})();
