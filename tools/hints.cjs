// Exercice du moteur de jeu sans rendu WebGL, pour tester les indices sur les 300 niveaux.
const fs=require('node:fs'),path=require('node:path');
const src=['levels','physics','wash','game'].map(k=>fs.readFileSync(path.join(__dirname,'../js',k+'.js'),'utf8')).join('\n').split("document.addEventListener('click'")[0];
const stubs=`
const paths={},location={pathname:''},document={getElementById(){}},orbit={},groups=[],buildMachine=()=>{};
let focus,showSample;
function openRack(j){r=j}
`;
const cases=`
render=()=>{};free=true;
for(let i=0;i<300;i++){
 start(i);
 for(let j=0;j<items.length+4&&!items.every(placed);j++){hint();hint()}
 const result=simulate(level,items,settings);
 if(!items.every(placed)||result.score<6||result.blocked.length)throw Error('Indice au niveau '+(i+1))
}
console.log('300 niveaux terminés avec les indices');
start(90);
const bin=items.find(a=>a.type==='X');
select(bin);turn(bin,false);
if(!draft?.error||draft.rot!==1)throw Error('Rotation invalide non représentée');
turn(bin,false);
if(draft||bin.pos.rot!==2)throw Error('Retour en position valide');
place(bin,{x:6,z:0,y:0,rot:1,pose:0});
if(draft||bin.pos.x!==6||bin.pos.rot!==1)throw Error('Bac');
select(null);change('fold');change('high');
if(!settings.fold||!settings.high)throw Error('Réglages');
console.log('Rotation du bac, déplacement et réglages vérifiés');
`;
new Function(stubs+src+cases)();
