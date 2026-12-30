import {polys} from './pen.js'
import {clamp,mix,ease,ground,END,DECK,ferryX,deckY,SEA} from './course.js'
import {Vector3} from 'three'

const {sin,cos,abs,min,max}=Math
const teal='#143044',orange='#ff591e',cream='#fff0ce',sun='#ffbf36'
const between=(a,b,u)=>mix(a,b,ease(u))

// The shot selector never moves a chair. Every angle follows the physics
// replay, including the particular follower that sent a car into the air.
export function filmCamera(cam,clip,reduce=false){
 const {shot,seat:g,duel,u}=clip,e=shot.event,a=g.lead
 const actor=g.line.find(v=>v.index===e.actor)??a
 const x=a.x,s=a.s,h=a.y,dir=e.x>0?-1:1
 const p=clamp((1.3-cam.aspect)/.86),safe=1+.64*p
 const eye=new Vector3(),target=new Vector3(x,h+1.16,-s)
 let lens=47,tilt=0
 const position=(cx,y,cs)=>eye.set(cx,y,-cs)
 const glide=reduce?.45:u
 const tail=g.line.at(-1)??a
 switch(shot.cam){
  case 'window':{
   const sy=between(4.09,2.52,glide)
   const width=duel?1.54:1
   const gap=(4.8-1.42*glide)*safe*width
   lens=mix(38,48,glide);tilt=-.068*glide
   if(duel){
    const l=duel.seats[0].lead,r=duel.seats[1].lead
    const radius=abs(l.x-r.x)*.5+1.02
    const margin=radius/(cam.aspect*Math.tan((lens+18*p)*Math.PI/360))
    target.set((l.x+r.x)*.5,(l.y+r.y)*.5+1.03,-(l.s+r.s)*.5)
    position(target.x-.24,sy,max(10.36,max(l.s,r.s)+max(gap,margin)))
   }else{
    position(x+mix(-.58,2.25,glide),sy,max(10.36,s+gap))
    target.y=h+1.03
   }
   break
  }
  case 'team':{
   const subject=g.line.find(m=>m.index===e.index)
   const tx=subject?.x??e.worldX??x
   const ts=subject?.s??e.worldS??s
   const mid=mix(x,tx,.41),d=clamp(s-ts,-1.34,2.4)
   const range=4.26+min(2.4,abs(x-tx)*.82)+p*3.13
   position(mid+dir*range*(1.17-.38*glide),h+2.32+.54*cos(glide*3),s+range*(.4+.3*glide))
   target.set(mid,h+1.09,-s+.53*d)
   lens=44;tilt=.047*dir
   break
  }
  case 'spin':{
   const b=duel?duel.seats[1-e.team].lead:tail
   const dz=clamp(s-b.s,-5,12)
   const mid=mix(x,b.x,.46)
   const angle=mix(-.51,.85,glide)*dir
   const d=(7+min(6,abs(dz)*.49))*safe
   const center=s-dz*.44
   position(mid+d*sin(angle)*.66,h+d*1.13,center-d*cos(angle)*.71)
   target.set(mid,mix(h,b.y,.39)+.46,-center)
   lens=50;tilt=-.14*angle
   break
  }
  case 'impact':{
   const force=e.kind==='smash'
   const rise=clamp((clip.source-e.t)*1.3)
   const side=force?(Math.sign(e.worldX-e.x)||1):dir
   const boom=(5.4+(force?5.3:1.55)*glide)*safe
   const cx=clamp(actor.x+(force?-side:side)*boom*.63,-7.42,7.42)
   position(cx,actor.y+2.96+rise*1.28,actor.s+boom*.88)
   target.set(actor.x+(force?side*rise*3.13:0),actor.y+1.22+(force?rise*2.85:0),-actor.s)
   lens=force?57:48;tilt=side*rise*.16
   break
  }
  case 'pivot':{
   const range=(5.4+1.42*glide)*safe
   const sweep=(glide-.52)*1.13*e.dir
   position(x+sin(sweep)*range,h+1.63+glide*1.1+min(1.7,g.line.length*.91),s-cos(sweep)*range)
   target.set(x,h+1.04,-s)
   lens=43;tilt=.153*e.dir*sin(glide*Math.PI)
   break
  }
  case 'leap':{
   const d=6.48+g.line.length*.46
   position(x+dir*d,h+1.13+glide*2.18,s+(4.42+p*5.87))
   target.set(x,h+1.21,-s+1)
   lens=42;tilt=-dir*.09*glide
   break
  }
  case 'dolly':{
   const d=(4.56+min(4.2,g.line.length)*.69)*safe
   position(x+dir*d*mix(.36,.89,glide),h+1.43+glide*1.7,s+d*(.89-.51*glide))
   target.set(x,h+1.17,-s+min(2.6,.59*g.line.length))
   lens=49;tilt=.074*dir
   break
  }
  case 'ferry':{
   const flight=clamp((s-END+6)/25)
   const radius=10.6+4.28*flight
   const spin=mix(.1,1.35,glide)
   const d=radius*safe
   const tx=mix(x,ferryX(g.time),flight*.38)
   position(tx-d*(.5+.47*sin(spin)),h+6.6-4.95*glide,s-d*cos(spin)*1.14)
   target.set(tx,h+1.08,-s+min(2.5,g.line.length*.53))
   lens=52;tilt=glide*.064
   break
  }
  case 'payoff':{
   const landed=g.outcome==='landed'||g.outcome==='solo'
   const wet=g.outcome==='swim'
   const cx=landed?ferryX(g.boatTime??g.time):x
   const cz=landed?DECK.front+8.64:s
   const cy=landed?deckY():wet?SEA:h
   const wide=duel?9:5.7+g.line.length*.32
   const step=clamp((clip.source-g.time)/1.08)
   const gap=wide*(1+1.43*p)+2*(1-glide)
   // Travelling past the crew as the chairs slide into their photo marks.
   const angle=between(.95,.051,clamp(glide*1.94))
   const center=mix(s,cz,ease(step))
   position(cx-gap*sin(angle),cy+between(4.1,1.94,glide),center-gap*cos(angle))
   target.set(cx,cy+(wet?.51:1.02),-center)
   lens=42;tilt=-.03+.03*glide
   break
  }
  default:{
   const offset=g.line.length*2.24
   const d=(6.1+offset)*safe
   position(x+dir*(1.13+glide*3),h+3.13+offset*.44,s-d)
   target.set(x,h+1.15,-s+offset*.33)
   lens=58;tilt=-.075*dir
  }
 }
 if(shot.cam!=='ferry'&&shot.cam!=='payoff'){
  eye.x=clamp(eye.x,-8.49,8.49)
  eye.y=max(eye.y,ground(-eye.z)+1.4)
 }
 if(-eye.z<END)eye.y=max(eye.y,ground(-eye.z)+1.42)
 const height=eye.distanceTo(target)
 target.y-=height*(.046+p*.058)
 cam.position.copy(eye)
 cam.fov=lens+p*18
 cam.up.set(0,1,0);cam.lookAt(target)
 if(!reduce)cam.rotateZ(tilt)
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}

