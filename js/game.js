"use strict";
const $=id=>document.getElementById(id), app=$('app'), modal=$('modal');
const key='plouf.ultimate.'+location.pathname;
let scores=[],persistent=true;
try{scores=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(scores)) scores=[]}catch{persistent=false}
let index,level,items,r,selected,historyStack,moves,hints,gesture,page=0;
const accessKey='plouf.access.'+location.pathname;
let owner=false;
try{owner=localStorage.getItem(accessKey)==='active'}catch{}
function access(){
 popup(owner?'<h2>Accès personnel</h2><p>Tous les niveaux sont ouverts sur ce navigateur. Les records personnels sont séparés.</p><button class="primary" data-act="logout">Retour au mode normal</button><button data-act="close">Fermer</button>':
 '<h2>Accès personnel</h2><p>Entre ta clé privée pour ouvrir les 300 niveaux sur ce navigateur.</p><input aria-label="Clé personnelle" type="password" autocomplete="off" id="code" placeholder="Clé personnelle"><p role="status" id="status"></p><button class="primary" data-act="login">Activer</button><button data-act="close">Annuler</button>');
}
async function login(){
 const input=$('code'),status=$('status');
 try{
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input.value.trim().toLowerCase()));
 if(!input.isConnected)return;
 if(Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')!=='204095f113e75e84cfdf1e4a97652bcadf38bc37a2c7014183fd69fe7b958ad7'){
 status.textContent='Clé incorrecte';return;
 }
 owner=true;
 try{localStorage.setItem(accessKey,'active')}catch{persistent=false}
 modal.close();map(0);
 }catch{status.textContent='Ouvre le jeu en HTTPS pour activer la clé.'}
}
let personal=[];
try{personal=JSON.parse(localStorage.getItem(accessKey+'.ultimate')||'[]');if(!Array.isArray(personal))personal=[]}catch{}
let practice=[];try{practice=JSON.parse(localStorage.getItem(key+'.free'))||[]}catch{}
const records=()=>owner?personal:free?practice:scores;
const unlocked=()=>owner||free?LEVELS.length-1:Math.min(scores.length,LEVELS.length-1);
const stars=s=>s||0;
const control=(action,k,label,disabled=false)=>`<button class="tool" data-act="${action}" aria-label="${label}" ${disabled?'disabled':''}>${icon(k)}<small>${label}</small></button>`;
const bubbles=Array.from({length:26},(_,i)=>`<i style="left:${(i*47)%98}%;top:${(i*71)%100}%;width:${8+(i*31)%46}px"></i>`).join('');
let guidePiece=null,pilePage=0,free=false,report=null,cycle=null;
const chapters=LEVELS.filter((_,i)=>!(i%30)).map(l=>l.model);
const statsKey=()=>Club.statsKey();
function stats(){try{return JSON.parse(localStorage.getItem(statsKey()))||{}}catch{return {}}}
function choose(){
 popup('<h2>Les 10 chapitres</h2><div class="chapters">'+chapters.map((name,j)=>`<button data-act="jump" data-page="${j}" class="${j===page?'here':''}">${name}<small>${j*30+1} – ${j*30+30}</small></button>`).join('')+'</div>'+btn('close','Fermer'))
}
function map(p=owner||free?page:Math.floor(unlocked()/30)){
 level=null;page=p;guidePiece=report=null;showSample=false;
 const list=records(),pts=Array.from({length:30},(_,i)=>[10+20*(Math.floor(i/5)%2?4-i%5:i%5),8+16.8*Math.floor(i/5)]);
 const path=pts.map(pt=>pt.join(',')).join(' '),st=stats();
 app.innerHTML=`<section class="world">${bubbles}
 <header><button class="badge" data-act="stats">${icon('star')}${list.reduce((s,n)=>s+(n||0),0)} / 900</button>
 ${owner?btn('access','Personnel'):btn('mode',free?'Mode libre ▾':'Campagne ▾')}${control('help','help','Aide')}</header>
 <div class="brand"><h1>Plouf<span>!</span></h1><div>${duck}</div></div>
 <div class="social">${Club.links()}</div>
 <footer>${control('prev','back','Avant',!p)}<button data-act="choose" class="choose"><small>CHAPITRE ${p+1} / 10</small><strong>${chapters[p]} ▾</strong></button>${control('next','next','Après',p===9)}</footer>
 <div class="ocean"><svg class="trail" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${path}" fill="none" stroke="#068fb4" stroke-width="4" stroke-linejoin="round"/><polyline points="${path}" fill="none" stroke="#fff" stroke-dasharray="1 2"/></svg>
 ${pts.map(([x,y],j)=>{
 const id=page*30+j;
 return `<button data-level="${id}" aria-label="Niveau ${id+1}" class="node ${id===(free||owner?p*30:unlocked())?'now':''}" style="left:${x}%;top:${y}%" ${id>unlocked()?'disabled':''}>${id+1}${id>unlocked()?icon('lock'):''}<span>${icon('star').repeat(list[id]||0)}</span></button>`}).join('')}</div>
 <div class="short"><span>Accès libre</span>${[1,50,150,300].map(n=>btn('test'+n,n)).join('')}</div>
 <button class="primary" data-act="${owner||free||p*30<=unlocked()?'play':'mode'}">${!owner&&!free&&p*30>unlocked()?'Ouvrir en mode libre':'Jouer · Niveau '+(owner||free?30*p+1:unlocked()+1)}</button>
 ${persistent?'':'Sauvegarde locale indisponible'}</section>`
}
let busy=false,settings,attempts;
const placed=a=>a.pos||a.hand;

