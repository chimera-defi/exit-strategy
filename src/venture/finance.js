import {group,mat,patch,tube,rod,box,oval,torus} from '../ride/kit.js'
import {joint,plume,tau,PI,sin,cos,gold,gilt,pearl} from '../rival/shape.js'
import {shark} from './smile.js'

const midnight=0x131734,marine=0x21395e,sky=0x517fab,enamel=0xfafbe9
const lapel=mat(0x263250,.38,.12),dark=mat(midnight,.76)
const piano=mat(0x090d1d,.26,.27)
const acid=0xd4ff12

// A twisted blade of silk. The far end curls in the downwash.
function cravat(body) {
 const knot=group(body,[0,.108,-1.433],[0,0,-.076])
 box(knot,[0,0,0],[.201,.202,.149],.056,mat(acid,.52),[.21,.06,-.07],2)
 const tie=joint([.01,-.039,-.026],'Golden handshake',knot)
 const fabric=mat(0xffffff,.53)
 patch(tie,12,30,(u,t)=>{
   const a=tau*u,r=sin(a)
   const w=.074+.085*t
   const x=.648*t**1.61-.079*sin(PI*t)
   const y=-.899*t+.204*t**3
   const z=-.5*sin(2.24*t)-.11*t
   const s=t<.83?1:(1-t)/.17
   const c=w*cos(a)*s
   const band=(k=>k===14||k===15||k===23||k===24)(Math.round(30*t))
   return [x+c*(1-.5*t),y+c*.8*t,z+.026*r+.063*c,
     band?0x28472b:r>0?0xabda15:acid]
 },fabric,true)
 box(tie,[.005,-.273,-.369],[.24,.046,.048],.015,gold,[.612,0,.219],1)
 oval(tie,[-.052,-.261,-.398],[.026,.023,.023],gilt,undefined,10,7)
 return tie
}

function flippers(p) {
 const wrist=group(p,[.953,.026,-1.203],[-1.385,-.082,.041])
 oval(wrist,[0,.106,.007],[.145,.097,.117],marine,undefined,16,10)
 rod(wrist,[0,-.114,0],[0,.089,0],.168,.148,pearl,16)
 rod(wrist,[0,-.036,0],[0,.043,0],.176,.169,gold,16)
 const watch=group(wrist,[.105,0,.129],[0,.75,0])
 rod(watch,[0,0,-.043],[0,0,.03],.083,.081,gilt,16)
 rod(watch,[0,0,.027],[0,0,.036],.071,.071,piano,16)
 tube(watch,[[-.042,.016,.042],[0,0,.042],[.021,.031,.042]],.007,gold,5,4)
 plume(p,[.975,.001,-1.2],[.826,.114,-1.628],[.056,-.044,-.022],[0,1,0],.166,.149,marine,sky,14)
 tube(p,[[.731,-.53,-1.173],[.79,-.172,-1.413],[.889,.177,-1.46]],.043,gold,8,7)
 rod(p,[.859,-.03,-1.448],[.893,.207,-1.463],.057,.059,piano,12)
 oval(p,[.895,.215,-1.467],[.056,.026,.057],0xe03c25,undefined,10,6)
 const phone=group(p,[-1.077,.18,-1.064],[-.165,-.095,-.297])
 oval(phone,[.081,-.074,.042],[.137,.128,.139],marine,undefined,12,9)
 rod(phone,[.061,-.187,.061],[.022,-.043,.025],.148,.141,enamel,14)
 oval(phone,[.152,-.143,-.052],[.036,.036,.03],gold,undefined,10,7)
 box(phone,[0,.178,-.059],[.322,.59,.056],.026,gold,undefined,2)
 box(phone,[0,.178,-.09],[.299,.551,.026],.013,piano,undefined,1)
 oval(phone,[0,.178,-.105],[.053,.052,.007],gold,undefined,12,8)
 // The little upward tick is the banker's good news.
 tube(phone,[[-.01,.167,-.116],[.008,.192,-.116],[.029,.184,-.116]],.008,piano,6,3)
 for(const [x,y] of [[-.096,.395],[-.025,.395],[-.096,.322]]){
   const f=[x,y,-.106]
   torus(phone,f,.03,.008,gold,undefined,5,10)
   oval(phone,f,[.026,.026,.011],mat(0x124574,.11,.61),undefined,8,6)
 }
 plume(phone,[.096,-.118,.051],[-.177,.075,-.142],[.024,.018,-.095],[0,1,0],.152,.133,marine,sky,14)
}

export function founder(p) {
 const torso=group(p,undefined,undefined,'Pinstripes')
 oval(torso,[0,.081,-.66],[.71,.626,.634],dark,undefined,24,16)
 oval(torso,[0,.211,-.753],[.48,.481,.597],mat(pearl,.72),undefined,20,12)
 for(const s of [-1,1]){
   oval(torso,[s*.604,.192,-.696],[.379,.32,.412],dark,[.086,-s*.2,s*.091],16,11)
   tube(torso,[[s*.612,.213,-.704],[s*.843,.118,-.757],[s*.937,-.004,-.895],[s*.958,-.009,-1.061]],.171,dark,12,10)
   oval(torso,[s*.958,-.009,-1.061],[.172,.171,.071],dark,undefined,12,8)
   for(let j=0;j<3;j++){
     const x=.524+j*.096
     tube(torso,[[s*(x-.059),.313,-.431],[s*x,.478,-.56],[s*(x+.087),.468,-.769],
       [s*(x+.127),.378,-.927],[s*(x+.128),.219,-1.037]],.006,0x617091,5,11)
   }
   box(torso,[s*.293,.117,-1.231],[.212,.612,.137],.056,lapel,[.17,-s*.311,-s*.52],1)
   plume(torso,[s*.277,.444,-1.067],[s*.146,-.004,-1.34],[s*.083,-.006,-.077],[1,0,0],.194,.058,enamel,pearl,10)
   tube(torso,[[s*.249,.262,-1.255],[s*.154,.096,-1.33],[s*.078,-.163,-1.303]],.009,gold,6,8)
 }
 flippers(torso)
 const tie=cravat(torso)
 const head=joint([0,.851,-.862],'Great white',p)
 const grin=shark(head)
 // The dorsal point curves back between the mast and the skull.
 plume(head,[0,.382,.004],[0,.881,.382],[0,.099,-.057],[0,0,1],.213,.081,0x346490,marine,16)
 return (time,bank,wind,hunt,bite)=>{
   const buoy=sin(4.09*time)
   head.position.y=.861+.02*buoy-.033*hunt+.041*bite
   head.position.z=-.883-.082*hunt-.046*bite
   head.rotation.set(-.018+.04*buoy-.14*hunt-.088*bite-.033*wind,
     -.267*bank+.072*sin(1.67*time),-.065-.109*bank+.035*sin(2.38*time),'YXZ')
   grin(time,hunt,bite)
   tie.rotation.set(.11*wind+.083*sin(10.73*time),.29*bank+.102*cos(7.5*time),
    .092+.254*wind+.13*bank+.074*sin(8.13*time-.74))
 }
}
