// Torso-local coordinates, nose at -12.4, eyes on ±Z, tail joint at +11.8.
// Position the centre of mass on a ballistic arc (5.2 seconds to cross).
const clamp=t=>Math.max(0,Math.min(1,t))
export function ease(a,b,t){
 const u=clamp((t-a)/(b-a))
 return u*u*(3-2*u)
}
export function leap(u){
 const t=u-.5
 const pitch=.88*Math.atan(4.39*t)-.159*ease(.62,.744,u)*ease(.86,.762,u)
 return {x:-61.25*t,y:16.55-136*t*t,z:1.55*Math.sin(5.1*t),
  pitch,roll:-.094-.133*Math.cos(t*9),yaw:.087*Math.sin(7*t)}
}