const tip=t=>{if($('info'))$('info').textContent=t};
const btn=(act,text,off=false)=>`<button data-act="${act}" ${off?'disabled':''}>${text}</button>`;
function popup(html){modal.innerHTML=html;modal.showModal();modal.scrollTop=0}
function start(n){
 if(!LEVELS[n]||n>unlocked())return;
 endTeach();angleIndex=scrollPile=0;draft=guidePiece=report=cycle=null;pilePage=0;index=n;level=LEVELS[n];items=inventory(level);r=hints=moves=attempts=0;selected=null;historyStack=[];showSample=false;
 settings={high:false,shelf:false,fold:n===0};
 for(const a of items){
  if(a.type==='X'||(n===0&&a.type==='E'&&!items.some(b=>b.type==='E'&&b.pos))){
   a.pos={...a.goal};a.rot=a.pos.rot
  }
  a.pose=n&&'BON'.includes(a.type)?1:native(a.type)
 }
 Object.assign(orbit,{yaw:.32,pitch:.87,zoom:1});
 buildMachine();
 groups.forEach((g,j)=>g.position.set(0,bases(settings)[j],-level.depth*.535));focus=0;teach=n===0;if(teach)timer=setTimeout(endTeach,3000);
 render()
}
function mini(a){return '<canvas width="160" height="128" data-thumb="'+a.type+'"></canvas>'}
let draft=null,angleIndex=0,teach=false,timer,scrollPile=0;
const poses=['Retourné','À l’endroit','Debout','Penché 45°'];
Object.assign(paths,{
 camera:'M2 7h5l2-3h6l2 3h5v13H2z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 posture:'M2 20h20M3 19L19 3M13 20q0-5-3-7M17 6l3 3',
 sink:'M3 13h18l-3 7H6zM6 13V6q0-5 5-3l3 3M12 8l4-4M16 9l2 2',
 trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 levels:'M3 6h18M3 12h18M3 18h18M8 4v4M16 10v4M9 16v4',
 drag:'M7 14V8a2 2 0 0 1 4 0v5-9a2 2 0 0 1 4 0v7l5 2-1 6-4 3H9l-6-7q0-3 4-1',
 rack:'M3 3h18v7H3zM3 14h18v7H3zM10 6h4m-4 11h4',
 check:'M4 13l5 5L21 5'
});
const keyBtn=(act,path,title,label='')=>`<button data-act="${act}" aria-label="${title}" title="${title}">${icon(path)}${label}</button>`;
function endTeach(){teach=false;clearTimeout(timer);$('learn')?.remove()}
function detail(a){
 const p=draft||a.pos||a;
 return TYPES[a.type][0]+' · '+poses[posture(a.type,p)]+' · '+p.rot*90+'°'
}
function render(){
 const pile=items.filter(a=>!placed(a)),a=selected;
 const byType=new Map();
 for(const v of pile){if(!byType.has(v.type))byType.set(v.type,[]);byType.get(v.type).push(v)}
 const cards=[...byType.values()].map(list=>{
  const v=list.includes(a)?a:list[0];
  return `<button class="dishCard ${a===v?'on':''}" data-item="${items.indexOf(v)}" aria-label="${TYPES[v.type][0]} × ${list.length}">${mini(v)}<b>${list.length}</b><span>${TYPES[v.type][0]}</span></button>`
 }).join('');
 const before=$('pile');if(before)scrollPile=before.scrollLeft;
 const tabs=level.racks.map((q,j)=>`<button data-rack="${j}" aria-pressed="${r===j}"><em></em>${['Bas','Haut','Tiroir 3'][j]}</button>`).join('');
 const error=draft?.error;
 const danger=a&&!showSample&&!guidePiece&&!error?contacts(level,settings,a.type,draft||a.pos,r)[0]:null;
 const message=danger?'⚠ Hélice '+danger.name+' · '+TYPES[a.type][0]:busy?'Lavage en cours…':showSample?'Solution de référence':guidePiece?'Indice · '+TYPES[guidePiece.type][0]:error?error+' · '+poses[draft.pose]+' · '+draft.rot*90+'°':a?.dirty?.split(' · ')[0]||(a?detail(a):pile.length?'Vaisselle à ranger':'Prêt pour le lavage');
 const sink=a&&trap(a.type);
 const tools=busy?'':showSample?btn('example','Reprendre'):guidePiece?btn('hint','Placer la pièce')+btn('cancel','Annuler'):a?
 keyBtn('rotate','rotate','Pivoter de 90°','Pivoter')+keyBtn('pose','posture','Changer de posture','Posture')+keyBtn(sink?'sink':'remove',sink?'sink':'trash',sink?'Lavage main':'Retirer',sink?'Évier':'Retirer'):
 report?btn('bilan','Bilan '+report.score.toFixed(1))+(items.some(v=>v.dirty)?btn('fault','Orange ›'):'')+btn('undo','Annuler',!historyStack.length):
 (items.some(v=>v.dirty)?btn('fault','Orange ›'):'')+
 (!r?btn('fold',settings.fold?'Relever les pics':'Rabattre les pics'):'')+
 (r===1&&level.chapter===5?btn('shelf',settings.shelf?'Replier':'Tablettes'):'')+
 (level.racks.length===3&&r!==2?btn('high',settings.high?'Baisser':'Monter'):'')+btn('undo','Annuler',!historyStack.length);
 app.innerHTML=`<section class="play">
 <header>${keyBtn('map','map','Carte')}<strong>Niv. ${index+1}</strong>${Club.trophy()}<div class="tabs">${tabs}</div></header>
 <div id="stage" class="view"><div class="float">${keyBtn('angle','camera','Changer de vue')}${keyBtn('guide','hint','Aide et indice')}</div>
 ${teach?`<div id="learn">${['drag','rotate','rack'].map((k,j)=>'<span>'+icon(k)+['Glisser','Pivoter','Changer de tiroir'][j]+'</span>').join('')}</div>`:''}</div>
 <div class="dock"><div class="status">${keyBtn('options','levels','Réglages du panier')}<span id="info" role="status" class="${error||danger?'warn':''}">${message}</span>
 ${a&&!guidePiece&&!showSample?keyBtn('cancel','remove','Désélectionner'):'<strong>'+items.filter(placed).length+' / '+items.length+'</strong>'}</div>
 <div class="commands ${a&&!guidePiece&&!showSample?'context':''}">${tools}</div>
 ${busy?'<div class="cycle"></div>':cards?'<div id="pile">'+cards+'</div>':btn('wash',error?'Corrige la position rouge':draft?'Pose la pièce verte':'Lancer le lavage',!!draft||showSample)}
 </div></section>`;
 if($('pile'))$('pile').scrollLeft=scrollPile;
 fitCanvas();sync();thumbnails()
}
function options(){
 popup('<h2>Panier et vue</h2><div class="opts">'+btn('fold',settings.fold?'Relever les picots':'Rabattre les picots')+
 (level.racks.length===3?btn('high',settings.high?'Baisser le haut':'Monter le haut'):'')+
 (level.chapter===5?btn('shelf',settings.shelf?'Replier les tablettes':'Ouvrir les tablettes'):'')+
 ['Vue ¾','Dessus','Profil','Face'].map((s,j)=>btn('cam'+j,s)).join('')+btn('zoomOut','Zoom −')+btn('zoomIn','Zoom +')+
 btn('undo','Annuler le geste',!historyStack.length)+btn('reset','Recommencer')+
 (report?btn('bilan','Bilan'):'')+(items.some(v=>v.dirty)?btn('fault','Orange ›'):'')+'</div>'+btn('close','Fermer'))
}
function remember(){
 guidePiece=report=null;
 historyStack.push({settings:{...settings},items:items.map(({obj,...a})=>({...a})),r});
 if(historyStack.length>180)historyStack.shift();
 moves++
}
function cargo(){
 const bin=items.find(a=>a.type==='X');
 for(const a of items)if(a.pos?.slot!=null){
  if(bin.pos&&posture('X',bin.pos)===0){
   a.pos={...socket(bin.pos,a.pos.slot),y:bin.pos.y||0};a.rot=a.pos.rot;a.r=bin.r
  }else a.pos=null
 }
}
function problem(a,p){
 const old=a.r;a.r=r;
 const err=invalid(level,items,a,p,settings);a.r=old;return err
}
function candidate(a,p){
 const q=seat(a.type,{...p,pose:posture(a.type,p)},r);
 delete q.error;
 q.error=problem(a,q);return q
}
function center(a,p){
 const q={x:0,z:0,y:0,rot:p.rot,pose:posture(a.type,p)};
 for(const [x,z] of [[0,0],[6,0],[-6,0],[0,6],[0,-6],[8,8],[-8,-8]]){
  const v=candidate(a,{...q,x,z});if(!v.error)return v
 }
 return candidate(a,q)
}
function select(a){
 guidePiece=null;selected=a;
 draft=a&&!a.pos?center(a,a):null;render()
}
function place(a,p){
 const q=candidate(a,p);
 selected=a;guidePiece=null;
 if(q.error){draft=q;render();return}
 remember();delete q.error;
 a.r=r;a.pos=q;a.rot=q.rot;a.pose=q.pose;a.dirty='';draft=null;
 if(a.type==='X')cargo();
 render()
}
function turn(a,tilt){
 endTeach();
 const p={...(draft||a.pos||a)};
 if(tilt){p.pose=(posture(a.type,p)+1)%4;delete p.slot}
 else p.rot=(p.rot+1)%4;
 if(a.pos){place(a,p);return}
 draft=candidate(a,p);render()
}
function change(k){
 const s={...settings,[k]:!settings[k]};
 for(const a of items)if(a.pos&&invalid(level,items,a,a.pos,s))return tip('Déplace d’abord · '+TYPES[a.type][0]);
 remember();settings=s;
 if(draft)draft=candidate(selected,draft);
 render()
}
function switchRack(j){
 endTeach();guidePiece=null;openRack(j);
 if(selected&&!showSample){
  const p=draft||selected.pos||selected;
  draft=selected.pos&&selected.r===j?null:center(selected,p)
 }
 render()
}
function hint(){
 draft=null;
 if(!guidePiece){
  const off=a=>trap(a.type)?!a.hand:!a.pos||a.r!==a.home||posture(a.type,a.pos)!==native(a.type)||['x','z','rot','y','slot'].some(k=>a.pos[k]!==a.goal[k]);
  const a=selected&&off(selected)?selected:items.find(v=>v.home===r&&off(v))||items.find(off);
  if(!a){render();return tip('Solution de référence en place · lance le lavage')}
  hints++;selected=guidePiece=a;openRack(a.home);render();
  return tip((trap(a.type)?'Évier':TYPES[a.type][0]+' · repère turquoise')+' · Placer libère la zone')
 }
 const a=guidePiece;remember();settings={...level.solution};a.r=a.home;openRack(a.r);
 const bin=items.find(v=>v.type==='X');
 if(a.type==='I'){bin.pos={...bin.goal};bin.r=bin.home;bin.rot=bin.pos.rot}
 a.hand=trap(a.type);a.pos=a.hand?null:{...a.goal};a.rot=a.goal.rot;a.pose=native(a.type);a.dirty='';
 const priority=[...new Set([a,bin,...items])];
 let removed=0;
 for(const v of priority)if(v.pos&&v.pos.slot==null&&invalid(level,priority.slice(0,priority.indexOf(v)),v,v.pos,settings)){v.pos=null;v.dirty='';removed++}
 for(const v of items)if(a.type==='I'&&v!==a&&v.pos?.slot===a.goal.slot)v.pos=null;
 cargo();selected=null;render();tip(removed?removed+' pièce(s) gênante(s) remise(s) en pile':'Indice appliqué')
}
function wash(){
 if(draft)return;
 const missing=items.find(a=>!placed(a));
 if(missing){openRack(missing.r);selected=missing;render();return tip('Reste à ranger · '+TYPES[missing.type][0])}
 pumpStart=performance.now();busy=true;guidePiece=selected=report=null;
 items.forEach(a=>a.dirty='');cycle=simulate(level,items,settings);
 tracks.fill(0);render();tip('Aspersion en cours…');
 setTimeout(()=>{
  cycle.reveal=true;items.forEach((v,i)=>v.dirty=cycle.errors[i]);sync();tip('En orange · les pièces à corriger')
 },1300);
 setTimeout(finish,3900)
}
function finish(){
 busy=false;attempts++;report=cycle;
 const {score,award}=report,st=stats();
 st.cycles=(st.cycles||0)+1;st.best??={};st.best[index]=Math.max(st.best[index]||0,score);
 if(award)records()[index]=Math.max(records()[index]||0,award);
 try{localStorage.setItem(statsKey(),JSON.stringify(st));localStorage.setItem(Club.recordKey(),JSON.stringify(records()))}catch{persistent=false}
 Club.sync();
 selected=items.find(a=>a.dirty)||null;openRack(selected?.r??r);render();bilan()
}
function reportText(row){
 if(!row.loss)return row.ok;
 const total=row.details.reduce((s,d)=>s+d[1],0);
 const text=row.details.map(([m,n])=>n+' × '+m);
 if(text.length<3)return text.join(' · ');
 return '<details><summary>'+total+' cas · voir le détail</summary>'+text.join('<br>')+'</details>'
}
function bilan(){
 const {score,award,lines}=report;
 popup(`<div class="grade" tabindex="-1" autofocus><small>NIVEAU ${index+1} · ${award?'VALIDÉ':'À REPRENDRE'}</small><h2>${score.toFixed(1)} <small>/ 10</small></h2><div class="stars">${icon('star').repeat(award)}${'<div>'+icon('star').repeat(3-award)+'</div>'}</div></div>
 <div class="report">${lines.map(row=>`<article class="${row.loss?'bad':''}"><b>${row.label}</b><strong>${row.loss?'−'+(row.loss/10).toFixed(1):'✓'}</strong><div>${reportText(row)}</div></article>`).join('')}</div>
 <small>1 ★ dès 6 · 2 ★ dès 8 · 3 ★ dès 9,5<br>${attempts} lavage(s) · ${hints} indice(s) · ${moves} actions</small>
 <button class="primary" data-act="adjust">Réajuster le rangement</button>
 ${award?btn(index===299?'leave':'advance',index===299?'Terminer':'Niveau suivant →'):''}${btn('leave','Carte')}`)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled||gesture||busy)return;
 if(b.dataset.level!=null)return start(+b.dataset.level);
 if(b.dataset.rack!=null){return switchRack(+b.dataset.rack)}
 const k=b.dataset.act;if(!k)return;
 if(k.startsWith('test')){if(!owner)free=true;return start(+k.slice(4)-1)}
 if(k==='login')return login();
 modal.close();const a=selected;
 if(!['angle','hint','guide','close','zoomIn','zoomOut','cam0','cam1','cam2','cam3'].includes(k))guidePiece=null;
 if(k==='angle'){angleIndex=(angleIndex+1)%4;return camera('cam'+angleIndex)}
 if(k.startsWith('cam')||k.startsWith('zoom'))return camera(k)
 if(k==='example'){draft=selected=guidePiece=null;showSample=!showSample;render();return}
 if(showSample){showSample=false;render();return}
 switch(k){
 case 'stats':{const st=stats();popup('<h2>Mes résultats</h2><p>'+records().filter(Boolean).length+' niveaux validés · '+records().filter(n=>n===3).length+' avec 3 étoiles</p><p>'+(st.cycles||0)+' cycles de lavage</p><p>'+Object.entries(st.best||{}).map(([i,v])=>'Niveau '+(+i+1)+' · '+v.toFixed(1)+'/10').join('<br>')+'</p>'+btn('close','Retour'));break}
 case 'mode':free=!free;map(page);break;
 case 'play':start(owner||free?30*page:unlocked());break;
 case 'guide':popup('<h2>Un coup de pouce ?</h2>'+btn('hint','Montrer un indice')+btn('example','Voir la solution')+btn('help','Comment jouer ?')+btn('close','Fermer'));break;
 case 'options':options();break;
 case 'cancel':select(null);break;
 case 'fault':{
 draft=null;const bad=items.filter(v=>v.dirty);selected=bad[(bad.indexOf(a)+1)%bad.length];openRack(selected.r);guidePiece=null;render();break
 }
 case 'adjust':tip(selected?selected.dirty.split(' · ')[0]:'Lavage terminé');break;
 case 'bilan':bilan();break;
 case 'logout':owner=false;try{localStorage.removeItem(accessKey)}catch{}map();break;
 case 'access':access();break;
 case 'choose':choose();break;
 case 'jump':map(+b.dataset.page);break;
 case 'prev':map(page-1);break;
 case 'next':map(page+1);break;
 case 'map':if(historyStack.length)return popup('<h2>Quitter ce rangement ?</h2><p>Seuls les niveaux terminés sont sauvegardés.</p>'+btn('leave','Quitter')+btn('close','Continuer'));
 case 'leave':map(Math.floor(index/30));break;
 case 'advance':start(index+1);break;
 case 'restart':start(index);break;
 case 'reset':popup('<h2>Vider les paniers ?</h2>'+btn('restart','Recommencer')+btn('close','Annuler'));break;
 case 'help':popup(`<h2>Les gestes</h2><p>Fais défiler la pile de côté. Glisse une pièce vers le panier, ou touche sa vignette puis l’emplacement choisi. Touche le fantôme vert pour confirmer.</p>
 <p>Touche une pièce posée pour la déplacer. Change d’étage avec la pièce sélectionnée, puis touche le panier pour la poser. La croix annule une tentative rouge et conserve la dernière pose valide.</p>
 <p>Pivoter tourne de 90°. Posture alterne ouverture en bas, en haut, sur la tranche et à 45°. Un obstacle colore la pièce en rouge. Déplace-la ou tourne-la à nouveau.</p>
 <p>Glisse le fond pour tourner la vue, pince pour zoomer. Les réglages près de la pile commandent les picots, la hauteur, les tablettes et les vues.</p>
 <p>En profil, les trois hélices restent visibles. Un anneau orange indique un risque au prochain lavage. Le passage au centre du panier bas peut laisser descendre un manche. Vise les jets et dégage la pastille. Bois, fonte et couteau japonais vont à l’évier. Une étoile dès 6, deux dès 8 et trois dès 9,5.</p>
 <p>Les raccourcis de la carte utilisent les records du mode libre.</p>${level?'':btn('access','Accès personnel')}${btn('close','Compris')}`);break;
case 'fold':case 'high':case 'shelf':change(k);break;
case 'wash':wash();break;
case 'hint':hint();break;
case 'undo':draft=guidePiece=report=null;({items,settings,r}=historyStack.pop());openRack(r);selected=null;render();break;
case 'sink':case 'remove':
 if(a.pos||k==='sink'){remember();a.pos=null;a.dirty='';a.hand=k==='sink';if(a.type==='X')cargo()}
 select(null);break;
case 'pose':turn(a,true);break;
case 'rotate':turn(a,false);break;
}
});
function pointer(e){
 const b=renderer.domElement.getBoundingClientRect();
 ray.setFromCamera(new T.Vector2((e.clientX-b.left)*2/b.width-1,1-(e.clientY-b.top)*2/b.height),cam)
}
function planePoint(e,h=0){
 pointer(e);const g=groups[r],t=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-g.position.y-h),V());
 return t?g.worldToLocal(t):null
}
function pick(e){
 pointer(e);
 for(const hit of ray.intersectObject(groups[r].load,true)){
  let node=hit.object;
  while(node&&!node.userData.item)node=node.parent;
  if(node)return {a:node.userData.item,point:hit.point}
 }
 const target=ray.intersectObject(groups[r],true).find(o=>o.object.userData.pin||o.object.userData.handle);
 return target?.object.userData||{}
}
function propose(a,e,g){
 const p=g.origin||draft||a.pos||a,pose=posture(a.type,p);
 const bin=items.find(v=>v.type==='X'&&v.r===r)?.pos;
 if(a.type==='I'&&pose===2&&bin&&posture('X',bin)===0){
  const q=planePoint(e,11+(bin.y||0));
  if(q&&Math.hypot(q.x-bin.x,q.z-bin.z)<8){
   let best=Infinity,slot;
   for(let i=0;i<6;i++){
    const s={...socket(bin,i),rot:p.rot,y:bin.y||0},d=Math.hypot(s.x-q.x,s.z-q.z);
    if(d<best&&!problem(a,s)){best=d;slot=s}
   }
   if(slot)return slot
  }
 }
 const t=planePoint(e,g.h);if(!t)return null;
 const x=snap(clip(t.x-g.dx,-level.width/2-2,level.width/2+2)),z=snap(clip(t.z-g.dz,-level.racks[r].depth/2-2,level.racks[r].depth/2+2));
 const v={x,z,y:0,rot:p.rot,pose};
 if(r===1&&settings.shelf&&level.chapter===5&&x>=level.width/2-8){
  const top={...v,y:10.25};
  if(!problem(a,top))return top
 }
 return v
}
function cleanup(g){
 previewArm=null;
 if(g.ghost)clearTree(g.ghost);
 if(g.a?.obj)g.a.obj.visible=true;
 if(draft&&selected?.obj)selected.obj.visible=true;
 draw()
}
function drag(e){
 const g=gesture,a=g.a,p=propose(a,e,g);
 if(!p){g.p=null;return}
 g.p=candidate(a,p);
 if(!g.ghost){
  unbatchLoad(groups[r]);
  if(draft&&selected!==a&&selected?.obj)selected.obj.visible=false;
  g.ghost=spawn(groups[r],a,g.p);
  if(a.obj)a.obj.visible=false
 }
 orient(g.ghost,a.type,g.p);paint(g.ghost,g.p.error);
 const risk=contacts(level,settings,a.type,g.p,r)[0];
 previewArm=risk?.id;
 tip(g.p.error||(risk?'⚠ Hélice '+risk.name:'')||'✓ '+TYPES[a.type][0]+' · '+poses[g.p.pose]);
 $('info').classList.toggle('warn',!!g.p.error||!!risk);draw()
}
const fingers=new Map();
app.addEventListener('pointerdown',e=>{
 if(!level||e.button!==0)return;
 const card=e.target.closest('[data-item]'),on=e.target.id==='machine';
 if(!on&&!card||card&&(busy||showSample))return;
 e.preventDefault();app.setPointerCapture(e.pointerId);
 fingers.set(e.pointerId,[e.clientX,e.clientY]);
 if(gesture){
  if(fingers.size===2){
   cleanup(gesture);
   const [[x,y],[u,v]]=[...fingers.values()];
   gesture={pinch:Math.hypot(x-u,y-v)||1,zoom:orbit.zoom}
  }
  return
 }
 const hit=on&&!showSample&&!busy?pick(e):{};
 const a=card?items[+card.dataset.item]:hit.a;
 const g=gesture={a,id:e.pointerId,x:e.clientX,y:e.clientY,yaw:orbit.yaw,pitch:orbit.pitch,hit,h:0,dx:0,dz:0,pull:tracks[r],card,scroll:$('pile')?.scrollLeft||0,washing:busy};
 if(on&&selected&&!hit.a&&!busy&&!showSample)g.target=propose(selected,e,g);
 if(guidePiece&&!card){g.a=null;g.hit={};return}
 if(a){
  g.origin=a===selected&&draft?draft:a.pos||a;
  if(hit.a){
   const t=groups[r].worldToLocal(hit.point.clone());
   g.h=t.y;g.dx=t.x-g.origin.x;g.dz=t.z-g.origin.z
  }
 }
});
app.addEventListener('pointermove',e=>{
 const g=gesture;if(!g||!fingers.has(e.pointerId))return;
 fingers.set(e.pointerId,[e.clientX,e.clientY]);
 if(g.pinch){
  if(fingers.size===2){
   const [[x,y],[u,v]]=[...fingers.values()];
   orbit.zoom=clip(g.zoom*Math.hypot(x-u,y-v)/g.pinch,.55,2.2);draw()
  }
  return
 }
 if(g.id!==e.pointerId)return;
 const x=e.clientX-g.x,y=e.clientY-g.y;
 if(!g.drag&&Math.hypot(x,y)>6){g.drag=true;g.pan=g.card&&Math.abs(x)>1.3*Math.abs(y);endTeach()}
 if(!g.drag)return;
 if(g.pan){$('pile').scrollLeft=g.scroll-x;return}
 if(g.a)drag(e);
 else if(g.hit.handle)tracks[r]=clip(g.pull+y/185,0,1);
 else {orbit.yaw=g.yaw-x*.011;orbit.pitch=clip(g.pitch+y*.009,.06,pi/2-.001)}
 draw()
});
app.addEventListener('pointerup',e=>{
 fingers.delete(e.pointerId);
 const g=gesture;if(!g)return;
 if(g.pinch){if(!fingers.size){gesture=null;if(!groups[r].instances)sync()}return}
 if(g.id!==e.pointerId)return;
 if(g.drag&&g.a&&!g.pan)drag(e);
 gesture=null;cleanup(g);
 if(g.pan||g.washing||busy||showSample||g.drag&&!g.a)return;
 if(g.drag){
  if(g.p&&e.clientY<$('stage').getBoundingClientRect().bottom)return place(g.a,g.p);
  return render()
 }
 if(g.card){endTeach();return select(g.a)}
 if(guidePiece){select(null);return}
 if(g.a===selected&&draft)return place(selected,draft);
 if(g.a&&!(g.a.type==='X'&&selected?.type==='I'&&draft))return select(g.a);
 if(g.hit.pin&&!selected)return change('fold');
 if(g.hit.handle&&!selected){tracks[r]=tracks[r]>.7?.18:1;draw();return}
 if(selected){
  const p=g.target||propose(selected,e,{h:0,dx:0,dz:0});if(p)return place(selected,p)
 }
 select(null)
});
function cancelPointer(e){
 fingers.delete(e.pointerId);
 if(gesture&&(gesture.id===e.pointerId||gesture.pinch&&!fingers.size)){
  cleanup(gesture);gesture=null;render()
 }
}
app.addEventListener('pointercancel',cancelPointer);
app.addEventListener('lostpointercapture',cancelPointer);
app.addEventListener('wheel',e=>{
 if(e.target.closest('#pile')){e.preventDefault();$('pile').scrollLeft+=e.deltaX||e.deltaY;return}if(e.target.id!=='machine')return;
 e.preventDefault();orbit.zoom=clip(orbit.zoom*Math.exp(-e.deltaY*.001),.55,2.2);draw()
},{passive:false});
function camera(k){
 if(k==='zoomIn'||k==='zoomOut')orbit.zoom=clip(orbit.zoom*(k==='zoomIn'?1.2:1/1.2),.55,2.2);
 else{
 angleIndex=+k.slice(-1);
 const [yaw,pitch]=[[.32,.87],[0,pi/2-.001],[pi/2,.16],[0,.13]][+k.slice(-1)];
 Object.assign(orbit,{yaw,pitch,zoom:1})
 }
 draw()
}
// Un navigateur tactile peut supprimer le clic synthétique juste après un glissement.
// Valider le bouton au relâchement et écarter l'éventuel clic de compatibilité.
let finger=null,ignoreClickUntil=0;
document.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'||!e.isPrimary)return;
 const b=e.target.closest('button:not([data-item])');
 finger=b?{b,x:e.clientX,y:e.clientY,id:e.pointerId}:null
},true);
document.addEventListener('pointercancel',()=>finger=null,true);
document.addEventListener('pointerup',e=>{
 if(!finger||finger.id!==e.pointerId)return;
 const {b,x,y}=finger;finger=null;
 if(!b.disabled&&b.isConnected&&Math.hypot(x-e.clientX,y-e.clientY)<12){
  ignoreClickUntil=performance.now()+450;b.click()
 }
},true);
document.addEventListener('click',e=>{
 if(e.detail>0&&performance.now()<ignoreClickUntil&&(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)){
  e.stopImmediatePropagation();e.preventDefault()
 }
},true);

if(!document.createElement('canvas').getContext('webgl2')){
 app.innerHTML='<section><h2>WebGL 2 requis</h2><p>Active l’accélération graphique ou ouvre ce jeu dans un navigateur récent compatible WebGL 2.</p></section>';
}else {Club.boot();map()}