function stripe(p,x,y,w,h,fill){
 p.fillStyle=fill
 p.fillRect(x,y,w,h)
}

export function printFrame(canvas,clip,reduce=false,inRoom=false){
 const p=canvas.getContext('2d')
 const w=canvas.width,h=canvas.height,portrait=w<h
 const z=portrait?w/635:min(h/720,w/1040),W=w/z,H=h/z
 p.clearRect(0,0,w,h)
 p.save();p.scale(z,z);p.textBaseline='alphabetic'
 const {shot,index,plan,u,time}=clip
 const end=shot.cam==='payoff',open=shot.cam==='window'
 const pos=ease(clamp((u-(end?.32:.081))*(end?5.5:7.8)))
 const fade=end?1:1-ease(clamp((u-.92)*12.5))
 const a=portrait?27:51
 const solid='#111f2a'
 const tint=p.createLinearGradient(0,H,0,H-(portrait?317:237))
 tint.addColorStop(0,'#051624d8');tint.addColorStop(1,'#08162200')
 stripe(p,0,H-(portrait?317:237),W,portrait?317:237,tint)
 // A corner bug and editorial marks, printed in the saved clip as well.
 p.save();p.translate(a,portrait?56:37);p.transform(1,0,-.12,1,0,0)
 stripe(p,-2,-7,203,41,solid)
 stripe(p,-2,-7,9,41,orange)
 p.fillStyle=cream;p.font='italic 900 29px Barlow'
 p.fillText('EXIT',16,24);p.fillStyle=orange;p.fillText('STRATEGY',70,24)
 p.restore()
 const x=end?W*.5:a,y=H-(portrait?132:inRoom?82:59)
 const scale=reduce?1:.86+.14*pos
 p.globalAlpha=pos*fade
 p.save()
 p.translate(x-(reduce||end?0:(1-pos)*91),y)
 p.rotate(end?-.038:-.053)
 p.scale(scale,scale)
 const size=end?99:75
 const full=shot.title.toUpperCase()
 const limit=portrait?W-2*a:end?W*.86:W*.59
 p.textAlign=end?'center':'left'
 p.font='italic 900 '+size+'px Barlow'
 p.lineJoin='round'
 p.strokeStyle=solid;p.lineWidth=7.1
 p.strokeText(full,4,7,limit);p.fillStyle=solid;p.fillText(full,4,7,limit)
 p.strokeText(full,0,0,limit);p.fillStyle=end?sun:cream;p.fillText(full,0,0,limit)
 const message=shot.caption.toUpperCase()
 p.font='italic 900 26px Barlow'
 const len=min(p.measureText(message).width+27,limit)
 const top=-size*.82-44
 p.transform(1,0,-.073,1,0,0)
 stripe(p,end?-len*.5:0,top,len,34,end?cream:orange)
 p.fillStyle=end?teal:'#111d28';p.fillText(message,end?0:12,top+26,len-21)
 p.restore()
 p.globalAlpha=1
 if(!reduce&&!open&&u<.09){
  p.globalAlpha=1-u/.09
  const head=u/.09*W*.52
  polys(p,[[0,0],[.19*W-head,0],[-head,H],[0,H]],orange)
 }
 if(inRoom){p.restore();return}
 p.globalAlpha=1
 stripe(p,0,H-6,W,6,'#0e1e2d')
 stripe(p,0,H-6,W*clamp(time/plan.length),6,orange)
 for(const s of plan.shots.slice(1))stripe(p,W*s.start/plan.length,H-6,3,6,cream)
 p.restore()
}
