import * as T from 'three'
import {group,mat,patch,tube,rod,oval} from '../ride/kit.js'
import {PI,abs,sin,cos,tau,unit,smooth,plume,joint,gold,gilt,pearl,frost,ink} from './shape.js'

const lensBlue=new T.Color(0x418ec7),midnight=new T.Color(0x080c20)
const glass=mat(0xffffff,.21,.23),trim=mat(ink,.3,.28)
const bright=mat(0xfff8dc,.29,.12)
const power=t=>Math.sign(t)*abs(t)**.77
function shades(head) {
  const rim=joint([0,0,0],'Closing bell',head)
  for(const s of [-1,1]){
    function point(u,v,raise=0) {
      const px=power(cos(tau*u))*v,py=power(sin(tau*u))*v
      const x=.164+.137*px+.012*py
      const y=.038+.113*py+.013*px-.007*py*py
      const z=-.34+.119*(x/.32)**2+.021*v*v-raise
      return [s*x,y,z]
    }
    const edge=(r,h)=>Array.from({length:44},(_,i)=>point(i/44,r,h))
    // Convex blue mirrored lenses. Let the horizon break just below eye level.
    const tint=new T.Color()
    patch(rim,48,18,(u,v)=>{
      const p=point(u,v), sky=smooth((p[1]-.015)*24)
      tint.copy(midnight).lerp(lensBlue,sky*.67+.11*smooth((-p[1]-.01)*13))
      tint.multiplyScalar(1-.38*v**3)
      return [...p,tint]
    },glass,s<0)
    tube(rim,edge(1.043,-.004),.015,trim,8,56,true)
    tube(rim,edge(1,.007),.0062,gold,7,56,true)
    const glint=(a,b,h)=>patch(rim,9,1,(u,v)=>{
      const p=point(s>0?a+b*u:.5-a-b*u,.82+.059*v,.0036)
      return p
    },h)
    glint(.279,.096,bright)
    glint(.383,.022,gilt)
    const hinge=[.316*s,.102,-.207]
    oval(rim,hinge,[.024,.023,.024],gold,undefined,12,8)
    tube(rim,[hinge,[.307*s,.105,-.127],[.29*s,.061,.041],[.228*s,.018,.149]],.017,trim,8,17)
    tube(rim,[[.324*s,.114,-.208],[.324*s,.111,-.132],[.312*s,.098,-.057]],.005,gold,6,9)
    rod(rim,[s*.338,.103,-.2],[s*.342,.103,-.2],.01,.01,gilt,10)
  }
  tube(rim,[[-.098,.131,-.303],[0,.147,-.32],[.098,.131,-.303]],.009,gold,8,11)
  tube(rim,[[-.052,.065,-.319],[0,.079,-.336],[.052,.065,-.319]],.014,trim,9,13)
  return rim
}
function mandible(parent,rows){
  return patch(parent,28,rows.length-1,(u,v)=>{
    const [z,w,low,high,tint]=rows[Math.round(v*(rows.length-1))]
    const c=cos(tau*u)
    return [w*sin(tau*u),(low+high)*.5+(high-low)*.5*power(c),-z,tint]
  },mat(0xffffff,.46))
}
function bill(head) {
  const caramel=0xcd3805,peach=0xff8411,cream=0xffb827,edge=0xb3400c
  const mouth=mat(0x5a1926,.55)
  mandible(head,[
    [.159,.075,-.121,-.028,caramel],[.2,.119,-.112,-.022,peach],
    [.24,.129,-.115,-.019,cream],[.282,.124,-.123,-.024,cream],
    [.33,.107,-.132,-.04,peach],[.383,.094,-.138,-.056,peach],
    [.424,.086,-.14,-.066,peach],[.469,.075,-.142,-.071,peach],
    [.504,.057,-.145,-.079,peach],[.526,.038,-.153,-.099,caramel],
    [.539,.021,-.162,-.123,caramel],[.541,.0007,-.155,-.154,edge]
  ])
  oval(head,[0,-.117,-.223],[.11,.044,.062],mouth,[-.072,0,0],16,8)
  oval(head,[0,-.123,-.326],[.113,.016,.175],mouth,[-.072,0,0],24,10)
  for(const s of [-1,1]){
    oval(head,[s*.077,-.064,-.359],[.006,.008,.021],mat(0x803010,.55),[.25,-s*.3,s*.08],12,8)
    tube(head,[[s*.116,-.097,-.204],[s*.122,-.104,-.252],[s*.097,-.124,-.327],
      [s*.079,-.137,-.418],[s*.053,-.143,-.488]],.0042,mouth,6,18)
  }
  const lower=joint([0,-.11,-.199],'Bill',head)
  mandible(lower,[
    [0,.072,-.057,-.003,caramel],[.048,.119,-.071,-.002,peach],
    [.1,.109,-.081,-.004,cream],[.16,.087,-.083,-.012,peach],
    [.22,.078,-.084,-.02,peach],[.265,.059,-.079,-.024,0xef5024],
    [.298,.031,-.055,-.03,0xe6421b],[.305,.0003,-.041,-.04,caramel]
  ])
  oval(lower,[0,-.016,-.143],[.101,.015,.153],mouth,[-.074,0,0],22,10)
  oval(lower,[0,-.012,-.19],[.068,.022,.088],mat(0xef7366,.42),[-.067,0,0],16,8)
  return lower
}

