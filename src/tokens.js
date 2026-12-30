import {TAU,prop} from './art.js'
import {globe,disc,arc} from './metal.js'

const {sin,cos}=Math
const black=0x122239,gold=0xffbd3c,red=0xf8411d,paper=0xfff0cc,teal=0x5fffb1,sky=0x68edff,blue=0x1675b6

function film(b,spool){
 b.box(0,-1.7,-.28,8.48,4.76,.97,black)
 b.box(0,-1.7,.24,7.99,4.38,.22,red)
 b.box(0,-1.7,.4,7.69,3.98,.2,black)
 b.face([[-.95,-3,.94],[-.95,-.31,.94],[1.55,-1.71,.94]],gold)
 b.face([[4,-1.26,.1],[6.62,.17,.1],[6.62,-3.59,.1],[4,-2.16,.1]],teal)
 for(let i=0;i<8;i++)for(const d of [-1,1])globe(b,d*3.71,.13-.52*i,.55,.13,.13,.09,paper,6,3)
 for(const i of [-1,1]){
  const reel=i>0?spool:b
  const x=i>0?0:-2.18,y=i>0?0:2.37
  disc(reel,x,y,-.1,2.14,.55,black)
  disc(reel,x,y,.26,1.9,.27,i>0?gold:paper)
  disc(reel,x,y,.43,.39,.2,red)
  for(let n=0;n<6;n++)disc(reel,x+1.17*cos(n*TAU/6),y+1.17*sin(n*TAU/6),.42,.51,.21,black,12)
 }
}
function ferry(b,boat){
 for(let i=0;i<5;i++){
  const y=-3.6+i*.34
  arc(b,u=>[-5.8+11.6*u,y+.21*sin(u*TAU+i),.21+i*.13],31,.12,[sky,teal,blue,teal,paper][i])
 }
 boat.face([[-4.56,-2,0],[4.56,-2,0],[5.98,-.21,0],[-5.86,-.21,0]],red)
 boat.box(0,-.52,.11,11.38,.27,.11,paper)
 boat.box(0,-.06,.02,11.96,.29,.12,black)
 for(let k=0;k<2;k++){
  const y=.83+k*1.77
  boat.box(0,y,-.21,8.86-2.24*k,1.59,1.44,paper)
  boat.box(0,y+.87,0,9.95-2.24*k,.3,1.57,red)
  for(let i=k-3;i<=3-k;i++)boat.box(1.151*i,y,.69,.88,1,.195,black)
 }
 for(const i of [-1,1]){
  boat.box(i*1.2,4.14,.09,1.18,1.16,.51,gold)
  boat.box(i*1.2,4.74,.22,1.18,.27,.36,black)
 }
}
function spy(b,blade){
 globe(b,0,-.42,0,4.65,2.68,1.39,blue)
 globe(b,0,-1.27,.28,4.53,1.95,1.22,paper)
 globe(b,0,-1.54,1.67,2.92,1.19,.25,black)
 for(const s of [-1,1]){
  b.face([[s*3,-.13,0],[s*6.86,-2.11,0],[s*4.09,.94,0]],blue)
  globe(b,s*2.35,.61,1.21,.68,.78,.28,black)
  globe(b,s*2.25,.84,1.53,.168,.17,.1,paper)
  b.rod([s*1.35,.89,1.71],[s*3.07,1.89,1.56],.19,black,6)
 }
 for(const s of [-1,1])for(let j=-3;j<=3;j++){
  const x=.71*j,z=2.11,y=-1.52+s*(1.05-.08*j*j)
  b.face([[x-.35,y,z],[x+.35,y,z],[x,y-s*.61,z]],paper)
 }
 b.box(0,2.71,0,.39,1.36,.71,black)
 b.box(0,3.26,0,2.04,.44,1.12,gold)
 for(const i of [-1,1]){
  blade.box(3*i,0,0,5.84,.22,.73,black)
  blade.box(5.33*i,0,0,.71,.22,.75,red)
 }
 globe(blade,0,.18,0,.53,.44,.51,paper)
}
function wing(b,kite){
 for(const r of [5.06,5.52])arc(b,u=>[cos(u*TAU)*r,sin(u*TAU)*r,-2.44],60,r>5.3?.12:.29,r>5.3?paper:gold)
 for(const i of [-1,1]){
  kite.face([[0,2.68,2.37],[6.47*i,1.85,-1.31],[.6*i,-1.57,-1.13]],i===1?paper:teal)
  kite.face([[0,2.68,2.37],[.6*i,-1.57,-1.13],[0,-2.62,-1.08]],i===1?gold:red)
  kite.face([[4.52*i,1.47,-.41],[3.62*i,2.22,.31],[4.37*i,2.15,-.02]],red)
  kite.rod([i*4.31,1.8,0],[0,-1.73,1.24],.05,black)
 }
 globe(kite,0,-1.94,1.4,.78,.84,.83,red)
 globe(kite,0,-1.76,2.08,.76,.32,.25,black)
}
function flags(b,bolt){
 for(const d of [-1,1]){
  b.rod([-4*d,-4.24,0],[4.5*d,4.57,0],.17,gold)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   const point=(x,y)=>[d*(4.42-.78*y+.69*x),4.47-.81*y-.77*x+.29*sin(x*1.75),.36]
   b.face([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],(i+j)%2?black:d>0?teal:paper)
  }
 }
 disc(b,0,-.42,.57,2.74,.3,black)
 disc(b,0,-.42,.81,2.41,.2,red)
 bolt.face([[-.43,2.63,0],[1.62,2.63,0],[.12,.28,0],[-1.55,.28,0]],gold)
 bolt.face([[-1.55,.34,0],[1.57,.34,0],[-.01,-.68,0],[-1.87,-.68,0]],gold)
 bolt.face([[-.18,-.56,0],[1.57,.34,0],[-.96,-2.84,0]],gold)
}
const icons={takeover:flags,palace:film,money:spy,run:ferry,air:wing}
export function emblem(id,finish){
 const base=prop('Souvenir'),part=prop('Motion')
 icons[id](base,part)
 const root=finish(base),m=finish(part)
 root.add(m)
 return {root,play(t){
  if(id==='air'){m.rotation.z=.21*sin(t*1.79);m.position.z=1.16;m.position.y=.36*sin(t*1.61)}
  if(id==='money'){m.position.y=3.63;m.rotation.y=t*4.6}
  if(id==='takeover'){m.position.set(0,-.33,1.08);m.scale.setScalar(1+.15*sin(t*5))}
  if(id==='run'){m.position.y=.29*sin(t*2);m.rotation.z=.044*cos(t*2)}
  if(id==='palace'){m.position.set(2.19,2.37,0);m.rotation.z=-t*1.69}
 }}
}
