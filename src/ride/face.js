import * as T from 'three'
import {group, mat, oval, patch, tuft, bake} from './kit.js'

const {sqrt, sin, cos, PI} = Math
const mix = (a,b,t) => new T.Color(a).lerp(new T.Color(b),t)

// Paired measurements are in local -X, +X order.
const expressions = [
  {eyes:[1,1], tilt:.103, brows:[.002,.022], arch:.048, gape:.079, smirk:.009},
  // Inventor, round-eyed and startled.
  {eyes:[1.1,1.1], tilt:-.05, brows:[.018,.032], arch:.052, gape:.09, smirk:0,
    ears:[.83,1.035], cant:[-.09,-.07], mouth:.76},
  // Publicist, a conspiratorial wink beneath the bow.
  {eyes:[1.06,.115], tilt:.24, brows:[.009,.03], arch:.041, gape:.069, smirk:-.018,
    ears:[1,1], cant:[.22,0], mouth:.94},
  // Chef, a broad, squinting laugh.
  {eyes:[.63,.65], tilt:.02, brows:[-.009,-.007], arch:.06, gape:.094, smirk:.002,
    ears:[1.18,.79], cant:[.21,.13], mouth:1.04},
  // Support, listening with one ear raised.
  {eyes:[.93,.79], tilt:-.13, brows:[.016,-.025], arch:.045, gape:.059, smirk:.016,
    ears:[.93,.97], cant:[-.18,.14], mouth:.96},
  // Punk, narrowed eyes under low, slanting brows.
  {eyes:[.71,.56], tilt:.31, brows:[-.041,-.028], arch:.037, gape:.065, smirk:-.021,
    ears:[.87,.9], cant:[.16,.41], mouth:1},
]

// A small bead hangs off the nose. The outer two catch the light when the
// ears go flat. Construct the extra batch on the first missed ferry.
function beads(head) {
  const film=group(null,undefined,undefined,'Spray')
  const blue=mat(0x71d2ec,.17,.22), white=mat(0xf0ffff,.18)
  for(const [x,y,z,h] of [[-.328,-.062,.062,.071],[.322,-.057,.069,.056],
    [.021,-.077,-.349,.051],[-.101,-.098,-.287,.039]]) {
    patch(film,12,10,(u,v)=>{
      const r=h*(.049+.296*v)*sin(v*PI)**.56, a=u*2*PI
      return [x+r*cos(a),y-h*v,z+r*sin(a)]
    },blue)
    oval(film,[x-.052*h,y-.621*h,z-.206*h],[.045*h,.096*h,.024*h],white,undefined,8,6)
  }
  bake(film)
  head.add(film)
  return film
}

