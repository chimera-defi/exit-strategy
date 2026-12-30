import {ground,clamp} from '../src/course.js'

export function frameShot(cam,g,n,seat,tail){
 const a=g.lead,p=g.line[seat-1],wide=cam.aspect
 const curve=clamp((n-74)/85),u=curve*curve*(3-2*curve)
 const f=.47
 const x=tail?p.x+Math.max(-2.35*u,(-51.2-p.x)*u*.56):-42.6-1.6*u
 const s=tail?p.s+1.6:a.s*(1-f)+g.line.at(-1).s*f+.18
 const y=ground(s)
 cam.up.set(0,1,0)
 if(tail){
  cam.position.set(x+4.0-1.8*u,y+2.42+.54*u,-s+6.6-.99*u)
  cam.fov=47+15*clamp(1.48-wide)
  cam.lookAt(x,y+1.13,-s)
 }else{
  const k=Math.max(1,1.15/wide)
  cam.position.set(x+1.1,y+18.4*k,-s+12.6*k)
  cam.lookAt(x,y+.84,-s)
  cam.fov=51
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 function xy(p,plus=1.5){
  const v=cam.position.clone().set(p.x,p.y+plus,-p.s).project(cam)
  return [v.x*.5+.5,.5-v.y*.5]
 }
 return {lead:xy(a),last:xy(p),gong:xy({x:-51.2,y:ground(840),s:840},1.82)}
}
