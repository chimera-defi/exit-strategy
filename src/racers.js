import {wheelShade,chairCoat} from './footlights.js'
import {createOutrider} from './outrider/index.js'
import {corkscrew} from './bellRun.js'
import {tether} from './tow.js'
import * as T from 'three'
import {aviators} from './gold.js'
import {portraitLight} from './afterhours.js'
import {heroLight} from './heroLight.js'
import {heroMotion} from './heroMotion.js'
import {dressCast} from './detail.js'
import {createRider} from './ride/index.js'
import {TERN_PERCH} from './tern/index.js'
import {sunbird} from './sunbird.js'
import {travelingFriend} from './companion.js'
import {complete} from './tour.js'
import {pivotAngle,rampFor,floorAt} from './sim.js'
import {V,blob,prop,TAU} from './art.js'
import {marker} from './markers.js'
import {CREW,PEOPLE,DECK,SEA,ferryX,END,ground,clamp,slope,ease,mix,deckY} from './course.js'

function crownOfBrakes(hero){
 const b=prop('The Golden Parachute')
 b.cap(0,0,0,.159,.079,0xffac20,24,.172)
 b.cap(0,.01,0,.167,.019,0xffdd85,24,.17)
 b.cap(0,.067,0,.179,.018,0xffdc61,24)
 const p=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r]
 for(let j=0;j<8;j++){
  const a=TAU*j/8
  const top=p(a,.198,j%2?.185:.218)
  const points=[p(a+TAU/16,.17,.077),p(a-TAU/16,.17,.077),top]
  b.face(points,0xffc333);b.face(points.reverse(),0xf08016)
  const [x,y,z]=top
  b.cap(x,y-.01,z,.018,.028,j%2?0x3bb7b3:0xf64030)
 }
 const crown=b.finish()
 for(const mesh of crown.children)mesh.material=new T.MeshStandardMaterial({vertexColors:true,metalness:.63,roughness:.245})
 crown.position.set(-.019,.26,-.033)
 crown.rotation.z=.137
 hero.root.getObjectByName('Mask').add(crown)
 crown.visible=false
 return crown
}
export function racers(scene,night,stamps=new Set(),local=false){
 const lightCoat=chairCoat()
 const kit=PEOPLE.map((name,i)=>{
  const r=createRider({index:i,seed:i+1,lod:i>0})
  portraitLight(lightCoat(r.root),night)
  const shade=wheelShade(blob(2.27,2.52),r.root,night,ground)
  r.root.scale.setScalar(i?.88:1)
  scene.add(r.root,shade)
  if(i===0)return {...r,shade}
  const link=tether()
  scene.add(link.mesh)
  return {...r,shade,link,...marker(scene,name,i)}
 })
 dressCast(scene,kit.slice(1))
 const hero=kit[0],crown=crownOfBrakes(hero),shades=aviators(hero)
 heroLight(hero.root,night)
 const motion=heroMotion(hero.root,hero.update)
 hero.update=motion
 let lastCrew=0
 const makeTern=()=>sunbird(night,globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
 const followTern=travelingFriend(scene,hero.root,stamps,makeTern,TERN_PERCH,local)
 let rival
 function addRival(r){
  portraitLight(lightCoat(r.root),night)
  const shade=wheelShade(blob(2.35,2.52),r.root,night,ground)
  rival={...r,shade}
  scene.add(rival.root,shade)
  rival.root.visible=shade.visible=false
  return rival
 }
 // Unhitch at touchdown. Each chair skids to its own spot in the company photo.
 const marks=[[0,8.5],[-1.35,9.59],[1.35,9.6],[-2.79,10.55],[2.78,10.66],[4.12,11.19]]
 function pose(g,a,j,ending,time,match){
  const wet=g.outcome==='swim',won=['landed','solo','quiet'].includes(g.outcome)
  const lag=Math.max(0,ending-.07*(j+1))
  const f=ease(clamp(lag/.94))
  const [slot,z]=marks[j+1]
  const balance=match?.seats.every(s=>s.outcome==='landed')?(match.seats[0].line.length-match.seats[1].line.length)*.829:0
  const offset=g.duel
   ?match.seats[1-g.team].outcome==='landed'?(g.team?1:-1)*(.976+(j+1)*1.66)+balance:((j+1)-g.line.length/2)*1.66
   :slot-(g.line.length===5?.69:g.line.length===3?-.52:0)
  const ride=g.track&&won
  if(ride){
   // Everyone lines up along the middle car.
   const f=ease(clamp(lag/.94)),up=g.track.rideX(g.time)+(j+1-g.line.length/2)*1.4
   const landing=g.gongs==null?g.lead.y:ground(g.track.pose)
   return {x:mix(a.x,up,f),y:mix(a.y,landing,ease(clamp(lag/.43))),s:mix(a.s,g.track.pose,f),angle:mix(a.yaw,Math.PI,f),f,wet:false}
  }
  const x=won?ferryX(g.boatTime??g.time)+offset:wet?g.lead.x+offset*1.17:a.x
  const y=won?deckY():wet?SEA-.77+.091*Math.sin(time*3.1+j):a.y
  const s=won?DECK.front+(g.duel?8.23+Math.abs(offset)*.25:z):wet?g.lead.s+offset*.32:a.s
  const angle=(a.x>x?1:-1)*Math.PI+Math.atan2(-1.14-offset,6)
  const bump=won?.19*Math.abs(Math.sin(lag*14))*clamp(1.07-lag*1.66):0
  return {x:mix(a.x,x,f),y:mix(a.y,y,ease(clamp(lag/.43)))+bump,s:mix(a.s,s,f),
   angle:mix(a.yaw,angle,f),f,wet}
 }
 function animate(primary,time,dt,intro,elapsed,preview={},match=null,speech,poseAtDesk=null){
  if(primary.line.length>lastCrew)motion.cheer()
  lastCrew=primary.line.length
  shades.visible=!!primary.shades
  crown.visible=primary.slides===complete
  const bird=match?.seats[1]
  if(rival&&!bird)rival.root.visible=rival.shade.visible=false
  for(let row=0;row<kit.length+(bird?1:0);row++){
   const i=row%kit.length
   const other=row===kit.length
   const g=(other||bird&&i&&bird.line.some(a=>a.index===i))?bird:primary
   const me=g.lead,ending=match&&g.outcome?Math.max(0,match.clock-g.time)+elapsed:elapsed
   const {root,update,shade,link,ring,showMarker}=other?rival:kit[i]
   if(!other)root.scale.setScalar(primary.bay?.meeting?1.8:(i?.88:1)*((primary.free||primary.track||primary.ipo)?1:1.1))
   const j=i?g.line.findIndex(p=>p.index===i):-1
   const a=i?g.line[j]:me
   if(i){
    const rider=kit[i]
    if(g.ipo&&a&&(g.ipo.stage==='pier'||g.bay)){
     if(!rider.outrigger){
      const o=rider.outrigger=createOutrider({index:i,night})
      root.add(o.root);rider.tips=o.tips
     }
     const lag=1+i*.113
     const wing=clamp(1-(1-g.ipo.wing)*lag)
     const water=g.ipo.stage==='pier'?clamp(1-(1-g.ipo.water)*lag):clamp(g.ipo.water*lag)
     rider.outrigger.update({time,water,wing,bank:a.lean,speed:a.v})
    }else if(rider.outrigger)rider.outrigger.root.visible=false
   }
   if(link)link.mesh.visible=false
   if(ring)ring.visible=false
   root.visible=shade.visible=true
   if(a){
    const pre=i?0:intro
    const bob=(a.air||intro||ending?0:.007*Math.sin(time*(11+.8*a.v)))
    const land=g.outcome==='landed'||g.outcome==='solo'
    const stand=pose(g,a,j,g.ipo?0:ending,time,match)
    const {x,y:yy,s,f:lift,angle,wet}=stand
    const headshot=bird&&pre
    // Keep the seat and its tow points on the collision path, even as the spring crosses centre.
    const px=headshot?(other?1.12:-1.12):x
    root.position.set(px,yy+.018+bob,-s)
    const rear=!i&&g.line.length>0&&g.time-(g.events.findLast(e=>e.kind==='hire'||e.kind==='steal')?.t??-4)
    const glance=i||g.outcome?0:rear!==false&&rear>=0&&rear<1.6?ease(clamp(.8-Math.abs(rear-.8))/.8):0
    root.rotation.set(a.pitch*(1-lift),mix(angle,poseAtDesk?.yaw??(-2.86+Math.sin(time*.7)*.087),pre),-a.lean*(1-lift)+.064*Math.sin(32*time)*a.hit,'YXZ')
    if(!i&&g.pivot&&!g.pivot.complete){
     const roll=Math.sin(Math.PI*g.pivot.turn)*(1-lift)
     root.rotation.y+=pivotAngle(g)*(1-lift)
     root.rotation.z+=roll*.33*g.pivot.dir
     root.rotation.x-=roll*.18
     root.position.y+=roll*.13
    }
    if(g.ipo)root.rotation.z-=corkscrew(g,i)
    if(headshot)root.rotation.y=Math.PI+(other?-.25:.25)+Math.sin(time*1.3)*.065
    if(wet)root.rotation.z+=lift*(.29*Math.cos(time*2.7+j)+.21)
    const stop=clamp(ending*1.8)
    update({time,dt,speak:!other&&speech?.actor===i?speech.amount:0,speed:Math.abs(a.v)*(1-pre)*(1-stop),steer:mix(i?a.lean/.27:g.steer,Math.sin(time*2+i)*.3,lift),air:clamp(a.air*5)*(1-stop),boost:(i?g.boost*.27:g.boost)*(1-stop),look:glance,hit:a.hit,victory:g.ipo?.result==='public'?ease(clamp((g.time-g.ipo.at-.83)*.83)):g.outcome==='landed'&&(!match||match.winner===g.team)?lift:0,soggy:wet?lift:match&&match.winner!==g.team?lift*.7:0,...(!i&&poseAtDesk?{steer:poseAtDesk.steer*pre,look:poseAtDesk.look*pre,boost:poseAtDesk.boost*pre}:{}),...(!i?preview:{})})
    if(i)link.mesh.visible=ending<.11&&!(g.ipo?.wing>.37)
    const ramp=rampFor(g,a.s,a.x)
    const deck=a.s>END
    const floor=deck?deckY():g.free&&Math.abs(a.x)>29?ground(a.s):g.track&&(land||g.outcome==='quiet')?(g.gongs==null?g.lead.y:ground(g.track.pose)):floorAt(g,a.s,a.x)+(ramp?ramp.rise*(1-(ramp.s-a.s)/ramp.run):0)
    shade.visible=!deck||land
    shade.position.set(px,floor+.047,-s)
    shade.rotation.x=-Math.PI/2+(deck?0:Math.atan(slope(a.s)+(ramp?ramp.rise/ramp.run:0)))
    const k=1/(1+Math.max(0,yy-floor)*.83)
    shade.scale.setScalar(k)
   }else{
    const [x,s]=(g.track?.crew||CREW)[i-1]
    const d=s-me.s
    const db=bird?s-bird.lead.s:Infinity
    root.visible=shade.visible=ring.visible=!g.free&&intro<.63&&(d>-3&&d<136||db>-3&&db<136)
    if(!root.visible)continue
    root.position.set(x,ground(s)+.05,-s)
    root.rotation.set(-slope(s),Math.PI+.24*Math.cos(time*2+i),0,'YXZ')
    update({time,dt,speak:speech?.actor===i?speech.amount:0,speed:0,steer:Math.sin(time*3+i)*.3,look:0})
    ring.position.set(x,ground(s)+.065,-s)
    ring.rotation.x=Math.atan(slope(s))
    const distance=Math.min(d>=-3?d:Infinity,db>=-3?db:Infinity)
    showMarker(distance,time)
    shade.position.copy(ring.position)
    shade.scale.setScalar(1)
    shade.rotation.x=ring.rotation.x-Math.PI/2
   }
  }
  // The recruitment order can change in a duel, so attach both ends
  // after everyone, including Marlowe, has moved to the current frame.
  function train(g,driver){
   const charged=g.swing>0?clamp(g.swing*1.72):clamp(g.windup/.23)
   let ahead=driver.root
   for(const [j,actor] of g.line.entries()){
    const {link,root}=kit[actor.index]
    if(link.mesh.visible)link.connect(root,ahead,driver===rival,charged,g.swing>0,time*34-j*2.1)
    ahead=root
   }
  }
  if(primary.line.length)train(primary,hero)
  if(bird?.line.length)train(bird,rival)
  hero.root.updateWorldMatrix(true,true)
  followTern(primary,time,intro,elapsed)
  if(bird)rival.root.updateWorldMatrix(true,true)
 }
 return {hero,kit,animate,addRival}
}
export function cameraRig(cam){
 let prev=null,trail=0
 return function follow(g,time,dt,intro,ending,shake=0,orbit=0,mode='chase'){
  const a=g.lead,p=cam.aspect<1
  if(dt<=0||!g.line.length)trail=g.line.length
  trail=mix(trail,g.line.length,1-Math.exp(-dt*5.7))
  const desk=intro>0,over=g.phase==='end',launch=a.s>=(g.track?.end??END)-28,x0=g.track?.x0||0
  const speed=clamp(Math.abs(a.v)/33)
  const ride=mode==='wide'
  const driftOff=-a.vx*.085
  const close=p&&!ride
  const nt=close?g.line.length:trail
  const tail=g.line.at(-1)||a
  const chainYaw=g.line.length?Math.atan2(tail.x-a.x,a.s-tail.s):a.yaw*.19
  const span=g.line.length?Math.max(...g.line.map(p=>Math.hypot(p.x-a.x,p.s-a.s))):0
  const yaw=(close?chainYaw:a.yaw*.19)+orbit
  const curb=ease(clamp((Math.abs(a.x-x0)-6.4)/4.3))*ease(clamp((a.s-14)/40))*(1-ease(clamp((a.s-(g.track?.end??END)+51)/34)))
  // The big close size belongs to the launch and to a pickup; steady racing
  // sits back so the next car, ramp and cash stay in view.
  const joined=close?g.events.findLast(e=>e.kind==='hire'||e.kind==='steal'):null
  const age=joined?g.time-joined.t:-1
  const moment=close?Math.max(1-ease(clamp((g.time-1)/.9)),age>=0?ease(clamp(age/.25))*ease(clamp((1.5-age)/.6)):0):0
  const steady=1-moment
  const distance=close?mix(8.1+span*.4+speed*.42+g.boost*1.2,4.55+span*.32+speed*.42+g.boost*1.9,moment)+curb*2.6:(p?6.62:4.85)+(ride?2.5:0)+nt*(p?2.75:2.41)+speed*.43
  const camS=a.s-Math.cos(yaw)*distance
  const drift=clamp(((g.line.at(-1)?.x??a.x)-a.x)*.31,-2,2)
  // Look over the train's shoulder on narrow screens. Straight down the
  // centre, the last hire hides the driver as soon as the street levels out.
  const shoulder=p&&!g.duel&&!orbit?ease(clamp((nt-.8)/3.35)):0
  // Lift with the first hire, then ease to one side for the ferry jump.
  // The chairs and their tow lines stay on the path used for contacts.
  const crew=close&&!g.duel&&!g.track&&!g.ipo&&!g.free&&!orbit?ease(clamp(trail)):0
  const ferrySide=crew*1.45*ease(clamp((a.s-END+28)/35))
  const side=close?.42+shoulder*.18+ferrySide:Math.min(p?1.24:3.28,nt*.98)+shoulder*2.85
  const dx=close?Math.sin(yaw)*distance+Math.cos(yaw)*side:(Math.cos(yaw)*(driftOff+drift+side) + Math.sin(yaw)*distance)
  const cy=launch?Math.max(a.y+2.7,g.track?ground(a.s)+4:ground(END)+6+clamp((a.s-END+24)/30)*1.42):
   Math.max(a.y+(close?1.5+steady*1.35:2.08),ground(camS)+(close?.85+steady*1.35:2.01))
  const pos=V(x0+clamp(a.x-x0+dx,-11.56,11.56),cy+(close?nt*.05+shoulder*.15:nt*.54+shoulder*1.72)+(ride?1.65:0),-camS)
  pos.y+=crew*1.15
  const tilt=mix(0,1,clamp((a.s-8)/18))
  const targetY=mix(a.y,ground(a.s+4),.62*tilt)
  const ahead=close?6.0+speed*2.2+g.boost*1.6:3.63
  const streetY=targetY+(close?.56+steady*1.75+speed*.34+nt*.02:1.23-nt*.11)
  // Blend into the deck view over the approach instead of snapping at 28 m.
  const aimY=crew?mix(streetY,a.y-.55,ease(clamp((a.s-END+35)/14)))-crew*.8:launch?a.y-.55:streetY
  const target=V(close?a.x-Math.sin(yaw)*ahead:a.x+a.vx*.088-Math.sin(yaw)*3,aimY,-a.s-ahead*Math.cos(yaw))
  // Leave the fifth chair a little more room on the inside of a turn.
  target.x-=shoulder*(close?0:.69)
  // Along the sidewalk a conventional chase camera can end up inside
  // a spectator, tree or awning. Move the boom over the road and look
  // down on the whole line while still aiming at the front chair.
  if(curb){
   const lane=x0+clamp(pos.x-x0,close?-9.4:-6.12,close?9.4:6.12)
   pos.x=mix(pos.x,lane,curb)
   pos.y+=curb*(close?2.0:p?3.46:3.26)
   target.z+=curb*(close?1.4:2.52)
   target.x+=curb*Math.sign(a.x-x0)*(close?.1:.34)
  }
  if(a.air>0&&a.s<42)target.y=Math.max(target.y,a.y+1.1)
  if(a.s<19){
   pos.y=Math.max(pos.y,5.25)
   target.y=Math.max(a.y+.57,target.y-1)
  }
  if(over){
   const f=ease(clamp(ending/1.22)),deck=g.outcome==='landed'||g.outcome==='solo'||g.outcome==='quiet'
   const x=deck?g.track?g.track.rideX(g.time):ferryX(g.boatTime??g.time):a.x,y=deck&&!g.track?deckY():deck&&g.gongs!=null?ground(g.track.pose):a.y
   const z=deck?g.track?-g.track.pose:-DECK.front-8.5:-a.s
   const dx=g.duel||p||deck?0:-.55
   const dist=g.track&&deck?p?clamp(6.2/cam.aspect,8,15):9.6:g.duel?p?clamp(8.35/cam.aspect,8.35,29):clamp(13.97/cam.aspect,7.75,14):p?clamp(5.38/cam.aspect,5.55,16):6.95
   pos.lerp(V(x+dx+.14*Math.cos(time*.65),y+(g.track&&deck?3.3:p?2.45:1.79),z+dist),f)
   target.lerp(V(x+dx,y+(g.duel?(p?-1.36:-.48):p?-1.83:1.16),z),f)
  }
  if(desk){
   const from=p?V(-.12,4.75,4.07):V(-.069+.085*Math.sin(time*.57),4.47,2.86)
   const to=p?V(0,4.54,0):V(-1.32,4.24,-.26)
   pos.lerp(from,intro)
   target.lerp(to,intro)
  }
  const bank=desk?0:a.lean*(ride?-.08:close?.38:.218)*(1-clamp(ending*2))
  cam.rotation.order='YXZ'
  if(!prev||dt<=0||Math.abs(pos.z-prev.z)>6||intro>.995)prev=pos.clone()
  const damp=1-Math.exp(-dt*13)
  prev.x=mix(prev.x,pos.x,damp)
  prev.y=mix(prev.y,pos.y,1-Math.exp(-dt*10))
  prev.z=pos.z
  cam.position.copy(prev)
  cam.position.x+=shake*.105*Math.cos(time*112)
  cam.position.y+=shake*.113*Math.sin(time*95)
  cam.lookAt(target)
  cam.rotateZ(bank+Math.cos(time*127)*shake*.03)
  const fov=mix((close?74:p?70:58)+(ride?4:0)+speed*(close?4.5:5.7)+g.boost*(close?3.5:7.9)+(launch?4:0),p?65:54,intro)
  cam.fov=mix(fov,p?71:46,ease(clamp(ending/1.26)));cam.updateProjectionMatrix()
 }
}