export function makeFace(head, spec) {
  const {heavy, fur, cream, ink} = spec
  const pose=expressions[spec.index] ?? expressions[0]
  const n = (a,b) => heavy ? a : b
  const coat = c => mat(c,.78)
  const enamel = c => mat(c,.35)
  const soft = coat(cream), black = coat(ink), white = coat(0xffffff)
  const silver = mix(fur,cream,.46)
  const slate = mix(fur,ink,.42)
  const ball = (p,at,r,m,rot,steps=n(18,9),rings=n(12,6)) =>
    oval(p,at,r,m,rot,steps,rings)
  const lock = (p,a,b,w,d,color,bend) => tuft(p,a,b,w,d,coat(color),bend,n(8,5))
  const width = t => .298*(1-.18*t-.12*t*t)
  const front = (x,y) => -.246*sqrt(Math.max(.0001,1-((y-.005)/.25)**2-(x/width((y-.005)/.25))**2))
  const joints = []

  // Broad zygomatic arch tapering up to the crown, with a warmer nape.
  patch(head,n(52,26),n(34,16),(u,v)=>{
    const a = (2*u-1)*PI, b = (v-.5)*(PI-.001), t = sin(b)
    const c = mix(slate,fur,.5+.48*t)
    if(t<-.38) c.lerp(new T.Color(cream),(-t-.38)*.75)
    return [width(t)*cos(b)*sin(a), .005+.25*t, -.246*cos(b)*cos(a), c]
  },white,true)

  if(heavy) {
    // Each lock hugs the skull at its root and lifts clear near the tip.
    // Merge the normals into the undercoat for a soft boundary under rim light.
    const rootNormal=new T.Vector3(), normal=new T.Vector3()
    function sweep(x0,y0,x1,y1,w,h,bow,tint) {
      const {geometry} = patch(head,12,9,(u,v)=>{
        const a=2*PI*u, swell=sin(PI*v)
        const breadth=w*(1-.996*v)*(1+1.86*v)
        const x=x0+(x1-x0)*v+bow*swell+breadth*cos(a)
        const y=y0+(y1-y0)*v
        const z=-front(x,y)-.025*(1-v)**3+.009*v*v + h*sin(a)*(1-v**3)
        const tone=mix(slate,fur,.5+1.95*y)
        if(y<-.09) tone.lerp(new T.Color(cream),(-y-.09)*2.65)
        return [x,y,z,tone.lerp(tint,.52*v*v+.13*v)]
      },white)
      const {position,normal:ns,uv}=geometry.attributes
      for(let i=0;i<ns.count;i++) {
        const x=position.getX(i), y=position.getY(i), z=position.getZ(i)
        const t=(y-.005)/.25, v=uv.getY(i)
        rootNormal.set(x/width(t)**2,(t+x*x*.298*(.18+.24*t)/width(t)**3)/.25,z/.246**2).normalize()
        normal.fromBufferAttribute(ns,i).lerp(rootNormal,.9-.68*v).normalize()
        ns.setXYZ(i,normal.x,normal.y,normal.z)
      }
    }
    const ash=mix(fur,cream,.075), pearl=mix(fur,cream,.33)
    for (const s of [-1,1]) {
      sweep(.129*s,-.013,.21*s,-.155,.066,.021,-s*.014,pearl)
      sweep(.071*s,-.038,.106*s,-.194,.058,.018,-s*.011,pearl)
      sweep(.112*s,.123,.23*s,-.05,.069,.023,-s*.009,slate)
      sweep(.047*s,.102,.136*s,-.106+.011*s,.074,.022,-s*.011,slate)
      sweep(.103*s,.164,.209*s,.04,.056,.021,-s*.01,ash)
      sweep(.038*s,.202,.143*s,.008+.01*s,.059,.022,-s*.019,ash)
    }
    sweep(-.002,.048,.024,-.141,.07,.022,-.019,slate)
    sweep(-.029,.208,.044,-.035,.051,.023,-.017,ash)
    // A windblown forelock belongs to the founder. Hires keep their hat clearance.
    lock(head,[-.072,.207,-.038],[.082,.317,.082],.057,.05,fur,[-.027,.023,-.014])
    lock(head,[-.094,.202,.007],[-.016,.299,.106],.039,.042,slate,[-.012,.011,-.014])
    lock(head,[-.009,.219,-.022],[.112,.281,.066],.042,.044,ash,[-.006,.016,-.009])
  }

  // Bind after baking so the chin, lips and brow share one head mesh.
  // The voice is an absolute amplitude on the recording's clock. Evaluate
  // from rest every time, including on cuts, rewinds and the last silent frame.
  const patches=[]
  let lastWet=0, lastSound=0, drops
  function expression(part,wet,call,damp,accent=false) {
    part.userData.bindShape=(attr,start)=>{
      const rest=attr.array.slice(start,start+wet.length)
      patches.push({attr,start,rest,wet:new Float32Array(wet),
        call:new Float32Array(call),damp:new Float32Array(damp),accent})
    }
  }
  const lower=y=>y+.42*Math.min(0,y+.105)
  const chin=ball(head,[0,-.139,-.195],[.155,.088,.093],soft,undefined,n(30,14),n(20,8))
  chin.userData.bindShape=(attr,start)=>{
    const rest=attr.array.slice(start,start+chin.geometry.attributes.position.count*3)
    const call=rest.slice()
    for(let i=1;i<call.length;i+=3)call[i]=lower(rest[i])
    patches.push({attr,start,rest,wet:rest,call,damp:call})
  }
  function lip(nu,nv,uv,m,offset) {
    const wet=[], call=[], damp=[]
    const jaw=(x,y)=>-.195-.093*sqrt(Math.max(0,1-(x/.155)**2-((y+.139)/.088)**2))
    const part=patch(head,nu,nv,(a,b)=>{
      const [u,v]=uv(a,b)
      const t=2*u-1, x=t*.132*(pose.mouth ?? 1)
      const y=-.112+.025*t*t+pose.smirk*t-v*pose.gape*(1-t*t)
      const frown=-.121-.033*t*t+.36*pose.smirk*t-.016*v*(1-t*t)
      wet.push(x*.79,frown,jaw(x*.79,frown)+(offset>.004?.012:-.005))
      // Pull the corners in as the chin drops. The tongue moves with it,
      // but the tips of the upper teeth sit just below the muzzle.
      const round=x*(spec.index===1?.71:.63)
      const front=offset>.006
      const tooth=front?.63:1
      const open=-.108-.006*t*t+.44*pose.smirk*t-v*pose.gape*tooth*(1-t*t)
      const pout=-.114-.037*t*t+.3*pose.smirk*t-v*.065*tooth*(1-t*t)
      call.push(round,lower(open),jaw(round,open)-offset-.002)
      damp.push(round,lower(pout),jaw(round,pout)-offset-.002)
      return [x,y,jaw(x,y)-offset]
    },m)
    expression(part,wet,call,damp)
  }
  lip(n(26,12),n(10,4),(u,v)=>[u,v],coat(0x371822),.004)
  lip(n(14,7),n(5,2),(u,v)=>[.31+.43*u,.96-(1-v)*.32*sin(PI*u)],coat(0xef7773),.006)
  for (const s of [-1,1]) {
    const side=s>0?1:0
    lip(n(8,4),n(5,2),(u,v)=>[.5+s*.262+(u-.5)*.128*(1-.69*v),v*(.72-.32*(u-.5)**2)],soft,.007)
    ball(head,[s*.055,-.079,-.26],[.071,.046,.065],soft,[0,s*-.17,s*.12],n(24,12),n(14,7))
    if(heavy) for(const [x,y] of [[.06,-.078],[.084,-.086],[.068,-.099]]){
      ball(head,[s*x,y,-.322+.19*(x-.06)],[.004,.0035,.0035],coat(slate),undefined,8,5)
    }

    // Contours ride the underlying cheek and turn around the temples.
    function stripe(a,b,low,high,lift,material,brow=false) {
      const wet=[], call=[], damp=[]
      const part=patch(head,n(28,14),n(10,5),(u,v)=>{
        const x = a+(b-a)*u
        const y = low(u)*(1-v)+high(u)*v
        if(brow) {
          const sad=y+.044*(1-u)**2-.018*u
          wet.push(s*x,sad,front(x,sad)-lift)
          const accent=(side?.009:.016)*(1-u*u)
          call.push(s*x,y+accent,front(x,y+accent)-lift)
          damp.push(s*x,sad+accent*.5,front(x,sad+accent*.5)-lift)
        }
        return [s*x,y,front(x,y)-lift,material]
      },white,s>0)
      if(brow)expression(part,wet,call,damp,true)
    }
    stripe(0,.277,u=>-.206+.168*u**2.5,u=>-.006+.057*sin(PI*u)-.032*u,.004,cream)
    stripe(.017,.281,u=>.008-.082*sin(PI*u)**.58-.043*u,
      u=>.008+.105*sin(PI*u)**.6-.043*u,.009,ink)
    const lift = pose.brows[side]
    stripe(.035,.248,u=>.083+.033*sin(PI*u)-.054*u+lift*(1-u),
      u=>.083+(.033+pose.arch)*sin(PI*u)**.8-.054*u+lift*(1-u),.014,cream,true)

    // Side locks sweep outward, then back, leaving a sawtooth against the sky.
    lock(head,[s*.188,.023,0],[s*.341,.033,.053],.065,.104,fur,[0,-.013,0])
    lock(head,[s*.182,-.034,0],[s*.362,-.061,.071],.074,.12,silver,[0,-.016,0])
    lock(head,[s*.16,-.079,0],[s*.319,-.149,.049],.063,.107,cream,[0,-.018,0])
    lock(head,[s*.168,-.075,-.12],[s*.34,-.065,-.041],.054,.058,cream,[0,-.021,-.012])
    if(heavy) {
      lock(head,[s*.16,-.008,-.15],[s*.331,-.008,-.035],.04,.046,ink,[0,-.018,-.015])
      lock(head,[s*.115,-.114,.124],[s*.278,-.18,.104],.056,.06,silver,[0,-.017,.009])
      lock(head,[s*.132,.009,.137],[s*.316,-.015,.124],.052,.049,slate,[0,-.026,.018])
      lock(head,[s*.118,.073,.123],[s*.281,.073,.114],.05,.05,fur,[0,-.02,.024])
    }

    const ear = group(head,[s*.191,.183,.013])
    const eye = group(head,[s*.116,.021,-.23],[0,-s*.34,s*pose.tilt])
    if(pose.ears) {
      ear.scale.set(pose.ears[0],pose.ears[1],1)
      ear.rotation.z=-s*pose.cant[side]
      eye.scale.y=pose.eyes[side]
    }
    ear.userData.joint = eye.userData.joint = !!heavy
    joints.push({s,ear,eye})
    // Folded ear shell, from the back through a pale rolled edge to the bowl.
    const sections = [
      [.001,.087,slate],[.58,.075,slate],[.89,.049,fur],[1,.013,cream],
      [.97,-.015,cream],[.81,-.03,silver],[.72,-.028,ink],
      [.63,-.013,ink],[.49,.008,0xb86a60],[.001,.032,0xf5a27e]
    ]
    patch(ear,n(32,14),sections.length-1,(u,v)=>{
      const [r,z,c] = sections[Math.round(v*(sections.length-1))]
      const a = u*2*PI, h = sin(a)*r
      return [s*(.026+.041*h+.102*r*cos(a)*(1-.34*h)),.079+.133*h,z+.03*h,c]
    },white,s>0)
    if(heavy) {
      lock(ear,[s*.004,.004,-.003],[s*.044,.09,-.032],.022,.025,cream,[s*.006,0,0])
      lock(ear,[s*.015,.004,-.001],[s*.077,.051,-.041],.022,.022,silver,[0,.005,0])
    }
    // The amber lower crescent stays visible beneath the pupil at racing scale.
    if(heavy||pose.eyes[side]<.2){
      const eyelid=u=>.005+.029*sin(PI*u)-.007*u
      stripe(.068,.164,u=>eyelid(u)-.009*sin(PI*u)**.45,
        u=>eyelid(u)+.013*sin(PI*u)**.61,.013,0x0b080c)
    }
    if(pose.eyes[side]<.2) continue
    ball(eye,[0,0,0],[.054,.064,.03],enamel(0x140e12))
    ball(eye,[0,-.003,-.012],[.045,.055,.026],enamel(0xc87829))
    ball(eye,[-s*.003,.006,-.02],[.037,.046,.026],enamel(0x120c10))
    ball(eye,[.013,.028,-.043],[.013,.014,.007],enamel(0xfff9eb),undefined,n(12,7),n(8,4))
    if(heavy) ball(eye,[-.017,-.011,-.045],[.005,.005,.003],enamel(0xffe9cf),undefined,9,5)
  }
  ball(head,[0,-.038,-.27],[.052,.065,.066],coat(slate))
  patch(head,n(28,12),n(16,7),(u,v)=>{
    const a = u*PI*2, b = (v-.5)*(PI-.001), t = sin(b)
    return [.055*cos(a)*cos(b)*(1+.34*t),-.055+.038*t,-.333+.043*sin(a)*cos(b)]
  },enamel(0x211920),true)
  if(heavy) for(const s of [-1,1])
    ball(head,[s*.03,-.06,-.367],[.011,.006,.003],black,[0,-s*.4,s*.3],12,6)
  return {update({time=0,blink=0,hit=0,boost=0,look=0,air=0,steer=0,victory=0,soggy=0,speak=0}) {
    if(lastWet!==soggy||lastSound!==speak) {
      for(const {attr,start,rest,wet,call,damp,accent} of patches) {
        const amount=accent ? speak*speak*speak : speak
        for(let i=0;i<rest.length;i++) {
          const quiet=rest[i]+soggy*(wet[i]-rest[i])
          const loud=call[i]+soggy*(damp[i]-call[i])
          attr.array[i+start]=quiet+amount*(loud-quiet)
        }
        attr.needsUpdate=true
      }
      lastWet=soggy
      lastSound=speak
    }
    if(!heavy) return
    if(soggy&&!drops) drops=beads(head)
    if(drops) {
      drops.visible=soggy>.4
      drops.position.y=-.004*(1+sin(time*6))
    }
    for(const {s,ear,eye} of joints) {
      const cock=(look+victory)*(s>0?1:-.55)
      const wink=s<0?victory:0
      const lid=Math.max(blink,wink)
      eye.visible=lid<.8
      eye.scale.y = Math.max(.075,(1-.34*hit-.1*boost+.08*cock+.06*air-.138*soggy)*(1-.93*lid))
      eye.rotation.z = s*(.103-.17*lid-.36*soggy)+.065*look-.08*wink
      ear.rotation.x = .043*sin(4*time+s)+.32*boost+.41*hit+.12*steer*s+.14*air+.23*soggy
      ear.rotation.y = -s*(.22*look+.14*air+.19*soggy)+.22*steer
      ear.rotation.z = -s*(.063+.14*hit+.13*boost+.08*air-.086*cock+.92*soggy)
        +.09*steer+.087*victory*sin(time*6.8+s)
    }
  }}
}