export function makeGullHead(head) {
  const white=mat(pearl,.78)
  patch(head,42,27,(u,v)=>{
    const a=PI*(v-.5)*.9994,y=.269*sin(a)
    const radius=cos(a)*(1-.11*sin(a))
    return [.286*radius*sin(tau*u),y,.265*radius*cos(tau*u)+.022*v]
  },white)
  for(const s of [-1,1]){
    // Scalloped cheeks with overlapping white tips.
    for(let i=0;i<3;i++) {
      const h=.025-i*.071
      plume(head,[s*.21,h,-.1],[s*(.298-i*.026),h-.058,.149],
        [s*.024,0,0],[0,1,0],.085,.057,i===1?frost:pearl,pearl)
    }
    const eye=group(head,[s*.129,.072,-.216],[0,-s*.4,.116*s])
    oval(eye,[0,0,0],[.061,.071,.034],mat(0xffbc2b,.29))
    oval(eye,[-s*.003,.003,-.012],[.051,.059,.039],mat(0x111020,.25))
    oval(eye,[.013,.028,-.047],[.012,.013,.008],bright,undefined,10,7)
    oval(eye,[-.017,-.015,-.05],[.005,.005,.004],bright,undefined,8,6)
    // Outer tips turned up, each brow carrying a different question.
    plume(head,[s*.046,.136,-.193],[s*.211,.174+(s<0?.003:.049),-.089],
      [s*.012,.029,-.021],[0,1,0],.032,.029,0x35384c,0x26324a)
  }
  for(const [x,y,z,w] of [[.106,.207,.315,.094],[-.008,.324,.283,.106],[-.105,.368,.176,.083]]){
    plume(head,[.039,.176,-.081],[x,y,z],[-.029,.073,.004],[1,0,0],w,.057,frost,pearl,15)
  }
  const jaw=bill(head),frames=shades(head)
  return ({time,look,air,boost,hit,victory,soggy})=>{
    const peek=unit(look+.27*hit+soggy)
    const scoff=unit(air+boost*.49+hit+victory)
    frames.rotation.x=-.044-.305*peek+.023*sin(time*11)*scoff
    frames.position.z=-.032*peek
    frames.position.y=.006-.026*peek
    jaw.rotation.x=-.048-.033*sin(time*4)
      -scoff*(.34+.162*sin(time*13))-.189*look+.038*soggy
  }
}
