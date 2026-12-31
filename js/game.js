"use strict";
const $=id=>document.getElementById(id), app=$('app'), modal=$('modal');
const key='plouf.v2.'+location.pathname;
let scores=[],persistent=true;
try{scores=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(scores)) scores=[]}catch{persistent=false}
// Conserver les accès de la V1, sans attribuer ses étoiles aux nouveaux puzzles.
try{
 const old=JSON.parse(localStorage.getItem('plouf.v1.'+location.pathname)||'[]');
 if(Array.isArray(old)&&old.length){
  if(!scores.length)scores[0]=old[0];
  while(scores.length<Math.min(15,old.length))scores.push(0);
 }
}catch{}
const chapters=["Premier bain", "Petits espaces", "Les marmites", "En équilibre", "Double service", "Côté cuisine", "À table !", "Le grand dîner", "Trois étages", "La brigade", "Les casseroles", "Sur mesure", "Service du soir", "La grande tablée", "Beau dressage", "Jour de fête", "Cuisine pro", "À plein régime", "Le banquet", "Coup de feu", "Sans marge", "Au millimètre", "Haute précision", "Dernier service"];
const chapterTitle=i=>chapters[i]||'Service '+(i+1);
function choose(){
 const n=Math.ceil(LEVELS.length/5);
 popup(`<h2>Les parcours</h2><div class="chapters">${Array.from({length:n},(_,j)=>
 `<button data-act="jump" data-page="${j}" class="${j===page?'here':''}"><span>${chapterTitle(j)}</span><small>${5*j+1} – ${Math.min(LEVELS.length,5*j+5)} ${j*5>unlocked()?'· 🔒':j===Math.floor(unlocked()/5)&&scores.length<LEVELS.length?'· En cours':''}</small></button>`).join('')}</div><button data-act="close">Fermer</button>`);
 modal.querySelector('.here').scrollIntoView({block:'nearest'});
}
let index,level,items,r,selected,historyStack,moves,hints,gesture,page=0;
const unlocked=()=>Math.min(scores.length,LEVELS.length-1);
const stars=s=>s>=950?3:s>=750?2:s?1:0;
const control=(action,k,label,disabled=false)=>`<button class="tool" data-act="${action}" aria-label="${label}" ${disabled?'disabled':''}>${icon(k)}<small>${label}</small></button>`;
const bubbles=Array.from({length:26},(_,i)=>`<i style="left:${(i*47)%98}%;top:${(i*71)%100}%;width:${8+(i*31)%46}px"></i>`).join('');
function map(p=Math.floor(unlocked()/5)){
 level=null;page=p;
 const start=p*5, current=Math.max(start,Math.min(unlocked(),start+4));
 const points=[[32,86],[66,68],[42,50],[27,29],[61,12]];
 app.innerHTML=`<section class="world">${bubbles}
 <header><span class="badge">${icon('star')}${scores.reduce((sum,v)=>sum+stars(v),0)} / ${LEVELS.length*3}</span>${control('help','help','Aide')}</header>
 <h1>Plouf<span>!</span></h1><div class="subtitle">Le défi du lave-vaisselle</div>
 <div class="ocean">
 <svg class="trail" viewBox="0 0 100 100" preserveAspectRatio="none"><path id="way" d="M32 86C32 75 66 81 66 68S47 59 42 50S10 40 27 29S61 26 61 12" fill="none" stroke="#0899ba" stroke-width="6"/><path d="M32 86C32 75 66 81 66 68S47 59 42 50S10 40 27 29S61 26 61 12" fill="none" stroke="#fff" stroke-width="1.3" stroke-dasharray="2 2"/></svg>
 <div class="duck">${duck}</div><div class="plate">${dish('A')}</div><div class="bowl">${dish('B')}</div>
 ${points.map(([x,y],i)=>{
 const id=start+i;
 return id>=LEVELS.length?'':`<button data-level="${id}" aria-label="Niveau ${id+1}" class="node ${id===unlocked()?'now':''}" style="left:${x}%;top:${y}%" ${id>unlocked()?'disabled':''}>${id+1}${id>unlocked()?icon('lock'):''}<span>${icon('star').repeat(stars(scores[id]))}</span></button>`}).join('')}
 </div>
 <footer>${control('prev','back','Avant',!p)}<button data-act="choose" class="choose"><small>PARCOURS ${p+1} / ${Math.ceil(LEVELS.length/5)}</small><strong>${chapterTitle(p)} ▾</strong></button>${control('next','next','Après',start+5>=LEVELS.length)}</footer>
 <button class="primary" data-level="${current}" ${current>unlocked()?'disabled':''}>${current>unlocked()?'Verrouillé · niveau '+(start+1):'Jouer • Niveau '+(current+1)}</button>
 ${persistent?'':'Sauvegarde locale indisponible'}
 </section>`;
}
function start(n){
 if(n>unlocked()||!LEVELS[n])return;
 index=n;level=LEVELS[n];items=inventory(level);r=moves=hints=0;historyStack=[];selected=null;
 render();
}
const remaining=i=>items.filter(a=>a.r===i&&!a.pos);
function render(){
 const rack=level.racks[r],rows=rack.grid.length,cols=rack.grid[0].length;
 const total=items.length,count=items.filter(a=>a.pos).length;
 const pile=remaining(r),types=[...new Set(pile.map(a=>a.type))].sort((a,b)=>shape(b).cells.length-shape(a).cells.length);
 const perRow=Math.min(types.length,types.length>5?Math.ceil(types.length/2):5);
 app.innerHTML=`<section class="game">
 <header>${control('map','map','Carte')}<div><small>${level.model} · ${index+1} / ${LEVELS.length}</small><strong>Niveau ${index+1}</strong></div>${control('help','help','Aide')}</header>
 <div class="progress"><div><div style="width:${100*count/total}%"></div></div>${count} / ${total}</div>
 <nav>${level.racks.map((b,i)=>`<button data-rack="${i}" class="${i===r?'active':''}">${b.name==='Unique'?'Panier unique':b.name} <b>${remaining(i).length||'✓'}</b></button>`).join('')}</nav>
 <div class="stage"><div class="frame"><div id="grid" style="--cols:${cols};--rows:${rows}">${rack.grid.join('').split('').map(c=>'<div class="slot '+(c==='#'?'block':'')+'"></div>').join('')}
 ${items.map(a=>a.r===r&&a.pos?piece(a,a.pos):'').join('')}</div></div></div>
 <div id="info" role="status">${!pile.length?'Panier rempli ! Passe au suivant.':selected?TYPES[selected.type][0]+' · '+(selected.pos?'Déplace ou retire la pièce':'Touche une case ou fais glisser'):'Glisse une pièce dans le panier'}</div>
 <div id="pile" style="--n:${perRow||1}">${types.map(type=>{
 const group=pile.filter(a=>a.type===type), a=group.includes(selected)?selected:group[0];
 return `<button class="card ${selected===a?'chosen':''}" data-item="${items.indexOf(a)}" style="--color:${TYPES[type][2]}"><div>${mini(a)}</div><small>${TYPES[type][0]}</small>${group.length>1?'<b>×'+group.length+'</b>':''}</button>`
 }).join('')||'<button class="primary" data-rack="'+items.find(a=>!a.pos)?.r+'">Panier suivant →</button>'}</div>
 <footer>${control('undo','undo','Annuler',!historyStack.length)}${control('rotate','rotate','Pivoter',!selected)}${control('remove','remove','Retirer',!selected?.pos)}${control('hint','hint','Indice',!pile.length)}${control('reset','reset','Rejouer')}</footer>
 </section>`;
 resize();
 if(count===total)win();
}
function resize(){
 const grid=$('grid');if(!grid)return;
 const stage=grid.closest('.stage'),g=level.racks[r].grid;
 grid.style.setProperty('--u',Math.min((stage.clientWidth-30)/g[0].length,(stage.clientHeight-30)/g.length)+'px');
}
window.addEventListener('resize',resize);
function mini(a){
 const {w,h,cells}=shape(a.type,a.rot);
 return svg(cells.map(([x,y])=>`<rect x="${x*100+2}" y="${y*100+2}" width="96" height="96" rx="14" fill="${TYPES[a.type][2]}"/>`).join('')+dish(a.type,a.rot).replace('<svg ',`<svg width="${100*w}" height="${100*h}" `),100*w,100*h)
}
function piece(a,p,ghost=''){
 const {w,h,cells}=shape(a.type,p.rot);
 return `<div class="piece ${ghost|| (selected===a?'picked':'')}" style="--x:${p.x};--y:${p.y};--w:${w};--h:${h};--color:${TYPES[a.type][2]}">${cells.map(([x,y])=>`<div data-item="${items.indexOf(a)}" style="left:${100*x/w}%;top:${100*y/h}%"></div>`).join('')}${dish(a.type,p.rot)}</div>`;
}
function remember(){
 historyStack.push({r,states:items.map(a=>[a.pos,a.rot])});
}
function place(a,p){
 if(!fits(level,items,r,a,p)){ $('info').textContent='Emplacement impossible';return }
 remember();moves++;a.pos=p;a.rot=p.rot;selected=null;render();
}
function hint(){
 // Une aide replace une pièce selon le plan et libère les cases nécessaires.
 const a=remaining(r)[0];if(!a)return;
 remember();hints++;moves++;
 for(const b of items)if(b.r===r&&b.pos&&overlap(a,a.goal,b))b.pos=null;
 a.pos=a.goal;a.rot=a.goal.rot;selected=null;render();
}
function popup(body){
 modal.innerHTML=body;modal.showModal();
}
function win(){
 const score=Math.max(100,1000-25*(moves-items.length)-100*hints);
 scores[index]=Math.max(scores[index]||0,score);
 try{localStorage.setItem(key,JSON.stringify(scores))}catch{persistent=false}
 popup(`<div class="trophy">${duck}</div><h2>${index===LEVELS.length-1?'Défi terminé !':'Tout est rangé !'}</h2>
 <div class="stars">${icon('star').repeat(stars(score))}</div><strong>${score} / 1 000 points</strong>
 <p>${moves} actions · ${hints} aides<br>Record du niveau · ${scores[index]} pts</p>
 ${persistent?'':'<p>Sauvegarde indisponible sur ce navigateur.</p>'}
 <button class="primary" data-act="${index+1<LEVELS.length?'advance':'map'}">${index+1<LEVELS.length?'Niveau suivant':'Voir la carte'}</button>
 <button data-act="restart">Rejouer</button> <button data-act="map">Carte</button>`);
}
modal.oncancel=e=>{if(level&&items.every(a=>a.pos)){e.preventDefault();modal.close();map()}};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled||gesture)return;
 if(b.dataset.level!=null)return start(+b.dataset.level);
 if(b.dataset.rack!=null){r=+b.dataset.rack;selected=null;render();return}
 if(!b.dataset.act)return;
 modal.close();
 const a=selected;
 switch(b.dataset.act){
 case 'map':if(items.some(a=>a.pos)&&items.some(a=>!a.pos))popup('<h2>Quitter le niveau ?</h2><p>Le rangement en cours sera perdu. Tes records sont conservés.</p><button class="primary" data-act="leave">Retour à la carte</button><button data-act="close">Continuer</button>');
 else map(Math.floor(index/5));break;
 case 'leave':map(Math.floor(index/5));break;
 case 'choose':choose();break;
 case 'jump':map(+b.dataset.page);break;
 case 'prev':map(page-1);break;
 case 'next':map(page+1);break;
 case 'help':popup(`<h2>Comment jouer ?</h2><p>Remplis chaque panier avec sa pile. Les cases rayées sont bloquées. Le nombre sur l’onglet indique les pièces restantes.</p><p>Glisse une pièce ou touche-la puis vise sa première case, en haut à gauche de sa forme. Vert, ça rentre ! Rouge, change de place.</p><p>Sélectionne une pièce pour la pivoter, la déplacer ou la retirer. Revenir à la carte quitte la partie.</p><p>Vise 1 000 points. Chaque action de rangement en plus coûte 25 points. Les rotations sont gratuites.</p><button class="primary" data-act="close">Compris !</button>`);break;
 case 'advance':start(index+1);break;
 case 'restart':start(index);break;
 case 'reset':popup('<h2>Vider les paniers ?</h2><button class="primary" data-act="restart">Recommencer</button><button data-act="close">Continuer</button>');break;
 case 'hint':popup('<h2>Un coup de pouce ?</h2><p>Une pièce sera placée selon la solution. Les pièces qui gênent retourneront dans la pile. Coût de l’aide · 100 points.</p><button class="primary" data-act="confirm">Placer une pièce</button><button data-act="close">Annuler</button>');break;
 case 'confirm':hint();break;
 case 'undo':{
 const state=historyStack.pop();r=state.r;items.forEach((a,i)=>[a.pos,a.rot]=state.states[i]);selected=null;render();break}
 case 'remove':remember();moves++;a.pos=null;selected=null;render();break;
 case 'rotate':{
 const rot=(a.rot+1)%4;
 if(a.pos){
 const p={...a.pos,rot};
 if(!fits(level,items,r,a,p)){ $('info').textContent='Pas assez de place · retire la pièce';return }
 remember();a.pos=p;
 }
 a.rot=rot;render();break}
 }
});
function point(e){
 const box=$('grid').getBoundingClientRect(),u=box.width/level.racks[r].grid[0].length;
 return [(e.clientX-box.left)/u,(e.clientY-box.top)/u];
}
app.addEventListener('pointerdown',e=>{
 if(!level||gesture||e.button!==0||!e.isPrimary)return;
 let target=e.target.closest('[data-item]');
 // Le coin du rectangle d’une passoire peut déjà être occupé.
 if(selected&&!selected.pos&&target?.closest('#grid')){
   const [x,y]=point(e);
   if(fits(level,items,r,selected,{x:Math.floor(x),y:Math.floor(y),rot:selected.rot}))target=null;
 }
 const a=target?items[+target.dataset.item]:selected;
 if(!a||(!target&&!e.target.closest('#grid')))return;
 e.preventDefault();app.setPointerCapture(e.pointerId);
 const [x,y]=point(e),{w,h}=shape(a.type,a.rot);
 gesture={id:e.pointerId,a,tap:!target,x:e.clientX,y:e.clientY,dx:a.pos&&target?x-a.pos.x:w/2,dy:a.pos&&target?y-a.pos.y:h/2};
 if(!target)preview(e);
});
function preview(e){
 const g=gesture,{a}=g,[x,y]=point(e);
 const p=g.p=g.tap?{x:Math.floor(x),y:Math.floor(y),rot:a.rot}:{x:Math.round(x-g.dx),y:Math.round(y-g.dy),rot:a.rot};
 const valid=fits(level,items,r,a,p);
 document.querySelector('.ghost')?.remove();
 $('grid').insertAdjacentHTML('beforeend',piece(a,p,'ghost '+(valid?'yes':'no')));
 $('info').textContent=valid?'✓ Relâche pour poser':'× Déplace la pièce';
}
app.addEventListener('pointermove',e=>{
 const g=gesture;if(!g||g.id!==e.pointerId)return;
 if(Math.hypot(g.x-e.clientX,g.y-e.clientY)>5)g.drag=true;
 if(g.drag)preview(e);
});
app.addEventListener('pointerup',e=>{
 const g=gesture;if(!g||g.id!==e.pointerId)return;
 if(g.drag||g.tap)preview(e);
 gesture=null;selected=g.a;
 if(g.drag||g.tap){
 if(fits(level,items,r,g.a,g.p))return place(g.a,g.p);
 render();$('info').textContent='Emplacement impossible · réessaie';return;
 }
 render();
});
app.addEventListener('lostpointercapture',()=>{if(gesture){gesture=null;render()}});
map();
