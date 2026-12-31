const T=THREE,pi=Math.PI,tau=2*pi,V=(...a)=>new T.Vector3(...a);
const mats={},geos={};
function mat(c,m=0,rough=.38,opacity=1){
 const k=[c,m,rough,opacity].join('/');
 return mats[k]??=new T.MeshStandardMaterial({color:c,roughness:rough,metalness:m,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide});
}
const inox=mat(0xc1cbd1,.64,.34),chrome=mat(0xe4ebef,.68,.19),wire=mat(0x8e9ba8,.38,.32),rubber=mat(0x24343c,.12),dark=mat(0x465561,.36),mint=mat(0x1aab99),amber=mat(0xf07f38),china=mat(0xe8e4d9,.05,.23),aqua=mat(0x319389,.16,.24),glass=mat(0x9bd8ed,.16,.13,.41),edge=mat(0xd3f7ff,.32,.15,.86);
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);if(parent)parent.add(g);return g
}
function mesh(g,geo,m,x,y,z){
 const a=new T.Mesh(geo,m);a.position.set(x,y,z);g.add(a);return a
}
function box(g,m,x,y,z,w,h,d){
 const a=mesh(g,geos.box??=new T.BoxGeometry(),m,x,y,z);a.scale.set(w,h,d);return a
}
function cyl(g,m,x,y,z,r,h,r2=r,N=24){
 const key=[r,h,r2,N].join('c');
 return mesh(g,geos[key]??=new T.CylinderGeometry(r,r2,h,N),m,x,y,z)
}
function rod(g,m,a,b,d=.105){
 const u=V(...a),v=V(...b),mid=u.clone().lerp(v,.5);
 const k=cyl(g,m,...mid.toArray(),d,u.distanceTo(v),d,8);
 k.quaternion.setFromUnitVectors(V(0,1,0),v.sub(u).normalize());return k
}
function rim(g,m,x,y,z,r,t=.08){
 const a=mesh(g,geos['t'+r+'/'+t]??=new T.TorusGeometry(r,t,7,42),m,x,y,z);
 a.rotation.x=pi/2;return a
}
function lathe(g,m,pts){
 return mesh(g,geos['l'+pts]??=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),36),m,0,0,0)
}
// Regrouper les tiges identiques pour réduire le nombre de commandes WebGL.
function batch(g){
 const buckets=new Map();
 for(const a of g.children)if(a.isMesh&&!a.userData.keep){
  const key=a.material.uuid+a.geometry.uuid;
  if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key).push(a)
 }
 for(const list of buckets.values())if(list.length>=3){
  const m=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
  list.forEach((o,i)=>{o.updateMatrix();m.setMatrixAt(i,o.matrix);g.remove(o)});
  g.add(m)
 }
 return g
}
function fork(g,y=0){
 box(g,chrome,0,.53+y,1.7,.95,.52,11.3);box(g,inox,0,.53+y,-4.25,1.94,.54,1.75);
 for(let i=0;i<4;i++)box(g,chrome,i*.54-.81,.53+y,-6.1,.25,.36,2.8)
}
function classic(k){
 const g=group(),[,,,w,h,d]=parts[k][0],rad=w/2;
 if(k==='X'){
  box(g,dark,0,.29,0,11.98,.58,7.98);
  for(const s of [-1,1]){
   for(let x=-5.8;x<6;x+=.86)box(g,dark,x,5.5,3.83*s,.37,11,.3);
   for(let z=-3.8;z<4;z+=.86)box(g,dark,s*5.78,5.5,z,.35,11,.38);
   for(const y of [2,4,6,8,10,11]){
    box(g,dark,0,y,s*3.8,12,.4,.4);box(g,dark,s*5.8,y,0,.38,.4,8)
   }
   box(g,dark,5.58*s,13.9,0,.75,7.8,.68);
   box(g,rubber,1.68*s,8,0,.32,6.5,7.6)
  }
  box(g,rubber,0,8,0,11.8,6,.3);box(g,mint,0,17.5,0,11.95,.9,.98);
  return batch(g)
 }
 if('EAQ'.includes(k)){
  const p=group(g,0,rad,0);p.rotation.x=pi/2;
  lathe(p,china,[[0,-d*.45],[rad*.53,-d*.45],[rad*.61,-d*.36],[rad*.94,d*.31],[rad*.99,d*.42],[rad*.97,d*.48],[rad*.8,d*.33],[rad*.56,-d*.24],[0,-d*.25]]);
  rim(p,mat(0x1a6188),0,d*.435,0,rad*.93,.125);rim(p,china,0,-d*.44,0,rad*.54,.105);
 }else if(k==='F')fork(g);
 else if(k==='I'){const f=group(g,0,9,0);f.rotation.x=pi/2;f.scale.set(.78,1,1.04);fork(f)}return g;
}
const grain=mat(0xb07137,.03,.55),cast=mat(0x191f24,.65,.58),red=mat(0xb1432b,.08,.23),bone=mat(0xffd595,.08,.22);
function dish3(k){
 const g=group(),[name,w,h,d,kind]=TYPES[k],rad=w/2;
 if(k==='X')return classic('X');
 if('EAQIF'.includes(k))return classic(k);
 if(trap(k)){
  if(k==='D'){
   box(g,grain,0,.48,0,w,.96,d);
   for(let x=-4;x<=4;x++)box(g,mat(0x713916),x,.98,0,.06,.03,19.95)
  }else if(k==='h'){
   cyl(g,cast,0,2,0,6.8,4);box(g,cast,0,2,10,2,2,11)
  }else{box(g,chrome,0,.46,-5,4,.4,14);box(g,grain,-1,.45,7,2,.9,10)}
 }else if(profiles[k]){
  const gl=['stem','glass'].includes(kind),pot='CHSPacw'.includes(k);
  const material=gl?glass:pot?'HPw'.includes(k)?cast:inox:k==='b'?bone:k==='o'?red:'BOr'.includes(k)?aqua:k==='l'?chrome:china;
  const pr=profiles[k], [height,radius]=pr.at(-1);
  const shapePts=[...pr.map(([y,x])=>[x*.991,y]),[0,height],[0,height-.23],...pr.slice().reverse().map(([y,x])=>[Math.max(.06,x-.24),y*.975]),[rad*.991,0]];
  lathe(g,material,shapePts).scale.z=d/w;
  rim(g,gl?edge:pot?chrome:china,0,.09,0,rad-.11,.095).scale.y=d/w;
  rim(g,gl?edge:pot?chrome:material,0,height-.09,0,radius*.82,.085).scale.y=d/w;
  if(kind==='stem'){
   cyl(g,edge,0,(height+h)/2,0,.33,h-height);
   cyl(g,glass,0,h-.15,0,w*.39,.29);rim(g,edge,0,h-.15,0,w*.38,.09)
  }
  if('MY'.includes(k)){
   const t=rim(g,material,rad+.75,h/2,0,1,.19);
   t.rotation.x=0;t.scale.set(1,h*.264,1)
  }
  if(pot){
   cyl(g,chrome,0,h-.06,0,radius*.75,.13);
   for(let i=1;i<=4;i++)rim(g,dark,0,h,0,radius*.14*i,.035)
   if(k==='S')for(let i=0;i<36;i++)cyl(g,rubber,Math.cos(i*2.4)*Math.sqrt(i)*.7,h,Math.sin(i*2.4)*Math.sqrt(i)*.7,.2,.05,.2,7);
   for(const [x,y,z,a,b,c] of parts[k].slice(1)){
    box(g,cast,x,y,z,a,b,c);
    if(a>3)box(g,chrome,x,y+b/2,z,a*.73,.035,c*.24)
   }
  }
 }else if('qRD'.includes(k)){
  box(g,k==='q'?china:aqua,0,h/2,0,w-.06,h-.06,d-.06);
  if(k==='q')box(g,bone,0,h/2,d*.5-.014,w*.78,h*.78,.024)
 }else if('GNspnem123'.includes(k)){
  const m=k==='G'?red:k==='m'?dark:k==='p'?inox:k==='3'?grain:'ne'.includes(k)?mint:mat(0x91cacf,.06,.32,.79);
  if('GNs12m'.includes(k)){
   for(const sign of [-1,1]){
    box(g,m,sign*(w/2-.14),h/2,0,.28,h,d);
    box(g,m,0,h/2,sign*(d/2-.14),w-.57,h,.28)
   }
  }else box(g,m,0,h*.5,0,w-.2,h-.1,d-.2);
  if(!'GNs12m'.includes(k))box(g,'Gpm'.includes(k)?chrome:china,0,.14,0,w,.27,d);
  box(g,'ne'.includes(k)?aqua:'GN'.includes(k)?china:chrome,0,h-.12,0,w-.55,.24,d-.55)
 }else if(k==='U'){
  for(const x of [-1.46,1.46]){box(g,inox,x,1,0,.72,1.6,17.85);box(g,rubber,x,1,-6,.94,1.8,5)}
  box(g,chrome,0,1,8,3.4,1.44,1.3)
 }else if(k==='k'){
  box(g,chrome,0,.52,-4,1.89,.4,9.95);box(g,dark,0,.5,5,1.84,.9,8)
 }else{
  const [x,y,z,a,b,c]=parts[k][1];
  box(g,'ij'.includes(k)?chrome:rubber,x,y,z,a*.89,b*.93,c);
  if(k==='W'){
   for(let i=0;i<4;i++){
    const m=group(g,0,2,0);m.rotation.z=i*pi/4;
    rim(m,chrome,0,0,0,1.77,.08).scale.y=2.66
   }
  }else if(k==='L'||'ji'.includes(k)){
   const m=group(g,0,0,k==='L'?0:-d/4);
   lathe(m,chrome,[[0,0],[rad*.7,h*.2],[rad*.98,h*.88],[rad*.94,h*.97],[rad*.56,h*.28],[0,.26]]).scale.z=k==='L'?1:d/8
  }else if(k==='y'){
   box(g,chrome,0,1,-1.6,5.96,.5,.92);for(const s of [-2.7,2.7])box(g,dark,s,1,0,.5,1,4)
  }else if(k==='d'){
   box(g,mint,0,1,0,6,1.6,6);for(const s of [-1,0,1])box(g,rubber,s,1.82,0,.32,.04,4)
  }else if(k==='K')box(g,chrome,0,.5,-6,4,.45,12)
 }
 return g
}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(37,1,1.5,520),ray=new T.Raycaster();
let basePlate,sectionFrame,door,renderer,groups=[],cab,arm,ground,widgets=[],washGroup,showSample=false,token=0,queued=false;
const orbit={yaw:.34,pitch:.86,zoom:1},templates={},tracks=[0,0,0];
const visual={...orbit};
function setup3(){
 if(renderer)return;
 renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.domElement.id='machine';renderer.domElement.setAttribute('aria-label','Lave-vaisselle 3D interactif');
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio||1));
 scene.background=new T.Color(0xd3e0e4);
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;
 renderer.outputColorSpace=T.SRGBColorSpace;
 glass.side=T.FrontSide;glass.opacity=.29;glass.depthWrite=false;
 edge.opacity=.65;edge.depthWrite=false;
 // Studio panoramique procédural pour les reflets du métal et du verre.
 const c=document.createElement('canvas');c.width=512;c.height=256;
 const a=c.getContext('2d'),g=a.createLinearGradient(0,0,0,256);
 ['#f4f7ff','#a4b2c1','#4e5865','#ced8db','#3a464e'].forEach((s,i)=>g.addColorStop(i/4,s));a.fillStyle=g;a.fillRect(0,0,512,256);
 for(let i=0;i<6;i++){a.fillStyle=i%2?'#172432':'#ffffff';a.fillRect(14+i*84,28,36,149)}
 const env=new T.CanvasTexture(c);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;
 scene.environment=env;
 const wood=document.createElement('canvas');wood.width=wood.height=128;
 const pen=wood.getContext('2d');pen.fillStyle='#ffdeae';pen.fillRect(0,0,128,128);
 for(let i=0;i<64;i++){
  pen.strokeStyle=i%4?'#a5592a50':'#6d311e75';pen.beginPath();
  for(let j=0;j<=128;j++)pen.lineTo(i*2+Math.sin(j*.06+i*.43)*1.7,j);pen.stroke()
 }
 grain.map=new T.CanvasTexture(wood);
 const brush=document.createElement('canvas');brush.width=brush.height=256;
 const p=brush.getContext('2d'),gradient=p.createLinearGradient(0,0,256,65);
 ['#adb9c3','#ffffff','#8994a3','#d2dee5','#768794','#d3dfe2'].forEach((s,i)=>gradient.addColorStop(i/5,s));
 p.fillStyle=gradient;p.fillRect(0,0,256,256);
 for(let i=0;i<600;i++){p.fillStyle=i%2?'#ffffff22':'#22304719';p.fillRect(190*Math.sin(98*i),i*37%256,243,.8)}
 const brushed=new T.CanvasTexture(brush);brushed.colorSpace=T.SRGBColorSpace;
 inox.map=brushed;inox.needsUpdate=true;
 scene.add(new T.HemisphereLight(0xf7fcff,0x8f9aa3,.87));
 const light=new T.DirectionalLight(0xfff7ec,1.73);light.position.set(34,72,33);scene.add(light);
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap;
 light.castShadow=true;light.shadow.mapSize.set(768,768);light.shadow.normalBias=.055;light.shadow.bias=-.00015;
 Object.assign(light.shadow.camera,{left:-58,right:58,top:68,bottom:-60,near:.5,far:178});light.shadow.camera.updateProjectionMatrix();
 const rimlight=new T.DirectionalLight(0xcaedff,.84);rimlight.position.set(-50,34,-18);scene.add(rimlight);
 const shadow=document.createElement('canvas');shadow.width=shadow.height=64;
 const q=shadow.getContext('2d'),d=q.createRadialGradient(32,32,0,32,32,32);
 d.addColorStop(0,'#0c1622ad');d.addColorStop(1,'#0c162200');q.fillStyle=d;q.fillRect(0,0,64,64);
 mats.shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false});
 ground=group(scene);
 box(ground,mat(0xa6b4b8),0,-6.6,-5,400,1,400);
 const s=mesh(ground,geos.plane=new T.PlaneGeometry(1,1),mats.shadow,0,-6,0);s.rotation.x=-pi/2;s.scale.set(125,140,1);
 cab=group(scene);
 box(cab,inox,0,24,-52,58,62,1);
 box(cab,dark,0,23,-51,48,50,.8);
 box(cab,inox,0,24,-50.7,46,48,.6);
 for(const sign of [-1,1]){
  box(cab,inox,28*sign,25,-26,2,62,53);
  box(cab,chrome,28*sign,25,.5,2.2,62,1.4);
  box(cab,rubber,26.65*sign,25,-1.1,.6,60,1);
  for(const y of [0,25.25,29,49]){
   box(cab,dark,26*sign,y,-25,.8,2,49);
   box(cab,chrome,25.8*sign,y+.72,-25,1,.45,49)
  }
  for(let y=-3;y<54;y+=7)cyl(cab,dark,28*sign,y,1.3,.32,.2).rotation.x=pi/2
 }
 basePlate=box(ground,inox,0,-4.24,-26,57,3,52);
 sectionFrame=group(scene);
 box(sectionFrame,inox,0,25,-51.8,56,60,1.3);
 box(sectionFrame,wire,0,55.25,-26,56,.48,51);
 for(const sign of [-1,1]){
  rod(sectionFrame,wire,[sign*26,-3,-.25],[sign*26,55,-.25],.28);
  rod(sectionFrame,dark,[sign*26,-3,-51],[sign*26,55,-51],.45)
 }
 batch(sectionFrame);
 box(cab,chrome,0,55.8,-26,58,1.6,53);
 box(cab,mat(0x414d56),0,56.8,-26,59,.85,54);
 box(cab,rubber,0,54.6,0,54,1,1);
 // Porte et doseur
 door=group(scene);
 box(door,inox,0,-4,28.5,57,2.7,57);
 box(door,dark,0,-4.3,57,57,2,.5);
 for(const x of [-27,27]){box(door,chrome,x,-2.4,28,1,.85,55);for(let z=5;z<55;z+=10)cyl(door,dark,x,-1.94,z,.27,.16)}
 box(door,dark,-4,-2.32,53,19,.75,6);box(door,rubber,-7,-1.88,53,11,.45,5.4);
 for(let i=0;i<6;i++)box(door,wire,-11+i*1.55,-1.61,53,.25,.1,4);
 cyl(door,rubber,2,-1.87,53,2.3,.8);box(door,mint,2,-1.43,53,.6,.14,3.3);batch(door);batch(cab);door.traverse(a=>a.receiveShadow=true);cab.traverse(a=>a.receiveShadow=true);
}
function rack3(j){
 const rack=group(scene),g=group(rack),h=[6.6,5,2][j];
 for(let i=-24;i<=24;i+=j===2?1.5:2){
  if(!j&&Math.abs(i*level.width/48)<2.06){
   for(const sign of [-1,1])rod(g,wire,[i,-.13,sign*2.08*48/level.depth],[i,-.13,sign*24],.12)
  }else rod(g,wire,[i,-.13,-24],[i,-.13,24],.12);
  for(const a of [-24.53,24.53])rod(g,wire,[i,0,a],[i,h,a],.12)
 }
 for(let z=-24;z<=24;z+=4){
  if(!j&&!z){
   for(const sign of [-1,1])rod(g,wire,[sign*2.08*48/level.width,-.34,z],[sign*24,-.34,z],.115)
  }else rod(g,wire,[-24,-.34,z],[24,-.34,z],.115);
  for(const a of [-24.53,24.53])rod(g,wire,[a,0,z],[a,h,z],.12)
 }
 for(const t of [-1,1]){
  for(const y of [0,h*.5,h]){
   rod(g,wire,[24.53*t,y,-24.53],[24.53*t,y,24.53],.17);
   rod(g,wire,[-24.53,y,24.53*t],[24.53,y,24.53*t],.17)
  }
  box(g,chrome,25*t,.45,0,1,1.2,47.5);
  for(const z of [-20,0,20]){
   cyl(g,rubber,25.2*t,0,z,1.26,1.1).rotation.z=pi/2;
   cyl(g,chrome,25.8*t,0,z,.65,.2).rotation.z=pi/2
  }
 }
 const handle=box(g,rubber,0,h*.69,24.78,16,2.55,1.45);handle.userData.handle=true;handle.userData.keep=true;
 box(g,mint,0,h*.69,25.54,6,.34,.1);

 batch(g);
 const width=level.width,deep=level.racks[j].depth;
 g.scale.set(width/48,1,deep/48);
 for(const [x,z,a,b,k] of level.racks[j].stops){
  if(k==='shelf')continue;
  if(k==='arm'){
   if(!x&&!z)for(const d of [-2.08,2.08]){
    rod(rack,amber,[d,-.14,-2.08],[d,-.14,2.08],.12);
    rod(rack,amber,[-2.08,-.14,d],[2.08,-.14,d],.12)
   }
   continue
  }
  if(k==='tab'){box(rack,red,x,-.22,z,a,.1,b);continue}
  const height=({arm:level.chapter===9?5:2,wall:j===2?3:11,broken:6,tab:3})[k];
  box(rack,dark,x,height*.5,z,a,height,b);
  box(rack,k==='tab'?red:k==='arm'?chrome:amber,x,height,z,a*.87,.09,b*.88)
 }
 if(!j){
  if(level.pro)for(let x=5;x<=width/2-2;x+=3)for(let z=2-deep/2;z<=-10;z+=4)cyl(rack,mat(0x985cdd),x,-.36,z,.6,.6);
  rack.pins=pinsFor(level).map(([x,z])=>{
   const t=group(rack,x,0,z);
   rod(t,wire,[0,0,0],[0,9.84,-1.1],.175).userData.pin=true;
   cyl(t,amber,0,.35,0,.27,.7).userData.pin=true;return t
  })
 }else if(j===1){
  for(let z=2-deep/2;z<deep/2;z+=5)rod(rack,mint,[-width/2-.3,4,z],[-width/2-.3,7,z-2],.22);
  if(level.chapter===5)rack.shelves=[-1,1].map(sign=>{
   const shelf=group(rack,width/2,10,sign*deep/4);
   for(let z=1-deep/4;z<deep/4;z+=2)rod(shelf,dark,[0,0,z],[-8,0,z],.115);
   rod(shelf,dark,[-8,0,-deep/4],[-8,0,deep/4],.19);
   return batch(shelf)
  })
 }else for(let x=1-width/2;x<=width/2;x+=3)box(rack,dark,x,-.37,0,.55,.4,deep-1);
 rack.load=group(rack);
 return rack
}
function clearTree(node){
 node.traverse(o=>{if(o.isInstancedMesh)o.dispose()});node.removeFromParent()
}
let previewArm=null,armState=[],pumpStart=0;
function sprayAssembly(a){
 const g=group(washGroup),R=a.radius;
 const hub=mat(0x284452,.28,.34),blade=mat(0x448e9e,.4,.29);
 cyl(g,hub,0,0,0,1.66,1.16);
 cyl(g,chrome,0,.53,0,1,.13);
 // Axes reliés au fond, au panier haut et à la voûte.
 const anchor=a.id===0?-2.74:a.id===1&&groups.length>1?a.y+3.75:[0,23.2,50.32,56.9][groups.length];
 cyl(g,hub,0,(a.y+anchor)*.5-a.y,0,.75,Math.abs(anchor-a.y));
 const sign=(a.id===2||a.id===1&&groups.length===1)?-1:1;
 box(g,blade,0,0,0,2*R-.14,.75,1.84);
 for(const side of [-1,1]){
  box(g,chrome,0,0,side*.9,2*R-.22,.39,.1);
  box(g,hub,side*(R-.64),0,0,1.1,.89,1.86)
 }
 g.streams=[];g.shells=[];
 const water=mat(0x61d6ff,.04,.16,.78);
 for(let i=-6;i<=6;i++){
  if(!i)continue;
  const x=i*(R-1.6)/6;
  cyl(g,hub,x,sign*.43,0,.28,.19,.34,10);
  const line=cyl(g,water,x,0,0,.112,1,.064,6);
  line.visible=false;line.userData.jet=true;line.renderOrder=1;
  g.streams.push({line,x,side:i%2?1:-1})
 }
 for(const stream of g.streams)stream.line.userData.keep=true;
 batch(g);
 g.traverse(o=>{if(o.isMesh&&!o.userData.jet)g.shells.push([o,o.material])});
 g.warning=rim(g,mat(0xff4a21,.1,.4,.84),0,0,0,R,.12);
 g.warning.visible=false;g.warning.renderOrder=8;
 return g
}
function refreshArms(){
 const s=showSample?level.solution:settings,arms=rotors(level,s);
 armState=arms.map(a=>({...a,hit:false,impact:0}));
 for(const obj of items){
  const pos=showSample?(trap(obj.type)?null:obj.goal):draft&&selected===obj?draft:obj.pos;
  const rack=showSample?obj.home:draft&&selected===obj?r:obj.r;
  if(!pos||pos.error)continue;
  for(const a of contacts(level,s,obj.type,pos,rack,arms)){
   const state=armState[a.id];
   if(state.hit)continue;
   const cell=geometry(obj.type,pos).cells.find(b=>sweep(b,pos.x,(pos.y||0)+bases(s)[rack],pos.z,a));
   state.hit=true;state.impact=-Math.atan2(pos.z+cell[2],pos.x+cell[0])
  }
 }
}
function drawArms(t){
 const elapsed=Math.max(0,t-pumpStart),active=busy&&elapsed>380;
 for(const [j,g] of washGroup.children.entries()){
  const a=armState[j],bad=a.hit||previewArm===j;
  const middle=j===1&&groups.length>1;
  g.position.set(0,middle?groups[1].position.y-4.15:a.y,middle?groups[1].position.z:-level.depth*.535);
  if(g.alerted!==bad){
   g.alerted=bad;g.warning.visible=bad;
   for(const [o,m] of g.shells)o.material=bad?mat(0xff451c,.12,.32):m
  }
  g.rotation.y=bad?a.impact+(active?.22*Math.abs(Math.sin(elapsed*.012)):0):active?(elapsed-380)*[.004,-.0048,.0055][j]:-1.08;
  const c=Math.cos(g.rotation.y),sn=Math.sin(g.rotation.y),sign=(j===2||j===1&&groups.length===1)?-1:1;
  for(const {line,x,side} of g.streams){
   line.visible=active;
   if(!active)continue;
   const origin=V(x,.54*sign,0);
   const length=(bad?4:j===2?25:22)+Math.sin(elapsed*.015+x);
   const d=V(x*side*.28,sign*length,side*4);
   const start=[x*c,a.y+origin.y,-x*sn],dir=[d.x*c+d.z*sn,d.y,d.z*c-d.x*sn];
   let end=1;
   for(const obj of cycle.solids){
    if(entry(start,dir,obj.b)>=end)continue;
    for(const part of obj.cells)end=Math.min(end,entry(start,dir,part))
   }
   line.position.copy(origin).addScaledVector(d,end/2);
   line.scale.y=d.length()*end;
   line.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
  }
 }
}
function buildMachine(){
 setup3();groups.forEach(clearTree);groups=level.racks.map((_,i)=>rack3(i));
 cab.scale.set(level.width/48,[0,.422,.915,1.035][groups.length],level.depth/48);
 door.scale.set(level.width/48,1,level.depth/48);
 sectionFrame.scale.copy(cab.scale);
 basePlate.scale.set(57*level.width/48,3,52*level.depth/48);basePlate.position.z=-26*level.depth/48;
 if(washGroup)clearTree(washGroup);
 washGroup=group(scene);
 for(const a of rotors(level,settings))sprayAssembly(a);
 previewArm=null;
 tracks.fill(0);openRack(0)
}
function openRack(j){
 r=j;tracks.fill(0);tracks[j]=1;draw()
}
function orient(o,k,p){
 o.position.set(p.x,p.y||0,p.z);o.rotation.y=-p.rot*pi/2;
 o.pivot.rotation.x=angle(k,p);
 o.pivot.position.y=geometry(k,p).lift;
 o.body.position.y=-TYPES[k][2]/2
}
// Limiter les détails décoratifs à l'enveloppe physique, y compris les rebords.
function fitted(k){
 const model=dish3(k),wrap=group(),b=new T.Box3().setFromObject(model);
 const size=b.getSize(V()),mid=b.getCenter(V());
 const g=geometry(k,{rot:0}),ref=g.bounds,margin=.035;
 const scale=['x','y','z'].map((axis,i)=>Math.min(1,(ref[i+3]-margin)/Math.max(size[axis],.001)));
 model.scale.set(...scale);
 model.position.set(ref[0]-mid.x*scale[0],ref[1]-mid.y*scale[1],ref[2]-mid.z*scale[2]);
 wrap.add(model);return wrap
}
function spawn(g,a,p){
 const k=a.type,o=group(g);
 const b=(templates[k]??=fitted(k)).clone();o.body=b;o.pivot=group(o);o.pivot.add(b);orient(o,k,p);
 o.userData.item=a;
 return o
}
function halo(g,k,p,color){
 const o=group(g);
 for(const [x,y,z,w,h,d] of boxes(k,p)){
  geos.border??=new T.EdgesGeometry(new T.BoxGeometry());
  const l=new T.LineSegments(geos.border,mats['edge'+color]??=new T.LineBasicMaterial({color,depthTest:false,transparent:true,opacity:.78}));
  l.scale.set(w,h,d);l.position.set(x,y,z);l.renderOrder=10;o.add(l)
 }
 return o
}
// Grouper les copies du même maillage. Les maillages originaux restent
// disponibles pour le raycasting et les mouvements de la pièce sélectionnée.
function unbatchLoad(g){
 if(!g.instances)return;
 for(const {inst,meshes} of g.instances){
  for(const mesh of meshes)mesh.visible=true;
  clearTree(inst)
 }
 g.instances=null
}
function batchLoad(g){
 const buckets=new Map();
 g.load.updateWorldMatrix(true,true);
 const inv=g.load.matrixWorld.clone().invert();
 for(const child of g.load.children){
  if(child.userData.highlight||child.userData.item===selected)continue;
  child.traverse(m=>{
   if(!m.isMesh||m.isInstancedMesh||!m.visible||m.material.transparent&&m.material!==mats.shadow)return;
   const key=m.material.id+'/'+m.geometry.id;
   if(!buckets.has(key))buckets.set(key,[]);
   buckets.get(key).push(m)
  })
 }
 g.instances=[];
 const buf=new T.Matrix4();
 for(const meshes of buckets.values()){
  if(meshes.length<3)continue;
  const source=meshes[0],inst=new T.InstancedMesh(source.geometry,source.material,meshes.length);
  inst.castShadow=source.castShadow;inst.receiveShadow=source.receiveShadow;
  inst.raycast=()=>{};inst.frustumCulled=false;
  meshes.forEach((m,i)=>{inst.setMatrixAt(i,buf.multiplyMatrices(inv,m.matrixWorld));m.visible=false});
  g.load.add(inst);g.instances.push({inst,meshes})
 }
}
function sync(){
 refreshArms();
 renderer.shadowMap.needsUpdate=true;
 const s=showSample?level.solution:settings;
 for(const [j,g] of groups.entries()){
  unbatchLoad(g);const retained=new Set();
  for(const node of [...g.load.children]){
   const a=node.userData.item;
   // Ne pas reconstruire les objets immobiles lors d'un geste sur leur voisin.
   if(a&&a!==selected&&!node.userData.highlight&&!busy&&!showSample&&!report&&!a.dirty&&
      a.pos&&node.userData.savedPose===a.pos&&items.includes(a)&&a.r===j){
    retained.add(a);a.obj=node
   }else clearTree(node)
  }
  g.targetY=bases(s)[j];
  if(j===0)g.goalFold=s.fold?-pi/2:0;
  if(j===1)g.goalShelf=s.shelf?0:-pi/2;
  for(const a of items){
   if(retained.has(a))continue;
   const p=showSample?a.goal:a.pos;
   if((showSample?a.home:a.r)!==j||(!showSample&&draft&&a===selected)||!p||(showSample&&trap(a.type)))continue;
   const o=spawn(g.load,a,p);
   if(!showSample)a.obj=o;
   if(!showSample&&!busy&&!report&&!a.dirty)o.userData.savedPose=p;
   o.userData.highlight=a===selected;
   o.traverse(q=>{if(q.isMesh){q.castShadow=!q.material.transparent;q.receiveShadow=!q.material.transparent;if(q.material.transparent)q.renderOrder=q.material===edge?3:2}});
   const [,,,w,h,d]=parts[a.type][0];
   const shadow=mesh(o,geos.plane,mats.shadow,0,-.055,0);shadow.rotation.x=-pi/2;shadow.scale.set(w*1.17,d*1.22,1);shadow.raycast=()=>{};
   if(!showSample&&(report||busy&&cycle?.reveal)){
    o.body.traverse(q=>{
     if(!q.isMesh)return;
     const key=(a.dirty?'dirty':'shine')+q.material.uuid;
     if(!mats[key]){
      const m=mats[key]=q.material.clone();
      if(a.dirty){m.color.set(0xff7623);m.emissive.set(0xcb3b00);m.opacity=.98;m.metalness=.08}
      else {m.roughness=.08;m.emissive.set(0x164249);m.envMapIntensity=1.6}
     }
     q.material=mats[key]
    })
   }else if(!showSample&&a.dirty)o.body.traverse(q=>{if(q.isMesh)q.material=amber});
   if(!showSample&&a===selected)direction(o,a.type,p,false)
  }
  batchLoad(g);
 }
 if(draft&&selected&&!showSample){
  const obj=spawn(groups[r].load,selected,draft);
  selected.obj=obj;paint(obj,draft.error);direction(obj,selected.type,draft,draft.error)
 }
 if(guidePiece&&!showSample&&!trap(guidePiece.type)){
  const g=groups[guidePiece.home].load,obj=spawn(g,guidePiece,guidePiece.goal);
  obj.traverse(q=>{if(q.isMesh){q.material=mat(0x58faca,.05,.15,.53);q.raycast=()=>{}}});
  halo(g,guidePiece.type,guidePiece.goal,0x11ffe1)
 }
 draw()
}
function fitCanvas(){
 if(!renderer||!level)return;
 const host=$('stage');if(!host)return;
 if(renderer.domElement.parentElement!==host)host.prepend(renderer.domElement);
 const w=host.clientWidth,h=host.clientHeight;
 if(w&&h){
 const old=renderer.getSize(new T.Vector2());
 if(old.x!==w||old.y!==h||renderer.domElement.width!==Math.floor(w*renderer.getPixelRatio()))renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();draw()}
}
window.addEventListener('resize',fitCanvas);
function draw(){if(!queued){queued=true;requestAnimationFrame(frame)}}
let last=0,focus=0;
function frame(t){
 queued=false;if(!level||!renderer)return;
 const dt=clip((t-last)/1000,.01,.35);last=t;
 let more=false;
 function ease(v,to,speed=8){if(Math.abs(to-v)<.002)return to;more=true;return v+(to-v)*(1-Math.exp(-dt*speed))}
 for(const [j,g] of groups.entries()){
  if(Math.abs(g.position.z-(-level.depth*.535+(level.depth+4)*tracks[j]))>.002||Math.abs(g.position.y-g.targetY)>.002)renderer.shadowMap.needsUpdate=true;
  g.position.z=ease(g.position.z,-level.depth*.535+(level.depth+4)*tracks[j]);
  g.position.y=ease(g.position.y,g.targetY);
  if(g.pins)for(const p of g.pins){
   p.rotation.x=ease(p.rotation.x,g.goalFold,12);
   p.position.y=ease(p.position.y,g.goalFold?-.54:0,12);
   p.scale.y=ease(p.scale.y,g.goalFold?.26:1,12);
   p.scale.z=ease(p.scale.z,g.goalFold?.1:1,12)
  }
  if(g.shelves)for(const shelf of g.shelves)shelf.rotation.z=ease(shelf.rotation.z,g.goalShelf,10)
 }
 for(const key of ['yaw','pitch','zoom'])visual[key]=ease(visual[key],orbit[key],18);
 const {yaw,pitch,zoom}=visual;
 focus=ease(focus,(Math.abs(Math.sin(yaw))>.78&&pitch<.52)||busy?groups.at(-1).targetY*.5:groups[r].targetY);
 const profile=Math.abs(Math.sin(yaw))>.78&&pitch<.52;
 const dist=(profile?1.83:1)*(busy&&groups.length>1?1.32:1)*Math.max(level.width/48,level.depth/48)*(Math.abs(Math.sin(yaw))<.05||pitch>1.53?103:121)/zoom*Math.max(1,1/cam.aspect);
 const target=V(0,focus+(r===2?2:7),level.depth*(busy?-.535:profile?0:.49));
 cam.position.set(Math.sin(yaw)*Math.cos(pitch)*dist,Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist).add(target);
 cam.lookAt(target);cam.updateMatrixWorld();
 cab.visible=!busy&&!profile&&(Math.cos(yaw)>-.18||pitch>1.22);
 sectionFrame.visible=profile||busy&&Math.cos(yaw)>0&&pitch<.45;
 drawArms(t);if(busy)more=true;
 renderer.render(scene,cam);
 
 if(more)draw()
}
// Le repère d'orientation reste visible même sur les formes de révolution.
function direction(obj,k,p,invalid){
 const b=geometry(k,p).bounds;
 const color=invalid?0xe53529:0x00896c;
 const m=mats['arrow'+color]??=new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false,transparent:true});
 const z=Math.min(8,TYPES[k][3]*.5)+.6,y=b[1]+b[4]/2+.3;
 for(const sign of [-1,1]){
  const bar=rod(obj,m,[sign*.92,y,z-.9],[0,y,z],.2);
  bar.renderOrder=30;bar.raycast=()=>{}
 }
}
function paint(obj,error){
 const m=error?mat(0xff352e,.08,.28,.8):mat(0x0ae7a1,.12,.23,.7);
 m.depthTest=!error;
 obj.body.traverse(q=>{if(q.isMesh){q.material=m;q.renderOrder=error?12:5}})
}
// Miniatures issues des mêmes maillages que les objets manipulables.
const pics=new Map();
function thumbnails(){
 const display=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio();
 for(const cv of document.querySelectorAll('[data-thumb]')){
  const k=cv.dataset.thumb;
  if(!pics.has(k)){
   const sc=new T.Scene();sc.background=new T.Color(0xe9f1f5);sc.environment=scene.environment;
   sc.add(new T.HemisphereLight(0xffffff,0x899aa4,1.1));
   const light=new T.DirectionalLight(0xfff9ea,1.35);light.position.set(6,10,9);sc.add(light);
   const item=spawn(sc,{type:k},{x:0,z:0,rot:0});
   const bounds=new T.Box3().setFromObject(item),center=bounds.getCenter(V());
   const size=bounds.getSize(V()).length();
   const c=new T.PerspectiveCamera(38,1.25,.1,180);
   c.position.copy(center).addScaledVector(V(.52,.81,1).normalize(),size*1.49);c.lookAt(center);
   renderer.setViewport(0,0,160/ratio,128/ratio);renderer.render(sc,c);
   const ctx=cv.getContext('2d');ctx.drawImage(renderer.domElement,0,renderer.domElement.height-128,160,128,0,0,160,128);
   const cache=document.createElement('canvas');cache.width=160;cache.height=128;
   cache.getContext('2d').drawImage(cv,0,0);pics.set(k,cache);clearTree(item)
  }else cv.getContext('2d').drawImage(pics.get(k),0,0)
 }
 renderer.setViewport(0,0,display.x,display.y)
}
