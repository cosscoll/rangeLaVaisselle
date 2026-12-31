"""Python 3.10+. Génération avant publication. Aucun Python requis dans le navigateur."""
from pathlib import Path
import json,random,math,collections
ROOT=Path(__file__).resolve().parents[1]
# code, nom, largeur, hauteur, profondeur, profil
catalog="""E Dessert 16 16 2 plate
A Assiette_XL 24 24 2 plate
Q Creuse 18 18 4 plate
q Carrée 16 16 2 square
t Tarte 16 4 16 round
G Gratin 16 6 12 tray
o Plat_ovale 16 6 10 oval
p Plateau 20 2 14 tray
v Verre_bas 6 7 6 glass
V Eau 6 12 6 glass
T Verre_à_pied 8 21 8 stem
f Flûte 6 22 6 stem
M Mug 8 8 8 mug
Y Espresso 4 5 4 mug
Z Carafe 8 17 8 glass
g Gourde 6 17 6 glass
b Ramequin 6 4 6 bowl
B Bol 10 6 10 bowl
r Ramen 14 8 14 bowl
O Saladier 16 11 16 bowl
u Boîte_ronde 10 6 10 round
s Boîte_carrée 10 6 10 box
N Boîte 12 7 8 box
n Couvercle 12 1 8 lid
e Petit_couvercle 8 1 6 lid
C Marmite 14 12 14 pot
c Casserole 10 8 10 saucepan
H Poêle_XL 12 4 12 pan
P Poêlon 10 4 10 pan
w Wok 14 8 14 pan
a Sauteuse 12 7 12 pot
S Passoire 12 8 12 sieve
R Planche 18 24 2 board
m Cake 16 6 6 tray
l Couvercle_inox 12 3 12 lidround
F Fourchette 2 1 16 cut
k Couteau 2 1 18 cut
j Cuillère 4 2 16 spoon
i Petite_cuillère 4 2 12 spoon
K Chef 4 1 24 blade
L Louche 6 4 6 ladle
d Spatule 6 2 6 paddle
W Fouet 4 4 10 whisk
y Éplucheur 6 2 4 peeler
U Pince 4 2 18 tongs
I Couvert 2 17 2 upright
X Bac 12 18 8 bin
D Bois 10 1 20 trap
h Fonte 14 5 14 trap
1 Beurrier 8 3 4 box
2 Mini_boîte 4 3 4 box
3 Repose-couteau 2 1 6 lid
J Japonais 4 1 24 trap"""
C={}
for row in catalog.splitlines():
 k,name,w,h,d,kind=row.split()
 C[k]=[name.replace('_',' '),int(w),int(h),int(d),kind]
