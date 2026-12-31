const fs=require('node:fs'),path=require('node:path');
const src=['levels','physics','wash'].map(k=>fs.readFileSync(k==='levels'&&process.argv[2]?process.argv[2]:path.join(__dirname,'../js',k+'.js'),'utf8')).join('\n');
const tests=`
const signatures=new Set(),types=new Set(),scores4=[];
for(const [i,l] of LEVELS.entries()){
 const list=inventory(l);
 for(const a of list){a.hand=trap(a.type);a.pos=a.hand?null:a.goal;types.add(a.type)}
 signatures.add(l.chapter+':'+l.racks.map(q=>q.pieces.map(v=>v[0]).sort().join('')).join('/'));
 const [low,high]=i<30?[55,65]:i<100?[70,80]:i<200?[82,90]:[92,98];
 assert(l.density>=low&&l.density<=high,'densité '+(i+1));
 for(const a of list)if(a.pos){
  const err=invalid(l,list,a,a.pos,l.solution);
  assert(!err,[i+1,a.type,err].join(' '));
  if(a.type==='I'){
   const bin=list.find(v=>v.type==='X');
   const p=socket(bin.pos,a.pos.slot);
   assert(Math.hypot(p.x-a.pos.x,p.z-a.pos.z)<.001,'bac '+(i+1))
  }
 }
 const res=simulate(l,list,l.solution);
 assert(!res.blocked.some(x=>x.startsWith('arm')),'Hélice '+(i+1)+' '+res.blocked);
 assert(res.score>=6,'lavage '+(i+1));scores4.push(res.score);
}
assert(signatures.size===300&&types.size>=41);
console.log('Campagne',signatures.size,types.size,'Min',Math.min(...scores4),'3 étoiles',scores4.filter(n=>n>=9.5).length);
const l=LEVELS[30],s=l.solution;
const item=(type,r=0,x=0,z=0,rot=0,flip=false)=>({type,r,pos:{x,z,rot,flip}});
function expect(test,category){
 const res=simulate(l,test,s);
 assert(res.lines[category].loss>0,'critère '+category)
}
expect([item('B',0,8,7,0,true)],0);
expect([item('E',0,0,9)],0);
expect([item('E',0,0,-8),item('E',0,0,-10)],1);
expect([item('B'),item('b')],1);
expect([item('s',1,0,l.depth/2-3)],2);
expect([item('I')],2);
expect([item('T',0,8,7)],2);
const lid=item('B',2,5,3);
assert(simulate(LEVELS[90],[lid],LEVELS[90].solution).blocked.includes('arm2'));
assert(!simulate(l,[item('I',0,7,5)],s).blocked.length);
assert(!simulate(LEVELS[90],[item('R',0,8,2)],{high:true}).blocked.length);
assert(simulate(LEVELS[90],[item('R',0,8,2)],{high:false}).blocked.includes('arm1'));
expect([item('p'),item('B',1)],3);
expect([item('J')],4);
expect([item('D')],4);
expect([item('T',1)],4);
assert(simulate(l,[{type:'D',hand:true}],s).score===10);
assert(!crosses(solid('T',{x:0,z:0,rot:0}),{b:[2,15,0,1,1,1]}));
assert(crosses(solid('T',{x:0,z:0,rot:0}),{b:[0,15,0,1,1,1]}));
assert(!crosses(solid('H',{x:0,z:0,rot:0}),solid('b',{x:10,z:-1,rot:0})));
assert(crosses(solid('H',{x:0,z:0,rot:0}),solid('V',{x:10,z:-1,rot:0})));
assert.deepStrictEqual([5.9,6,7.9,8,9.4,9.5,10].map(thresholds),[0,1,1,2,2,3,3]);
let total=0;
for(const k of Object.keys(TYPES))for(let pose=0;pose<4;pose++)for(let rot=0;rot<4;rot++){
 const geom=geometry(k,{pose,rot});
 assert(geom.bounds.every(Number.isFinite));
 assert(Math.abs(geom.bounds[1]-geom.bounds[4]/2)<.0001);
 const next=geometry(k,{pose,rot:(rot+1)%4});
 assert(Math.abs(next.bounds[3]-geom.bounds[5])<.0001);
 assert(Math.abs(next.bounds[5]-geom.bounds[3])<.0001);
 total++
}
const level=LEVELS[90];
for(let r=0;r<3;r++)for(const type of ['b','I','E','F']){
 const p={x:5,z:1,y:0,rot:0,pose:0};
 assert(!invalid(level,[],{type,r},p,level.solution));
}
assert(invalid(level,[],{type:'E',r:2},{x:0,z:0,rot:0,pose:2},level.solution));
assert(Math.abs(geometry('E',{pose:2,rot:0}).bounds[4]-16)<.00001);
assert(Math.abs(geometry('E',{pose:0,rot:0}).bounds[4]-2)<.00001);
// Chaque incident est accessible en jeu, tout en étant distinct des collisions dures.
const adverse=[['I',0,0,0,2],['R',0,8,2,2],['B',2,5,3,0]];
for(const [id,[type,r,x,z,pose]] of adverse.entries()){
 const s={fold:true,high:false},a={type,r,pos:seat(type,{x,z,rot:0,pose},r)};
 assert(!invalid(level,[a],a,a.pos,s));
 const result=simulate(level,[a],s);
 assert.deepStrictEqual(result.blocked,['arm'+id]);
 assert(result.errors[0].includes(rotors(level,s)[id].name));
 assert(result.lines[2].loss===35);
}
for(const arm of rotors(level,{high:false})){
 assert(sweep([0,arm.y,0,.2,.3,.2],arm.radius,0,0,arm));
 assert(!sweep([0,arm.y,0,.2,.3,.2],arm.radius+.2,0,0,arm));
 assert(!sweep([0,arm.y+1,0,.2,.3,.2],0,0,0,arm))
}
console.log(total,'orientations et transferts vérifiés');
console.log('Critères, géométrie et étoiles OK');
`;
new Function('assert',src+'\n'+tests)(require('node:assert'));
