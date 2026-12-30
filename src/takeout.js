import {prop,TAU} from './art.js'
import {disc,arc,globe} from './metal.js'
import {scatter} from './spill.js'

const {cos,sin}=Math
const butter=0xffef89,red=0xe22a1b,cream=0xfffee1,toast=0xc25a19
function cup(b){
 b.cap(0,-.224,0,.131,.432,cream,12,.181)
 b.cap(0,-.142,0,.154,.239,red,12,.172)
 b.cap(0,.204,0,.199,.037,cream,12)
 b.cap(0,.241,0,.18,.041,cream,12,.17)
 b.cap(0,.282,.122,.025,.004,0x331122,6)
 for(const side of [-1,1]){
  disc(b,0,-.036,side*.155,.087,.033,butter,12)
  disc(b,0,-.036,side*.172,.051,.009,0x552919,9)
  b.box(0,-.036,side*.178,.011,.094,.005,butter)
 }
}
function note(b){
 const dark=0x11684f,pale=0xbaffb4
 b.box(0,0,0,.663,.318,.017,pale)
 b.box(0,0,0,.603,.262,.024,dark)
 b.box(0,0,0,.578,.236,.03,0x5fd567)
 for(const x of [-.227,.227])disc(b,x,0,0,.05,.037,dark,7)
 disc(b,0,0,0,.124,.044,pale,14)
 disc(b,0,0,0,.096,.045,dark,14)
 b.box(0,0,0,.037,.13,.048,cream)
}
function slice(b){
 // Crust, cheese, pepperoni and a stretchy point, on both sides.
 const point=(i,z)=>[[0,-.392,z],[.274,.222,z],[-.274,.222,z]][i]
 for(const d of [1,-1]){
  const face=[point(0,d*.036),point(1,d*.036),point(2,d*.036)]
  b.face(d===1?face:face.reverse(),0xffcf1b)
 }
 for(let i=0;i<3;i++){
  const n=(i+1)%3
  b.face([point(i,-.036),point(n,-.036),point(n,.036),point(i,.036)],toast)
 }
 for(const [x,y] of [[-.125,.106],[.116,.112],[0,-.109]])disc(b,x,y,0,.076,.084,0xd81c1d,9)
 arc(b,t=>[(t-.5)*.546,.217+.032*sin(t*Math.PI),0],6,.061,0xef8517,7)
}
function flower(b){
 for(let i=0;i<10;i++){
  const a=i/10*TAU
  b.box(.197*cos(a),.197*sin(a),0,.227,.098,.047,i%2?0xffdb14:0xffa418,0,a)
 }
 disc(b,0,0,0,.136,.092,0x6a2c15,12)
 for(let i=0;i<6;i++)disc(b,.082*cos(i*TAU/6),.082*sin(i*TAU/6),0,.02,.094,butter,5)
}
function dog(b){
 for(const y of [-.069,.069])globe(b,0,y,0,.342,.109,.126,0xffad43,9,5)
 globe(b,0,0,.065,.406,.078,.099,0xca3015,12,5)
 arc(b,u=>[.568*(u-.5),.041*sin(TAU*3*u),.162-.036*(2*u-1)**2],18,.019,0xffec05,5)
}
const recipes=[cup,note,slice,flower,dog]
const stock=[]
const colors=[[0x6e3013,0x432012],[0xfffef0,0xccf9ff],[0xd9151e,0xffbd07],[0xffff43,0xff8e00],[0xffd900,0xfaab10]]
export function takeout(batch,drop){
 const trays=recipes.map((make,i)=>{
  if(!stock[i]){
   const b=prop('Takeout')
   make(b)
   stock[i]=b.finish().children[0].geometry
  }
  return batch(stock[i])
 })
 return (e,t,reduce)=>{
  const k=e.style
  let n=0
  scatter(e,t,(hero,x,y,z,rx,ry,rz,size,r)=>{
   if(reduce&&++n%2)return
   if(hero){
    trays[k].draw(x,y,z,rx,ry,rz,size,size,size,0xffffff)
   }else{
    const w=size*(.091+r*.113)
    const stretch=[1.43,2.4,.74,2.1,3.8][k]
    drop.draw(x,y,z,rx,ry,rz,w,w*stretch,w*(k===1?.92:.57),colors[k][r<.6?0:1])
   }
  })
 }
}
