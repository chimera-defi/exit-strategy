import {TAU,prop} from './art.js'
import {disc,arc,globe} from './metal.js'
import {generator} from './course.js'

const {sin,cos,PI}=Math
const black=0x172241,gold=0xffbb39,red=0xfe4139,white=0xfff1cc,pink=0xff659b,green=0x70e2ae

function temple(b,r){
 b.box(0,-3.3,0,9,.98,2.1,black)
 for(let i=0;i<3;i++){
  const y=-2.9+2.35*i,w=6.9-1.6*i
  b.box(0,y+.87,0,w-1.61,1.8,1.6,red)
  b.box(0,y+.85,.81,w-2.14,1.39,.12,gold)
  for(const s of [-1,1]){
   b.box((w/2-.91)*s,y+.9,.97,.29,1.88,.27,black)
   for(let j=0;j<3;j++)b.box(j*s*(w-2.2)/6,y+1,.89,.071,1.38,.081,red)
  }
  for(const s of [-1,1])for(let q=0;q<7;q++){
   const roof=(k,z,offset)=>[s*w*.61*k/7,y+1.66+.48*(k/7)**3+offset,z]
   b.face([roof(q,1.41,0),roof(q+1,1.41,0),roof(q+1,-1.41,.7),roof(q,-1.41,.7)],black)
   b.face([roof(q,1.41,0),roof(q+1,1.41,0),roof(q+1,1.41,-.144),roof(q,1.41,-.144)],gold)
  }
  b.box(0,y+1.47,.9,w,.19,1.18,black)
 }
 b.cap(0,3.8,0,.25,1.89,gold,6,.026)
 globe(b,0,5.08,0,.25,.25,.25,red)
 for(const s of [-1,1]){
  const x=s*5
  b.rod([x,-3.39,1],[x-.5*s,-1,1],.21,black)
  b.rod([x-.5*s,-1,1],[x+s,1.43,1],.145,black)
  for(let i=0;i<29;i++){
   const a=TAU*r(),d=1.94*r(),f=.46+r()*.36
   globe(b,x+cos(a)*d,.31+s*.93+sin(a)*d*.68,.9+r(),f*1.35,f,f,[pink,0xffacc2,0xffd0c8,0xd53564][i%4],6,4)
  }
  for(let k=0;k<6;k++){
   const j=3.12+k*.62
   globe(b,j*s,-3.61,.91,.65,.59,.79,0xb63b78,7,4)
  }
 }
}
function bridge(b,moon){
 for(const s of [-1,1]){
  const x=s*4.29
  b.box(x,-2,0,1.33,1.04,1.6,black)
  for(let j=0;j<2;j++)b.box(x-.37+j*.74,.67,0,.274,6.52,.62,red)
  for(let j=0;j<4;j++)b.box(x,.01+j*1.21,0,1,.29,.62,red)
  b.box(x,3.99,0,1.13,.14,.67,gold)
 }
 b.box(0,-.8,0,14.4,.4,1.4,red)
 b.box(0,-.49,0,14.4,.073,1.49,gold)
 const k=t=>[t*8.6-4.3,.24+3.45*(t*2-1)**2,.29]
 arc(b,k,20,.103,red)
 for(let i=1;i<20;i++){
  const top=k(i/20)
  b.rod([top[0],-.59,top[2]],top,.033,white)
 }
 for(const s of [-1,1])b.rod([4.3*s,3.79,.29],[7.07*s,-.62,.29],.086,red)
 moon.box(0,0,0,2.06,.53,.73,0xff7443)
 moon.box(0,.52,0,1.88,.55,.72,white)
 for(let j=-1;j<2;j++)moon.box(j*.58,.56,.37,.45,.4,.04,black)
 for(const i of [-1,1])disc(moon,.67*i,-.32,.19,.19,.34,black,8)
}
function skiff(b,sail){
 for(let i=-1;i<=1;i++)arc(b,u=>[(u-.5)*14,2.3-5.67*(2*u-1)**2+.59*i,-.42],24,i===1?.06:.23,i===1?gold:red,7)
 for(let i=0;i<19;i++){
  const x=(i-9)*.69,y=2.3-5.67*(x/7)**2
  b.box(x,y+.06,-.42,.118,1.46,.18,black)
  if(i%3===0){
   b.box(x,y+.94,-.42,.33,.13,.43,gold)
   globe(b,x,y-.75,-.19,.47,.68,.46,i%2?red:gold,8,5)
   b.box(x,y-1.49,-.19,.095,.33,.11,red)
  }
 }
 for(const s of [-1,1]){
  sail.rod([0,-.57,0],[s*3.25,.04,0],.49,black)
  sail.rod([0,-.29,.21],[s*3.25,.27,.21],.158,gold)
  sail.rod([s*3.25,.04,0],[s*3.99,.85,0],.26,red)
 }
 sail.box(0,.42,0,3.16,1.34,.9,red)
 sail.box(0,.43,.48,2.55,.91,.09,gold)
 for(const s of [-1,1])sail.box(.52*s,.43,.57,.093,1,.04,black)
 sail.box(0,1.2,0,3.99,.32,1.5,black)
}
function crane(b,car){
 b.box(0,-3.64,0,12.4,.63,1.71,black)
 b.box(-3.55,.82,0,1.02,8.75,1,gold)
 for(let i=0;i<5;i++){
  const y=-2.71+i*1.46
  b.rod([-4.1,y,.67],[-3.16,y+1.4,.67],.105,black)
  b.rod([-3.16,y,.67],[-4.1,y+1.4,.67],.105,black)
 }
 b.box(-.5,3.62,0,10.36,.63,1,gold)
 b.rod([-3.54,5.25,.33],[4.42,3.76,.33],.064,black)
 b.box(-3.55,2.2,0,2.54,1.69,1.39,red)
 b.box(-3.18,2.48,.77,1.29,.79,.19,white)
 b.box(1.58,3.4,0,1,.89,.8,black)
 for(let k=-1;k<=1;k++)b.box(k*2,-2.83,0,1.84,.9,1,k===1?0x44baba:red)
 for(const s of [-1,1]){
  car.rod([0,0,0],[s*1.47,-3.41,0],.053,black)
  disc(car,s*1.27,-4.36,.6,.48,.42,black,11)
  disc(car,s*1.27,-4.36,.83,.225,.03,white,9)
 }
 car.box(0,-3.94,0,4.24,.93,1.16,0x06e2d2)
 car.box(0,-3.14,0,2.47,.79,1.15,0x06e2d2)
 car.box(0,-3.17,.61,2.23,.64,.04,black)
 car.box(.03,-3.19,.68,.14,.72,.07,0x06e2d2)
 car.box(-1.83,-3.78,.62,.56,.18,.12,white)
}
function dog(b,pet){
 for(let row=0;row<3;row++)for(let i=-3;i<=3;i++){
  const x=i*1.86+(row%2?.64:0)
  if(row>0&&Math.abs(x)<2)continue
  b.box(x,-3.76+row*.97,.4,1.75,.86,1.4,(i+row)%3?red:0xff8546)
 }
 const fur=0xff9d36
 globe(pet,0,-1.01,0,1.86,1.68,1.22,white)
 globe(pet,0,.85,0,2.73,2.32,1.55,fur,16,10)
 for(const s of [-1,1]){
  const ear=(w,h)=>[[s*1.81-w,2,.81],[s*2.19,2+h,.73],[s*1.81+w,2,.83]]
  pet.face(ear(1.04,2.61),fur)
  pet.face(ear(.61,1.79).map(([x,y])=>[x,y+.26,.93]),0xbc372a)
  globe(pet,1.17*s,1.17,1.41,.35,.47,.29,black)
  globe(pet,1.17*s-.08,1.26,1.66,.102,.127,.1,white,6,4)
  globe(pet,s*.78,.04,1.35,1.03,.82,.39,white)
  globe(pet,s*1.82,-1.6,1.03,.63,.74,.57,white)
 }
 globe(pet,0,-.48,1.09,.92,.78,.62,black)
 globe(pet,0,-.83,1.56,.54,.67,.28,pink)
 globe(pet,0,.49,1.86,.57,.39,.33,black)
 pet.box(0,-1.79,1,2.47,.62,.83,green)
}
function carnival(b,spin){
 for(let i=0;i<9;i++){
  const x=(i-4)*1.24
  b.box(x,-2.29,0,1.23,2.91,1,i%2?red:white)
  b.face([[x-.65,-.84,.64],[x+.65,-.84,.64],[0,2.66,0]],i%2?red:white)
 }
 b.box(0,-2.68,.7,2.34,2.16,.378,black)
 b.box(0,3.04,0,.11,1.4,.22,black)
 b.face([[0,3.9,.05],[0,2.92,.05],[2.46,3.28,.05]],gold)
 arc(spin,u=>[cos(u*TAU)*3.1,sin(u*TAU)*3.1,0],32,.152,white)
 for(let i=0;i<10;i++){
  const q=i/10*TAU
  spin.rod([0,0,0],[cos(q)*3.1,sin(q)*3.1,0],.063,gold)
  globe(spin,cos(q)*3.1,sin(q)*3.1,.1,.48,.48,.48,[green,red,gold][i%3],7,4)
 }
}
export function souvenir(id,finish){
 const b=prop('Beyond the arch'),a=prop('Clockwork')
 if(id==='jin')temple(b,generator(15))
 if(id==='hands')skiff(b,a)
 if(id==='sf')bridge(b,a)
 if(id==='undertow')crane(b,a)
 if(id==='fetch')dog(b,a)
 if(id==='fair')carnival(b,a)
 const root=finish(b),move=finish(a)
 root.add(move)
 return {root,play(t){
  if(id==='hands')move.position.set(1.4*sin(t*.71),-2.19+.23*sin(t*2),1.43)
  if(id==='sf')move.position.set(4.5*sin(t*.6),.04,1.22)
  if(id==='undertow'){move.position.set(1.58,3.33,0);move.rotation.z=.21*sin(t*1.69)}
  if(id==='fetch'){move.position.y=.9*Math.max(0,sin(t*3));move.rotation.z=.12*sin(t*1.57)}
  if(id==='fair'){move.position.set(2.56,2.07,-1.16);move.rotation.z=t*.7}
 }}
}
