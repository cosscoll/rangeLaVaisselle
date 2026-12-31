// Centimètres, axe Y vertical. Les coquilles sont découpées en tranches horizontales
// puis en bandes dont le centre est laissé vide. Les poignées ont leurs propres volumes.
const STEP=.25,clip=(x,a,b)=>Math.max(a,Math.min(b,x)),snap=x=>Math.round(x/STEP)*STEP;
const trap=k=>TYPES[k][4]==='trap';
const hollow=k=>'BONVZTfYMGCHPSvrbuosgcwat'.includes(k);
function heights(l,s){
 const n=l.racks.length;
 if(n===1)return [22.45];
 if(n===2)return [24.4,24.25];
 return [s.high?(l.chapter===9?24.25:27):24.4,s.high?(l.chapter===6?17:18):l.chapter===6?20:23,6.65]
}
function pinsFor(l){
 const a=[];
 for(let z=-l.depth/2+3;z<l.depth/2-1;z+=l.chapter===7?6:5)
 for(let x of [-l.width/2+4,-l.width/2+11])a.push([x,z]);
 return a
}
function fixtures(l,r,s){
 const out=[];
 const add=(name,b)=>out.push({name,b});
 if(!r&&!s.fold)for(const [x,z] of pinsFor(l))add('Rabats les picots',[x,5,z-.55,.55,10,1.65]);
 for(const [x,z,w,d,k] of l.racks[r].stops){
  if(k==='tab'||k==='arm')continue;
  if(k==='shelf'){
   if(s.shelf)for(const sign of [-1,1])add('Tablette',[x,10,sign*l.depth/4,w,.5,d/2]);
   continue
  }
  const h=({wall:r===2?3:11,broken:6,tab:3,arm:l.chapter===9?5:2})[k];
  add(({wall:'Séparateur fixe',broken:'Picot fixe',tab:'Réception de la pastille',arm:'Bras bloqué'})[k],[x,h/2,z,w,h,d])
 }
 return out
}
const parts={},hulls={},profiles={};
function profile(k,w,h,d){
 const kind=TYPES[k][4],r=w/2;
 if(kind==='stem')return [[0,r*.82],[h*.24,r],[h*.42,r*.78],[h*.52,.35]];
 if(kind==='bowl')return [[0,r],[h*.35,.96*r],[h*.75,r*.78],[h,.48*r]];
 if(k==='Z'||k==='g')return [[0,r],[h*.65,r],[h*.8,r*.52],[h,r*.52]];
 if(kind==='glass'||kind==='mug')return [[0,r],[h,.81*r]];
 return [[0,r],[h,r*(kind==='pan'?.81:.96)]]
}
for(const [k,[name,w,h,d,kind]] of Object.entries(TYPES)){
 const a=hulls[k]=[],b=parts[k]=[[0,h/2,0,w,h,d]];
 const add=(...args)=>a.push(args);
 const extra=(...args)=>{a.push(args);b.push(args)};
 const ring=(y,H,r,r2=0,scale=1)=>{
  const n=Math.max(4,Math.ceil(r*1.4)),step=r/n;
  for(let i=-n;i<n;i++){
   const z=(i+.5)*step,near=Math.max(0,Math.abs(z)-step/2),far=Math.abs(z)+step/2;
   const hi=Math.sqrt(Math.max(0,r*r-near*near)),lo=Math.sqrt(Math.max(0,r2*r2-far*far));
   if(lo)for(let sign of [-1,1])add(sign*(hi+lo)/2,y,z*scale,hi-lo,H,step*scale);
   else add(0,y,z*scale,hi*2,H,step*scale)
  }
 };
 if(k==='h'){ring(2.5,5,7);extra(0,2,11,2,2,9)}else if('GNs12m'.includes(k)){
  add(0,h-.14,0,w,.28,d);
  for(const sign of [-1,1]){
   add(sign*(w/2-.14),h/2,0,.28,h,d);
   add(0,h/2,sign*(d/2-.14),w,h,.28)
  }
 }else if(hollow(k)||kind==='round'||kind==='lidround'){
  const pr=profiles[k]=profile(k,w,h,d),scale=d/w;
  for(let j=1;j<pr.length;j++){
   const [y0,r0]=pr[j-1],[y1,r1]=pr[j],N=Math.ceil((y1-y0)/2);
   for(let i=0;i<N;i++){
    const u=r0+(r1-r0)*i/N,v=r0+(r1-r0)*(i+1)/N;
    ring(y0+(y1-y0)*(i+.5)/N,(y1-y0)/N,Math.max(u,v),Math.max(0,Math.min(u,v)-.28),scale)
   }
  }
  const [H,R]=pr.at(-1);ring(H-.12,.24,R,0,scale);
  if(kind==='stem'){
   add(0,(H+h)/2,0,.7,h-H,.7);ring(h-.16,.32,w*.4)
  }
  if('MY'.includes(k)){
   extra(w/2+1,h/2,0,2,h*.64,1)
  }
  if('Ca'.includes(k))for(const sign of [-1,1])extra(sign*(w/2+1),3,0,2,1.2,6);
  if('Sc'.includes(k))extra(w/2+3,3,0,6,1.5,2);
  if('HPw'.includes(k)){
   extra(w/2-.5,(h+8)/2,-1,1,8-h+.2,1.8);
   extra(w/2+6,8,-1,12,1.6,2)
  }
 }else if(kind==='plate'){
  for(let j=0;j<16;j++){
   let y=h*(j+.5)/16,dy=Math.max(0,Math.abs(y-h/2)-h/32);
   add(0,y,0,2*Math.sqrt(w*w/4-dy*dy),h/16,d)
  }
 }else if('LdWy'.includes(k)){
  if(k==='L')ring(h/2,h,w/2);else add(...b[0]);
  extra(-w/2+1,h*.68,d/2+6,2,1,12)
 }else if('Kji'.includes(k)){
  b[0]=[0,h/2,-d/4,w,h,d/2];add(...b[0]);
  extra(-1,h/2,d/4,2,h,d/2)
 }else add(...b[0])
}
const orientations=new Map();
// Les axes natifs varient selon le maillage. Une même rotation pilote le rendu et les volumes.
const native=k=>'EAQqRI'.includes(k)?2:0;
const posture=(k,p)=>p.pose??(p.flip?1:p.tilt?3:native(k));
function angle(k,p){
 const j=posture(k,p);
 return (native(k)===2?[90,-90,0,45]:[0,180,-90,-45])[j]*Math.PI/180
}
function geometry(k,p){
 const key=k+':'+p.rot+':'+posture(k,p);
 if(orientations.has(key))return orientations.get(key);
 const alpha=angle(k,p),c=Math.cos(alpha),s=Math.sin(alpha),mid=TYPES[k][2]/2;
 function transform([x,y,z,w,h,d]){
  const dims=[w,h,d];y-=mid;
  [y,z,h,d]=[y*c-z*s,y*s+z*c,Math.abs(c)*h+Math.abs(s)*d,Math.abs(s)*h+Math.abs(c)*d];
  for(let i=0;i<p.rot;i++)[x,z,w,d]=[-z,x,d,w];
  const band=[x,y,z,w,h,d];
  if(posture(k,p)===3){
   const yaw=([x,y,z])=>{for(let i=0;i<p.rot;i++)[x,z]=[-z,x];return [x,y,z]};
   band.axes=[[1,0,0],[0,c,s],[0,-s,c]].map(yaw);band.dims=dims
  }
  return band
 }
 const cells=hulls[k].map(transform),simple=parts[k].map(transform);
 const lift=-Math.min(...cells.map(v=>v[1]-v[4]/2));
 for(const v of [...cells,...simple])v[1]+=lift;
 const bounds=[];
 for(let i=0;i<3;i++){
  const min=Math.min(...cells.map(v=>v[i]-v[i+3]/2)),max=Math.max(...cells.map(v=>v[i]+v[i+3]/2));
  bounds[i]=(min+max)/2;bounds[i+3]=max-min
 }
 const result={cells,bounds,lift,simple};orientations.set(key,result);return result
}
function translate(b,p){return [b[0]+p.x,b[1]+(p.y||0),b[2]+p.z,...b.slice(3)]}
function boxes(k,p){return geometry(k,p).simple.map(b=>translate(b,p))}
function solid(k,p){const g=geometry(k,p);return {b:translate(g.bounds,p),g,p}}
function contact(a,b,x=0,y=0,z=0){
 return Math.abs(a[0]+x-b[0])*2<a[3]+b[3]-.0001&&Math.abs(a[1]+y-b[1])*2<a[4]+b[4]-.0001&&Math.abs(a[2]+z-b[2])*2<a[5]+b[5]-.0001
}
// Test des axes séparateurs pour les tranches inclinées. Les bornes englobantes
// éliminent d'abord les paires éloignées, puis on teste les faces et arêtes.
const xyz=[[1,0,0],[0,1,0],[0,0,1]];
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function overlap(a,b,dx,dy,dz){
 if(!a.axes&&!b.axes)return true;
 const u=a.axes||xyz,v=b.axes||xyz,delta=[a[0]+dx-b[0],a[1]+dy-b[1],a[2]+dz-b[2]];
 const widths=a.dims||a.slice(3),depths=b.dims||b.slice(3);
 function separate(t){
  if(dot3(t,t)<1e-8)return false;
  let span=0;
  for(let i=0;i<3;i++)span+=widths[i]*Math.abs(dot3(u[i],t))+depths[i]*Math.abs(dot3(v[i],t));
  return Math.abs(dot3(t,delta))*2>=span-.0001
 }
 if(u.some(separate)||v.some(separate))return false;
 for(const x of u)for(const y of v)if(separate([x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]))return false;
 return true
}
function crosses(v,f){
 if(!contact(v.b,f.b))return false;
 const p=v.p,q=f.p||{x:0,y:0,z:0},dx=p.x-q.x,dy=(p.y||0)-(q.y||0),dz=p.z-q.z;
 for(const b of v.g.cells){
  if(!contact(b,f.b,p.x,p.y||0,p.z))continue;
  if(!f.g){if(overlap(b,f.b,dx,dy,dz))return true;continue}
  for(const c of f.g.cells)if(contact(b,c,dx,dy,dz)&&overlap(b,c,dx,dy,dz))return true
 }
 return false
}
function contents(list,r,s,l,skip){
 const out=fixtures(l,r,s);
 for(const a of list)if(a!==skip&&a.r===r&&a.pos&&a.pos.slot==null)out.push({...solid(a.type,a.pos),name:'Collision · '+TYPES[a.type][0]});
 return out
}
function check(l,r,s,k,p,occupied){
 const v=solid(k,p),b=v.b;
 if(Math.abs(b[0])+b[3]/2>l.width/2+.0001||Math.abs(b[2])+b[5]/2>l.racks[r].depth/2+.0001)return 'Paroi du panier';
 if(b[1]+b[4]/2>heights(l,s)[r]+.001)return 'Trop haut · '+heights(l,s)[r]+' cm disponibles';
 if(p.y>0&&(!s.shelf||r!==1||l.chapter!==5||b[0]-b[3]/2<l.width/2-8))return 'Déplie la tablette latérale';
 for(const f of occupied)if(crosses(v,f))return f.name;
 return ''
}

