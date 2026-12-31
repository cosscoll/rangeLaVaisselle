// Intersection segment / boîte (méthode des intervalles). Coordonnées en cm.
function entry(o,d,b){
 let lo=.0001,hi=.9999;
 for(let j=0;j<3;j++){
  const t=b[j]-o[j],h=b[j+3]*.5;
  if(Math.abs(d[j])<1e-8){if(Math.abs(t)>h)return Infinity;continue}
  const a=(t-h)/d[j],c=(t+h)/d[j];
  lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c));
  if(lo>hi)return Infinity
 }
 return lo
}
const hitBox=(o,d,b)=>entry(o,d,b)<1;
const thresholds=n=>n>=9.5?3:n>=8?2:n>=6?1:0;
const bases=s=>[0,s.high?29:25.25,49];
const isPlate=k=>'EAQq'.includes(k);
function simulate(l,list,s){
 const base=bases(s),errors=list.map(()=>''),lines=[
 ['Orientation','Ouvertures et faces bien orientées'],
 ['Espacement','Pas de pièce masquée à proximité'],
 ['Bras et pastille','Bras dégagés et pastille accessible'],
 ['Accès aux jets','Les jets atteignent les étages'],
 ['Pièces sensibles','Fragiles et lavage main respectés']
 ].map(([label,ok])=>({label,ok,loss:0,details:new Map()}));
 const arms=rotors(l,s),solids=[],blocked=new Set(),jets=[];
 function fault(i,j,loss,msg){
  const row=lines[j];row.loss+=loss;
  row.details.set(msg,(row.details.get(msg)||0)+1);
  errors[i]+=(errors[i]?' · ':'')+msg
 }
 for(const [i,a] of list.entries()){
  if(!a.pos)continue;
  const local=seat(a.type,a.pos,a.r);
  const p={...local,y:(local.y||0)+base[a.r]},v=solid(a.type,p);
  for(const arm of contacts(l,s,a.type,local,a.r,arms)){
   const id='arm'+arm.id;
   fault(i,2,blocked.has(id)?0:35,'Hélice '+arm.name+' bloquée par '+({R:'la planche à découper',I:'le couvert',A:'la grande assiette',T:'le verre à pied',B:'le bol',Z:'la carafe',H:'la poêle'}[a.type]||'une pièce ('+TYPES[a.type][0]+')'));
   blocked.add(id)
  }
  solids.push({i,r:a.r,k:a.type,p,b:v.b,cells:v.g.cells.map(b=>translate(b,p))})
 }
 // Échantillons du balayage des buses sur trois bras tournants.
 const radius=Math.min(l.width,l.depth)/2-1;
 function obstruct(o,to,v,other){
  const d=to.map((x,j)=>x-o[j]);
  for(const u of solids){
   if(u===v||u.r!==other||u.k==='I'&&u.p.slot!=null||!hitBox(o,d,u.b))continue;
   if(u.cells.some(b=>hitBox(o,d,b)))return u
  }
 }
 for(const v of solids){
  const {i,k,r,p,b}=v,[name,w,h,d]=TYPES[k],pl=isPlate(k),dir=[[0,1],[-1,0],[0,-1],[1,0]][p.rot];
  if(trap(k))fault(i,4,25,name+' à laver à la main');
  const pose=posture(k,p);
  if((hollow(k)||'Gm12'.includes(k))&&pose===1)fault(i,0,20,name+' à retourner');
  if(pl&&pose===1)fault(i,0,12,name+' face vers le haut');
  if(pl&&pose===2&&dir[0]*p.x+dir[1]*p.z>1)fault(i,0,12,name+' vers la paroi');
  if('Tf'.includes(k)&&(pose!==0||Math.hypot(p.x,p.z)<3))fault(i,4,12,name+' mal calé');
  if(l.pro&&k==='G'&&(r!==0||p.x<3||p.z>0))fault(i,3,10,'Gratin hors zone intensive');
  for(const [x,z,W,D,t] of l.racks[r].stops)if(t==='tab'&&contact(v.b,[x,base[r]+1.5,z,W,3,D])){
   fault(i,2,blocked.has('tab')?0:25,'Pastille bloquée');blocked.add('tab')
  }
  if(k==='I'&&p.slot!=null||k==='X'||trap(k))continue;
  let near=0,under=0,eligible=0,starved=0;
  const N=16;
  for(let n=0;n<N;n++){
   const angle=n*Math.PI*2/N,rad=radius*(.25+.25*(n%4));
   const nozzle=j=>[rad*arms[j].radius/radius*Math.cos(angle),arms[j].y,rad*arms[j].radius/radius*Math.sin(angle)];
   const point=pose!==native(k)?[b[0],b[1],b[2]]:pl?[p.x+dir[0]*(d/2+.03),p.y+h*(.22+.24*(n%3)),p.z+dir[1]*(d/2+.03)]:
    [p.x+Math.sin(angle)*Math.min(1.6,w*.2),p.y+(hollow(k)?Math.min(1,h*.28):.08),p.z+Math.cos(angle)*Math.min(1.6,d*.2)];
   const source=r===2?2:(r===l.racks.length-1&&!pl&&!hollow(k)&&n%2===1?2:r);
   const o=nozzle(source);
   if(!pl||pose!==2||(o[0]-p.x)*dir[0]+(o[2]-p.z)*dir[1]>=0){
    eligible++;
    if(blocked.has('arm'+source))starved++;else if(obstruct(o,point,v,r))near++
   }
   if(r){
    const origin=nozzle(r===2?1:0);
    // Jets obliques et jets proches de la verticale qui traversent la grille.
    if(n%2===0){
     const x=p.x+Math.cos(angle)*2,z=p.z+Math.sin(angle)*2;
     const f=Math.min(1,radius/(Math.hypot(x,z)||1));
     origin[0]=x*f;origin[2]=z*f
    }
    const lower=obstruct(origin,point,v,r-1);
    if(lower&&lower.b[3]*lower.b[5]>=90)under++
   }
  }
  jets.push({i,near,eligible,under,starved});
  if(starved&&starved>=eligible*.5)fault(i,3,4,'Hélice arrêtée · '+name);
  const tight=pl&&pose===2&&solids.some(u=>u!==v&&r===u.r&&isPlate(u.k)&&posture(u.k,u.p)===2&&u.p.rot%2===p.rot%2&&
    Math.abs(u.b[p.rot%2?0:2]-b[p.rot%2?0:2])<(TYPES[u.k][3]+d)/2+.6&&Math.abs(u.p[p.rot%2?'z':'x']-p[p.rot%2?'z':'x'])<w*.6);
  const nested=hollow(k)&&solids.some(u=>u!==v&&r===u.r&&hollow(u.k)&&Math.hypot(u.p.x-p.x,u.p.z-p.z)<Math.min(TYPES[u.k][1],w)*.4);
  if(nested)fault(i,1,7,'À séparer · '+name);
  else if(tight||near>=Math.max(3,eligible*.88))fault(i,1,tight?6:4,tight?'Assiette trop serrée':'À espacer · '+name);
  if(under>=12&&(under>=15||near>0||solids.some(u=>u.r===r-1&&u.b[3]*u.b[5]>=200&&Math.hypot(u.p.x-p.x,u.p.z-p.z)<6)))fault(i,3,under>=15?2:1,'Jets limités · '+name)
 }
 for(const j of [1,3]){const row=lines[j];if(row.loss)row.loss=Math.max(1,Math.round(row.loss*Math.min(1,10/solids.length)))}
 for(const line of lines)line.details=[...line.details];
 const score=Math.max(0,100-lines.reduce((v,j)=>v+j.loss,0))/10;
 return {solids,score,award:thresholds(score),errors,lines,jets,blocked:[...blocked],clean:errors.filter(e=>!e).length}
}
