// Demo Day: the west side street. Eight investor gongs hang off the curbs where
// only a slingshotting tail can reach them, and the last one is over the gap at
// the bottom of the hill. The chairs, whip and boost are the main run's (sim.js).
import {ground,clamp,generator,STEP,SPILLS,END} from './course.js'
import {fresh} from './sim.js'

const X=-42
const LIP=960
export const BATON=1.54,HEAD=.28,PAN=1.25,SWEEP=.21
// The head clears the rider's shoulder. Clip the extension if the chair
// is already underneath the disc, and test the actual circular face.
export const malletLength=(x,gong)=>Math.min(BATON,(Math.abs(gong-x)+.18)/Math.cos(SWEEP))
function ring(p,o){
 if(Math.abs(p.s-o.s)>.37)return false
 const length=malletLength(p.x,o.x)
 const x=p.x+Math.sign(o.x-X)*length*Math.cos(SWEEP)
 const y=p.y+.88+length*Math.sin(SWEEP)
 return Math.hypot(x-o.x,y-ground(o.s)-1.75)<=PAN*1.064+HEAD
}
export const GONG=994,REACH=3.7,CLEAR=2.2,QUOTA=3,SIDE=9.2
export const OLD_QUOTA=4,BRUSH=1.25
// Allow a thumb to come off the stick before the chair crosses its target.
export const CUE_LEAD=.30
// Old replays (ES1/D and the eight-gong lessons) keep the original rules.
export const DEMO_RULES=Object.freeze({
 old:Object.freeze({quota:OLD_QUOTA,swing:.79,leader:false,reach:REACH,clear:CLEAR,releaseMin:12,releaseMax:21,brush:0,minWindup:.23}),
 demo:Object.freeze({quota:QUOTA,swing:1.42,leader:true,reach:5.2,clear:2.2,releaseMin:8,releaseMax:28,brush:900,minWindup:.055})
})
export const LANTERNS=[126,178,217,264,315,365,442,491,555,631,672,722,768,832,907,946]
export const ARCS=[['PRE-SEED',185],['SEED ROUND',600],['SERIES A',885]]
export const gongX=t=>X+4.1*Math.sin((t-1)*Math.PI/5.2)
export const GONGS=[[1,205],[-1,290],[1,380],[-1,470],[1,560],[-1,660],[1,750],[-1,840]].map(([side,s])=>[X+side*SIDE,s])
const ramp=(s,x,w,run,rise,final)=>({s,x:X+x,w,run,rise,final})

