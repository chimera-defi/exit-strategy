import * as T from 'three'
import {mat,group,rod,tube,torus,box,oval} from '../ride/kit.js'
import {joint,PI,sin,cos,gold,gilt} from '../rival/shape.js'

const steel=mat(0x606d79,.35,.71),pitch=mat(0x161b28,.32,.5)
const yellow=mat(0xffcb29,.29,.45)

// Two feathered wedges follow the back edge of each advancing blade.
// No rotating sheet across the open space above the pilot.
function wake(p){
 const geo=new T.BufferGeometry(),points=[],colors=[],indices=[]
 function band(a,r1,r2,c,alpha){
   const start=points.length/3,colour=new T.Color(c)
   for(let i=0;i<14;i++){
     const t=i/13,h=a-.041-.621*t
     for(const r of [r1,r2]){
       points.push(r*cos(h),.002,-r*sin(h))
       colors.push(...colour.toArray(),alpha*(1-t)**1.56)
     }
     if(i>0){
       const k=start+i*2
       indices.push(k-2,k-1,k,k-1,k+1,k)
     }
   }
 }
 for(const a of [0,PI]){
   band(a,.91,3.193,0x263244,.24)
   band(a,3.193,3.497,0xffd452,.36)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,4))
 geo.setIndex(indices)
 const surface=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false})
 surface.forceSinglePass=true
 const mesh=new T.Mesh(geo,surface)
 p.add(mesh)
}

function engine(p){
 const x=0,z=.453
 rod(p,[x,.42,z],[x,1.357,z],.359,.164,pitch,18)
 rod(p,[x,1.19,z],[x,2.084,z],.115,.084,steel,16)
 rod(p,[x,.993,z],[x,1.052,z],.262,.251,gold,16)
 rod(p,[x,1.296,z],[x,1.42,z],.242,.216,gold,16)
 rod(p,[x,1.652,z],[x,1.718,z],.238,.228,steel,18)
 torus(p,[x,1.715,z],.213,.029,gold,[PI/2,0,0],8,22)
 for(const s of [-1,1]){
   tube(p,[[.611*s,.34,.553],[.37*s,.903,.641],[.161*s,1.317,z]],.081,pitch,10,8)
   rod(p,[.173*s,1.216,z],[.209*s,1.641,z],.028,.028,gilt,8)
   rod(p,[.435*s,.519,.955],[.16*s,1.31,z+.1],.047,.047,steel,8)
 }
 const rotor=joint([0,2.098,z],'Main rotor',p)
 for(const s of [-1,1]){
   rod(rotor,[.16*s,-.367,.01],[.402*s,-.026,0],.024,.027,steel,7)
   rod(rotor,[0,0,0],[.644*s,0,0],.086,.059,pitch,11)
   rod(rotor,[.281*s,0,0],[.471*s,0,0],.091,.083,gold,12)
   const blade=group(rotor,[0,0,0],[.069*s,0,0])
   box(blade,[1.899*s,0,0],[2.645,.044,.219],.018,pitch,undefined,1)
   box(blade,[3.344*s,0,0],[.305,.047,.223],.018,yellow,undefined,1)
   if(s>0)box(blade,[3.012,0,0],[.104,.047,.221],.017,gilt,undefined,1)
 }
 rod(rotor,[0,-.099,0],[0,.099,0],.149,.172,steel,16)
 oval(rotor,[0,.097,0],[.213,.108,.213],gold,undefined,18,8)
 wake(rotor)
 return rotor
}

export function blades(p,duct){
 const head=engine(p)
 const fan=joint([0,0,0],'Tail rotor',duct)
 for(let j=0;j<5;j++){
   const fin=group(fan,[0,0,0],[0,0,j*.4*PI])
   box(fin,[.227,0,0],[.292,.063,.029],.012,steel,[.34,0,0],1)
   box(fin,[.357,0,0],[.051,.069,.032],.01,j===0?yellow:gilt,[.34,0,0],1)
 }
 // Constant phase rates keep a replay independent of catch-up steps.
 return t=>{
   head.rotation.y=.283+t*14.23
   fan.rotation.z=.93-t*7.19
 }
}
