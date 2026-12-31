"use strict";
// Les coordonnées sont exprimées dans le repère du panier actif.
function shape(type, rot=0) {
  let rows=TYPES[type][1].split('/');
  for(let i=0;i<rot%4;i++)
    rows=Array.from(rows[0],(_,x)=>rows.map(row=>row[x]).reverse().join(''));
  const cells=[];
  rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')cells.push([x,y])}));
  return {w:rows[0].length,h:rows.length,cells};
}
function inventory(level){
  return level.racks.flatMap((rack,r)=>rack.pieces.map(([type,x,y,rot])=>
    ({type,r,goal:{x,y,rot},pos:null,rot:0})));
}
function tiles(item,p=item.pos){
  return p?shape(item.type,p.rot).cells.map(([x,y])=>[x+p.x,y+p.y]):[];
}
function overlap(a,p,b){
  return tiles(a,p).some(([x,y])=>tiles(b).some(([i,j])=>i===x&&j===y));
}
function fits(level,items,r,a,p){
  return a.r===r && tiles(a,p).every(([x,y])=>level.racks[r].grid[y]?.[x]==='.')
    && !items.some(b=>b!==a&&b.r===r&&b.pos&&overlap(a,p,b));
}
function verify(level){
  const items=inventory(level);
  for(const item of items){
    if(!fits(level,items,item.r,item,item.goal))throw Error('Solution invalide');
    item.pos=item.goal;
  }
  if(items.flatMap(a=>tiles(a)).length!==level.racks.flatMap(r=>r.grid).join('').split('.').length-1)
    throw Error('Grille incomplète');
}
LEVELS.forEach(verify);
