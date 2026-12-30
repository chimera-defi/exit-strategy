import * as T from 'three'
import {TAU,prop,brass,steel,coal,paper,red,faceSign,place,texture,quad} from './art.js'
import {silhouette} from './horizon.js'
import {generator} from './course.js'

const timber=0xa96040,cream=0xe6be83,shale=0x203f47,fern=0x578044
const {cos,sin,PI}=Math

function lobby(b){
 // The top of the ticket office is the launch floor, 3.25m above the street.
 b.box(0,1.43,.97,16.3,3.01,17.92,shale)
 b.box(0,.15,-7.95,16.92,.43,.48,cream)
 b.box(0,2.77,-7.92,16.73,.26,.49,timber)
 b.box(0,2.92,-8.07,17.31,.16,.51,brass)
 b.box(0,.061,-8.23,16.96,.14,1.02,0xcac7b9)
 for(let i=-5;i<=5;i++){
  const x=i*1.41
  b.box(x,1.48,-8.03,1.37,2.12,.11,i%2?0x365966:0x2a455a)
  b.box(x-.68,1.45,-8.14,.097,2.39,.19,steel)
  b.box(x,2.19,-8.13,1.36,.091,.11,coal)
  b.box(x,1.17,-8.14,1.36,.055,.11,cream)
  if(i===0)b.box(x+.54,1.19,-8.29,.061,.55,.13,brass)
  if(i%3===0)continue
  b.face([[x-.56,1.37,-8.1],[x-.59,1.89,-8.1],[x+.61,1.24,-8.1]],0x557180)
 }
 b.box(0,2.68,-8.72,4.23,.21,1.33,steel)
 b.box(0,2.55,-9.41,4.24,.23,.09,red)
 for(const i of [-1,1]){
  b.box(i*7.9,1.47,-8.29,.48,3.02,1.13,brick)
  b.box(i*7.91,2.38,-8.29,.75,.32,1.3,cream)
 }
}
const brick=0xc66a46
function building(b){
 lobby(b)
 for(const sign of [-1,1]){
  b.box(sign*8.01,7.89,-7.83,.51,15.78,.74,brick)
  b.box(sign*8.24,8.48,1,.61,16.91,18.05,brick)
  for(const z of [-8,-1,5,9.3])b.box(sign*8.53,8.6,z,.43,17.2,.51,cream)
  for(const k of [1.46,5.63,10.38,14.4]){
   for(let j=0;j<8;j++){
    b.box(sign*8.62,k,j*2.08-6.64,.18,2.26,1.67,shale)
    b.box(sign*8.77,k+.12,j*2.08-6.64,.12,2.17,.066,cream)
   }
  }
 }
 b.box(0,12.76,.97,16.42,8.13,17.92,timber)
 for(const h of [3.02,8.58,12.77,16.86]){
  b.box(0,h,1,17.63,.32,18.77,cream)
  b.box(0,h-.19,1,17.82,.14,18.89,shale)
 }
 for(const y of [10.47,14.54]){
  for(let i=-4;i<=4;i++){
   const x=i*1.776
   b.box(x,y,-8.01,1.54,2.66,.25,0x293f4c)
   b.box(x,y+.12,-8.16,1.41,2.32,.11,i%3===0?0x669699:0x3e6673)
   b.box(x,y+.41,-8.25,1.54,.12,.17,cream)
   b.box(x,y,-8.25,.079,2.5,.16,shale)
   b.box(x,y-1.28,-8.28,1.71,.211,.51,brick)
   if(i%2!==0)b.box(x,y+.84,-8.32,1.63,.24,.68,0xbe4b22)
  }
 }
 b.box(0,17.12,.92,16.8,.29,18.11,0x46595b)
 for(const i of [-1,1])for(const j of [-1,1]){
  b.box(i*7.62,17.54,.98+j*7.16,1.17,.57,1.36,0xcbab82)
  b.cap(i*7.62,17.87,.98+j*7.16,.22,.52,red,7)
 }
 for(const f of [-1,1]){
  b.box(f*14.75,4.29,1,12.11,.41,4.21,timber)
  for(const z of [-1.03,3.03]){
   b.box(f*14.75,5.47,z,12.32,.071,.11,cream)
   for(let j=0;j<9;j++)b.box(f*(9.03+j*1.31),4.97,z,.091,1.21,.097,shale)
  }
  b.box(f*24.13,3.93,1.41,9.16,8.35,12.44,brick)
  b.box(f*24.13,8.25,1.41,9.96,.37,13.2,cream)
  for(let i=0;i<4;i++)b.box(f*(21+i*2.14),4.42,-4.88,1.34,4.61,.14,shale)
 }
}