function socket(p,i){
 let x=(i%3-1)*3.35,z=i<3?-1.8:1.8;
 for(let j=0;j<p.rot;j++) [x,z]=[-z,x];
 return {x:p.x+x,z:p.z+z,rot:p.rot,slot:i,y:0}
}
function invalid(l,list,a,p,s){

 if(a.type==='I'&&p.slot!=null){
  const bin=list.find(b=>b.type==='X');
  if(!bin?.pos||bin.r!==a.r||posture('X',bin.pos)!==0||posture('I',p)!==2)return 'Bac indisponible';
  return list.some(b=>b!==a&&b.pos?.slot===p.slot)?'Compartiment occupé':''
 }
 return check(l,a.r,s,a.type,p,contents(list,a.r,s,l,a))
}
function inventory(l){
 return l.racks.flatMap((b,r)=>b.pieces.map(([type,x,z,rot,y,slot])=>({type,r,home:r,rot:0,flip:false,pos:null,goal:{x,z,rot,y,slot}})))
}
// Géométrie commune aux avertissements, au lavage et à la validation de campagne.
// Y absolu depuis le plan de pose du bas. Mesures en cm, paniers refermés.
function rotors(l,s){
 const n=l.racks.length,R=Math.min(l.width,l.depth)/2-1;
 const middle=n===1?19.15:bases(s)[1]-4.15;
 const roof=[0,21.5,48.5,54.1][n];
 return [ [ -1.72,R,'du bas'],[middle,n===1?R*.7:R,'du milieu'],[roof,R*.94,'du plafond'] ]
 .map(([y,radius,name],id)=>({id,y,radius,name,half:.6}))
}
// Passage libre entre les fils au centre du panier inférieur.
function seat(k,p,r){
 if(r||p.slot!=null||p.y>0)return p;
 const cells=geometry(k,p).cells;
 const fits=cells.every(b=>b[1]-b[4]/2>=1.55||
   Math.abs(b[0]+p.x)+b[3]/2<=1.85&&Math.abs(b[2]+p.z)+b[5]/2<=1.85);
 return {...p,y:fits?-1.55:0}
}
function sweep(b,x,y,z,arm){
 const dy=b[1]+y-arm.y;
 if(Math.abs(dy)>=b[4]*.5+arm.half-.00001)return false;
 let X=Math.max(0,Math.abs(b[0]+x)-b[3]/2),Z=Math.max(0,Math.abs(b[2]+z)-b[5]/2);
 if(X*X+Z*Z>=arm.radius**2)return false;
 if(!b.axes)return true;
 // Une bande inclinée est un prisme extrudé suivant X ou Z.
 // Couper sa section rectangulaire à la hauteur du disque avant projection.
 const axis=b.axes[0][0]===0?0:2,offset=axis?b[2]+z:b[0]+x;
 const corners=[];
 for(const [a,c] of [[1,1],[1,-1],[-1,-1],[-1,1]]){
  const u=b.dims[1]*a/2,v=b.dims[2]*c/2;
  corners.push([dy+u*b.axes[1][1]+v*b.axes[2][1],offset+u*b.axes[1][axis]+v*b.axes[2][axis]])
 }
 const ends=[];
 corners.forEach(([h,q],j)=>{
  if(Math.abs(h)<=arm.half)ends.push(q);
  const [H,Q]=corners[(j+1)%4];
  for(const edge of [-arm.half,arm.half])if((h-edge)*(H-edge)<0)ends.push(q+(Q-q)*(edge-h)/(H-h))
 });
 const near=Math.max(0,Math.min(...ends),-Math.max(...ends));
 return near*near+(axis?X*X:Z*Z)<arm.radius**2
}
function contacts(l,s,k,p,r,arms=rotors(l,s)){
 if(!p)return [];
 const g=geometry(k,p),y=bases(s)[r]+(p.y||0);
 return arms.filter(a=>sweep(g.bounds,p.x,y,p.z,a)&&g.cells.some(c=>sweep(c,p.x,y,p.z,a)))
}