export const DEMO_TRACK=Object.freeze({
 key:'demoDay',ring,x0:X,half:8.4,from:70,end:LIP,pose:GONG,fresh:course=>freshDemo(course),
 crew:[[-3,135],[3.6,245],[-4,420],[3.4,610],[-1.5,795]].map(([x,s])=>[X+x,s]),
 ramps:[ramp(334,0,5,9,1.6),ramp(516,3,5,10,1.9),ramp(706,-3,5,9,1.6),ramp(LIP,0,17,18,4.2,true)],
 rideX:gongX,
 goal:'Pick up 3 cofounders. Slingshot them into 3 of the 8 gongs, then boost through the big one.',
 heads:{
  landed:['Round oversubscribed!','Every investor heard that. Your chairs are now a unicorn.'],
  solo:['Term sheet pulled.','Lovely noise. No team. Pick up three cofounders next time.'],
  quiet:['Too quiet.','Hold Drift beside a gong, then let go just before it so your team swings out and rings it.'],
  late:['Out of runway.','The investors went to lunch. Ring gongs to refuel.'],
  missed:['Demo crashed.','Boost off the big ramp and steer through the swinging gong. Save some for the end.']
 },
 banner:'Demo Day  ·  Ring 3 gongs',
 finale(g,to){
  if(to>=94)return to<112?['Save boost for the big gong']:null
  if(to>35)return ['Hold boost to the ramp',true]
  const a=g.lead,eta=Math.max(0,GONG-a.s)/Math.max(22,a.v)
  const dx=gongX(g.time+eta)-a.x-a.vx*(g.demoRules?.leader?CUE_LEAD:.12)
  const steer=Math.abs(dx)<1.9?'Steady':dx<0?'← Left':'Right →'
  return [steer+'  ·  '+(to>=0?'Hold boost':'Through the gong'),to>=0]
 },
 judge(g,a,finish){
  if(a.s<GONG)return
  const rules=g.demoRules||DEMO_RULES.old
  if(a.air>0&&Math.abs(a.x-gongX(g.time))<rules.reach&&a.y>=ground(GONG)+rules.clear){
   // The flight ends at contact. Ease the riders onto the pavement in the landing shot.
   finish(g,g.gongs>=rules.quota?'landed':'quiet')
  }else{
   a.v=0;a.vy=0;a.vx=0
   finish(g,'missed')
  }
 }
})
export function demoCourse(seed=11){
 const list=[],rnd=generator(seed),{crew,ramps}=DEMO_TRACK
 const put=(kind,x,s,w,d,h,more)=>list.push({kind,x:X+x,s,w,d,h,home:X,...more})
 for(const [i,[x,s]] of crew.entries())put('hire',x-X,s,.95,.9,2,{index:i+1})
 // A swinging chair extends a padded mallet into the bronze rim.
 for(const [x,s] of GONGS)put('gong',x-X,s,PAN*2.128,.18,2.8)
 const clear=(s,x)=>!crew.some(([a,b])=>Math.abs(s-b)<15&&Math.abs(a-X-x)<3.6)&&
  !ramps.some(r=>s>r.s-r.run-13&&s<r.s+24&&Math.abs(r.x-X-x)<r.w/2+2)
 // Parked cars line the curbs between gongs, never in front of one.
 for(let s=96;s<910;s+=21){
  const side=Math.floor(s/21)%2?1:-1,x=side*(6.3+rnd()*.6)
  if(clear(s,x)&&!GONGS.some(([,d])=>d-s<48&&s-d<14))put(rnd()<.6?'parked':'boxes',x,s,2.1,4.35,1.76)
 }
 for(let s=165,n=0;s<900;s+=43,n++){
  const x=[2.6,-2.8,0,-3.9,3.8][n%5]
  if(!clear(s,x))continue
  if(n%3===0)put('cart',x,s,2.4,1.45,2,{style:(n/3|0)%SPILLS.length})
  else if(n%3===1){for(let k=0;k<3;k++)put('cone',x+(k-1)*.8,s+k*1.6,.5,.5,.72)}
  else put('glass',x,s,4.6,.22,3.8)
 }
 // No fuel lies on the last stretch: what goes over the gap was saved.
 for(const [x,s] of [[0,115],[2,306],[-2,500],[0,700]]){
  for(let n=0;n<3;n++)put('fuel',x,s+n*5,.7,.7,.9)
 }
 for(let k=4;k<=13;k+=3){
  put('taxi',0,k*64,4.65,2.2,1.9,{speed:8+rnd()*3,dir:k%2?1:-1,offset:rnd()*64})
 }
 list.sort((a,b)=>a.s-b.s)
 list.forEach((o,i)=>{o.id=i})
 return list
}
// Starting again from a replay's own track keeps its original rules.
const legacyTrack=Object.freeze({
 ...DEMO_TRACK,
 fresh:(course='old')=>freshDemo(course),
 banner:'Demo Day  ·  Ring '+OLD_QUOTA+' gongs',
 goal:'Pick up 3 cofounders. Swing them into '+OLD_QUOTA+' gongs, then boost through the big one.'
})
// Live controls only: a player who lifts both thumbs just after a genuine
// Drift windup keeps the aimed swing for a beat. State lives outside the game
// so recorded inputs replay through the plain simulation unchanged.
export function demoCarry(){
 let race=null,steer=0,left=0
 return (g,input)=>{
  if(g!==race){race=g;left=0}
  if(!g?.demoRules?.leader)return input
  if(left>0){
   if(input.steer===0&&!input.brake&&g.swing>0){
    left=Math.max(0,left-STEP)
    return {...input,steer}
   }
   left=0
  }
  const a=g.lead,rules=g.demoRules
  if(g.braking&&!input.brake&&input.steer===0&&g.windup>=rules.minWindup&&
     g.line.length&&g.swing<=0&&a.s<END-18&&Math.abs(g.steer)>=.17){
   steer=g.steer;left=.45
   return {...input,steer}
  }
  return input
 }
}
export function freshDemo(course='demo'){
 const rules=course==='demo'?DEMO_RULES.demo:DEMO_RULES.old
 const g=fresh(382,false,course)
 g.objects=demoCourse()
 g.track=rules===DEMO_RULES.old?legacyTrack:DEMO_TRACK
 g.demoRules=rules
 g.swingTime=rules.swing
 g.gongs=0
 Object.assign(g.lead,{x:X,s:DEMO_TRACK.from,y:ground(DEMO_TRACK.from),v:19})
 return g
}