function cedar(b,x,z,h){
 b.cap(x,.17,z,.18,h*.49,timber,5,.11)
 for(let i=0;i<3;i++)b.cap(x,h*(.21+i*.23),z,h*(.29-i*.047),h*.43,[0x105347,0x29664b,0x628d37][i],7,.13)
}
function court(b,x){
 b.box(x,.49,-21,16.12,.23,33.32,0x277567)
 b.box(x,.62,-21,11.44,.13,24.71,0x287698)
 for(const f of [-1,1]){
  for(const v of [4.51,5.62])b.box(x+f*v,.707,-21,.092,.026,24.57,paper)
  b.box(x,.707,-21+f*12.23,11.37,.026,.097,paper)
  b.box(x,.707,-21+f*6.53,8.97,.026,.097,paper)
  b.cap(x+f*6.26,.69,-21,.086,1.36,steel,6)
 }
 b.box(x,.708,-21,.097,.028,13.13,paper)
 b.box(x,1.28,-21,12.52,1.04,.037,shale)
 b.box(x,1.82,-21,12.69,.13,.099,paper)
 for(const z of [-37.43,-4.61]){
  b.box(x,1.56,z,16.13,1.83,.14,0x2a5b41)
  for(let i=-2;i<=2;i++)b.box(x+i*3.87,2.01,z,.14,2.84,.14,steel)
 }
}
function parks(b){
 const rng=generator(4302)
 for(const f of [-1,1]){
  b.box(f*52.71,-4.22,-16.71,44.23,9.16,56.12,0xa06948)
  b.box(f*52.71,.255,-16.71,44.37,.41,56.27,0xd4b478)
  for(let j=0;j<8;j++){
   b.box(f*(33.46+j*5.41),-3.77,-44.69,3.69,5.67,.66,shale)
   b.box(f*(33.46+j*5.41),-3.68,-45.01,.26,6.51,.59,0x7d8d85)
  }
  for(const e of [-1,1]){
   b.box(f*(52.7+e*20.8),.64,-16.71,2.71,.46,56.2,fern)
   for(let j=0;j<10;j++)cedar(b,f*(52.7+e*20.8),8-j*5.31,3+rng()*2.9)
  }
 }
 for(const x of [43.76,61.63])court(b,x)
 for(let i=0;i<3;i++){
  const x=-52.7,z=1.51-i*17.53
  b.box(x,.72,z,34.55,.65,13.05,fern)
  b.box(x,1.04,z,32.14,.46,10.78,cream)
  b.box(x,1.3,z,30.77,.16,9.44,0x4099a4)
  for(let j=-2;j<=2;j++){
   const u=x+j*6.16
   b.cap(u,1.31,z,.88,.79,cream,8,.42)
   b.cap(u,2.08,z,.27,.87,0x8ddede,8,.09)
   for(let k=0;k<6;k++){
    const a=TAU*k/6
    b.rod([u,2.56,z],[u+2.01*sin(a),1.37,z+2.01*cos(a)],.098,0xaee2db)
   }
  }
 }
}
export function campus(scene){
 const b=prop('Runway headquarters')
 building(b);parks(b)
 const root=b.finish()
 scene.add(root)
 const far=silhouette(scene,root)
 const pad=texture(512,512,c=>{
  c.translate(256,256);c.fillStyle='#be4c2b'
  c.beginPath();c.arc(0,0,254,0,TAU);c.fill()
  c.strokeStyle='#ffedb9';c.lineWidth=14;c.stroke()
  c.rotate(PI)
  c.textAlign='center';c.font='italic 900 313px Barlow'
  c.fillStyle='#ffedb9';c.fillText('H',0,72)
  c.font='italic 900 41px Barlow';c.fillText('RUNWAY',0,154)
 })
 const spot=quad(13.53,13.53,new T.MeshBasicMaterial({map:pad,alphaTest:.5}),0,17.31,.79)
 spot.rotation.x=-PI/2;root.add(spot)
 const ad=faceSign('RUNWAY  CAPITAL','#183241','#ffbf44',12.46,1.23,{height:96,width:994,line:true})
 place(root,ad,0,12.69,-8.69,PI)
 return (s,free,film)=>{
  root.visible=s<(free||film?178:25)
  far.visible=!root.visible&&s<474
 }
}
