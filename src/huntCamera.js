import {Vector3} from 'three'
import {clamp,ease,mix} from './course.js'
const degree=Math.PI/180
const local=new Vector3()
const {tan,atan,atan2,abs,max}=Math

// Compose for both actors. A wide lens leaves room for the rotor above the
// street and the chair wheels below, including on a phone in portrait mode.
export function huntCamera(camera,g){
 const c=g.buyout
 if(!c)return
 const b=c.shark,a=g.lead
 const enter=ease(clamp(c.age/1.26))
 const exit=c.result?ease(clamp((c.age-c.done)/1.44)):0
 const f=enter*(1-exit)
 if(!f)return
 const wing=g.flight?.wing||0
 const upright=clamp((1.28-camera.aspect)/.85)
 camera.worldToLocal(local.set(b.x,b.y,-b.s))
 const forward=-local.z
 const across=atan2(local.x,forward)
 const pitch=atan2(local.y,forward)
 const aim=ease(clamp((1.21-abs(across))/.63))*ease(clamp((forward-1)/7))
 camera.worldToLocal(local.set(a.x,a.y+.1,-a.s))
 const foot=atan2(local.y,-local.z)
 const base=mix(.158,.092,wing)
 const extra=clamp((pitch-.43)*.34,0,.108)*aim
 const arc=base+extra
 const headroom=clamp((pitch-.42)*30,0,9.5)*aim
 const lens=camera.fov+mix(12.6,8.35,wing)+headroom
 const target=atan(tan(.5*lens*degree)*.784)
 const tilt=clamp(arc,.04,max(.06,foot+target))
 const band=mix(.22,.118,upright)
 const offset=(across-clamp(across,-band,band))*.76
 const pan=clamp(offset,-.242,.242)*aim*upright
 camera.fov=mix(camera.fov,lens,f)
 camera.rotateX(f*tilt)
 camera.rotateY(-pan*f)
 camera.updateProjectionMatrix()
 camera.updateMatrixWorld()
}
