import {clamp} from './course.js'

export const life=5.8
export const stride=4
// History is sampled at 30 Hz from the fixed clock, including on replays.
// Keep separate sections when a wheel lifts, turns to flight or stops.
export function tread(g,turn){
 if(g.tick%stride)return
 const path=g.trail??=[]
 const a=g.lead
 const dir=a.yaw+turn
 const drift=clamp(Math.max(g.drift,g.braking?.57:0,a.hit*.74))
 const onStreet=!g.flight&&!a.air&&Math.abs(a.v)>3.46
 const skid=onStreet&&drift>.12?drift:0
 const charge=onStreet&&g.line.length?clamp(g.windup/.23):0
 const jet=clamp(g.boost)*clamp(Math.abs(a.v)*.08)
 // Circular buffer. Keeping the positions also lets the exhaust stream
 // curve naturally around bends without any per-frame integration.
 const slot=(g.tick/stride-1)%depth
 const o=path[slot]??={}
 o.tick=g.tick;o.t=g.time;o.x=a.x;o.s=a.s;o.y=a.y
 o.q=Math.sin(dir);o.c=Math.cos(dir)
 // YXZ orientation of the extinguishers, including the corkscrew roll.
 const roll=Math.sin(Math.abs(turn)*.5)
 const pitch=a.pitch-roll*.18
 const lean=-a.lean+Math.sign(turn)*roll*.33+.064*Math.sin(32*g.time)*a.hit
 o.sp=Math.sin(pitch);o.cp=Math.cos(pitch);o.sz=Math.sin(lean);o.cz=Math.cos(lean)
 o.lift=roll*.13
 o.skid=skid;o.charge=charge;o.jet=jet;o.swing=g.swing;o.turn=turn
}
export const depth=Math.ceil(life*30)