names=['Mini-comptoir','Studio 45','Standard 60','Familial','Asymétrique','Dîner de fête','Cuisine du chef','Coloc en vrac','Restaurant XXL','Expert']
sizes=[(32,32),(36,44),(48,48),(48,48),(40,44),(48,48),(48,52),(44,48),(60,60),(48,48)]
def extras(k):
 if k in 'MY':return [(C[k][1]//2+1,0,2,2)]
 if k in 'Ca':return [(s*(C[k][1]//2+1),0,2,6) for s in (-1,1)]
 if k in 'Sc':return [(C[k][1]//2+3,0,6,2)]
 if k in 'HPw':return [(C[k][1]//2+6,-1,12,2)]
 return []
def dims(k):
 w,h,d=C[k][1:4]
 if k in 'LdWy':return w,d+12
 if k in 'MY':return w+2,d
 if k in 'Ca':return w+4,d
 if k in 'Sc':return w+6,d
 if k in 'HPw':return w+12,d
 return w,d
# L'enveloppe de réservation est rasterisée par pas de 2 cm.
def mask(k):
 w,d=dims(k);W,H,D,kind=C[k][1:]
 x0=2 if k in 'Ca' else 0
 cells=set()
 for i in range(0,w,2):
  for j in range(0,d,2):
   x,z=i+1-x0-W/2,j+1-D/2
   take=i>=x0 and i<x0+W and j<D
   if kind in ['round','glass','bowl','stem','mug','pot','saucepan','sieve','pan','oval','lidround']:
    take=(max(abs(x)-1,0)/(W/2))**2+(max(abs(z)-1,0)/(D/2))**2<1
   if k in 'LdWy' and j>=D:take=i==0
   if k in 'jiK' and j>=D//2:take=i==0
   if any(abs(x-a)<c/2+1 and abs(z-b)<e/2+1 for a,b,c,e in extras(k)):take=True
   if take:cells.add((i//2,j//2))
 return cells
MASK={k:mask(k) for k in C}
def orient(k,rot):
 a,b=dims(k);a//=2;b//=2
 cx=(C[k][1]/2+(2 if k in 'Ca' else 0))/2;cz=C[k][3]/4
 cells=MASK[k]
 for _ in range(rot):
  cells={(b-y-1,x) for x,y in cells};cx,cz=b-cz,cx;a,b=b,a
 return a,b,cx,cz,tuple(sorted(cells))
turn={(k,r):orient(k,r) for k in C for r in range(4)}
def bounds(n):
 if n<=30:return 55,65
 if n<=100:return 70,80
 if n<=200:return 82,90
 return 92,98
def generate(n,attempt):
 seed=170003*n+attempt;R=random.Random(seed);ch=(n-1)//30
 w,d=sizes[ch];depths=[d] if ch==0 else [d,d] if ch<3 else [d,d,24 if ch!=8 else 36]
 low,high=bounds(n); hiRise=n>=101 and n%3!=0
 target=low+1+(high-low-2)*((n-1)%30)/29
 if n==300:target=97
 solution=dict(high=hiRise,fold=True,shelf=ch==5)
 L=dict(seed=seed,chapter=ch,model=names[ch],width=w,depth=d,pro=ch in (6,8,9),solution=solution,racks=[])
 total=used=0
 for r,deep in enumerate(depths):
  W,H=w//2,deep//2; grid={(i,j) for j in range(H) for i in range(W)}
  stops=[];pieces=[];load=0
  if r==0:
   stops.append([0,0,4,4,'arm'])
   if ch in (4,7,9):
    stops+=[[-w//2+1,-deep//2+1+4*R.randrange(1,H//2-1),2,2,'wall'] for _ in range(1+ch//4)]
   if ch==7:stops.extend([[5,z,2,2,'broken'] for z in [-15,-9,-3,3]])
   if ch==9:stops.append([9,1,6,2,'arm'])
  if r==1:
   stops.append([-6 if ch==4 else 0,deep//2-2,16 if ch in (4,9) else 8,4,'tab'])
   if ch==5:stops.append([w//2-4,0,8,deep,'shelf'])
  if r==2 and ch>=7:stops.append([1,-deep//2+4,2,8,'wall'])
  for x,z,a,b,k in stops:
   grid={p for p in grid if abs(p[0]*2+1-w/2-x)>=a/2 or abs(p[1]*2+1-deep/2-z)>=b/2}
  capacity=len(grid);total+=capacity
  def stamp(k,i,j,rot=0,apply=True):
   nonlocal load
   a,b,cx,cz,cells=turn[k,rot]
   if i<0 or j<0 or i+a>W or j+b>H:return
   if not (k=='b' and pieces and pieces[-1][0]=='H'):
    for x,y in cells:
     if (i+x,j+y) not in grid:return
   m={(i+x,j+y) for x,y in cells}
   if k=='b' and pieces and pieces[-1][0]=='H':m=m&grid
   if not m<=grid:return
   X,Z=(i+cx)*2-w/2,(j+cz)*2-deep/2
   if k in 'EAQq' and [Z,-X,-Z,X][rot]>0:return
   if k=='G' and L['pro'] and (X<3 or Z>0):return
   if apply:
    grid.difference_update(m);load+=len(m)
    pieces.append([k,X,Z,rot,0])
   return True
  def find(k,turns=(0,1,2,3)):
   starts=sorted(grid,key=lambda a:(a[1],a[0]))
   if R.randrange(2):starts.sort()
   turns=list(turns);R.shuffle(turns)
   for x,y in starts:
    for rt in turns:
     if stamp(k,x,y,rt):return True
   return False
  if r==0:
   if L['pro'] and not stamp('G',W-8,0):return
   if not stamp('X',W-6,H-4):return
   for i in range(1+ch//3):pieces.append(['I',w/2-6+(i%3-1)*3.35,d/2-4+(-1.8 if i<3 else 1.8),0,0,i])
   if not stamp('R' if hiRise else 'E',0,H-1,2):return
   if ch==0:
    if not find('B'):return
    if not find('V'):return
   if ch>=3:
    if not find('H',(0,2)):return
    # Un récipient bas sous le manche, avec un passage vertical réel.
    _,x,z,rot,_=pieces[-1]
    a=1 if not rot else -1
    if not stamp('b',int((x+a*10+w/2-3)//2),int((z-a+deep/2-3)//2)):return
   if n>=101:pieces.append(['DhJ'[n%3],0,0,0,0])
   choices='EQQqPBtNs' if ch<2 else 'CacwSPQqtpomlANs' if hiRise else 'CacwSPQqtpomlENs'
   filler='pGmNsneEq'
  elif r==1:
   if ch==5:
    for z in (-14,14):pieces.append(['Y',w/2-5,z,0,10.25])
   if not hiRise and ch!=6:find(R.choice('Tf'))
   choices='MvVZgbBrOuNsY'
   filler='sNnebv'
  else:
   # Les têtes de deux ustensiles alternent dans un même couloir.
   k=R.choice('Ld')
   if not stamp(k,0,0,0) or not stamp(k,1,0,2):return
   choices='FkjKiWyU'
   filler='npeFk'
  # Résolution gloutonne multi-départs. Chaque essai est reproductible.
  for _ in range(7 if r!=2 else 4):
   if load>=capacity*target*.006:break
   k=R.choice(choices)
   if load+len(MASK[k])<=capacity*target*.01:find(k,(0,2) if r==2 else range(4))
  if n>180:filler+="123"
  while load<capacity*target*.01:
   space=capacity*target*.01-load
   candidates=[k for k in filler if k!='3' or sum(p[0]=='3' for p in pieces)<6];R.shuffle(candidates)
   candidates.sort(key=lambda k:abs(len(MASK[k])-space) if space<55 else -len(MASK[k])+R.random()*20)
   for k in candidates:
    if load+len(MASK[k])<=capacity*high*.01 and find(k,(0,2) if r==2 and k in 'Fk' else range(4)):break
   else:break
  used+=load
  L['racks'].append(dict(name=['Bas','Haut','Tiroir'][r],depth=deep,stops=stops,pieces=pieces))
 L['density']=round(100*used/total,2)
 return L
if __name__=='__main__':
 out=[];seen=set()
 for n in range(1,301):
  a,b=bounds(n);best=None
  for t in range(24):
   l=generate(n,t)
   if not l:continue
   sig=lambda level:(level['chapter'],tuple(''.join(sorted(q[0] for q in rack['pieces'])) for rack in level['racks']))
   if sig(l) in seen:continue
   if best==None or l['density']>best['density']:best=l
   if a<=l['density']<=b:break
  if not best:raise ValueError(n)
  if not a<=best['density']<=b:print('miss',n,best['density'],flush=True)
  seen.add(sig(best));out.append(best)
  if n%30==0:print(n,min(q['density'] for q in out[-30:]),max(q['density'] for q in out[-30:]),flush=True)
 # Le moteur JS est la référence pour les volumes et le balayage des trois hélices.
 import subprocess,tempfile
 with tempfile.TemporaryDirectory(dir=ROOT) as folder:
  candidate=Path(folder)/'levels.js'
  candidate.write_text('const TYPES = '+json.dumps(C,ensure_ascii=False,indent=1)+';\nconst LEVELS = [\n'+',\n'.join(json.dumps(q,ensure_ascii=False) for q in out)+'\n];')

  subprocess.run(['node',str(ROOT/'tools/check.cjs'),str(candidate)],check=True)
  candidate.replace(ROOT/'js/levels.js')
