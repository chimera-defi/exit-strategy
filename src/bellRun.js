import {STEP as dt,clamp,mix,ease,ground,slope,SEA} from './course.js'
import {fresh,encode,decode,step,idle} from './sim.js'
import {PIER,express,sail} from './tide.js'
import {underwriter} from './sponsor.js'
import {OPENING,SPLASH,LIFT,STRIKE,BLUE,UNDER,ABOVE,line,pose,height,bearing,ramp,bellX,bellY,deposits} from './bellLine.js'

const {sin,cos,min,max,abs,atan2,PI,hypot}=Math
const approach=(a,b,k)=>mix(a,b,-Math.expm1(-dt*k))
const angle=a=>atan2(sin(a),cos(a))
const follow=(a,b,k)=>a+angle(b-a)*(-Math.expm1(-dt*k))
export const IPO_TIME=41
export const BELL_RADIUS=9
export const closingTime=m=>IPO_TIME+(m.blue?3:0)
// A fixed rival has the same line in every replay. The shark cuts inside
// on the street and loses speed climbing above the bridge. Smooth slopes
// at the sector joins keep the rotorcraft flying without speed jumps.
const sectors=[[0,OPENING+14],[2,784],[5.1,879],[7,927],[10.8,1075],[13.7,1172],[15.3,1225],
 [17.71,1308],[20.1,1375],[23.25,1544],[25.6,1635],[28.8,1782],[33.3,1921],[37.2,1990],[IPO_TIME,STRIKE]]
const rate=sectors.slice(1).map(([t,d],i)=>(d-sectors[i][1])/(t-sectors[i][0]))
const slopes=sectors.map((p,i)=>i===0?rate[0]:i===rate.length?34:2/(1/rate[i-1]+1/rate[i]))
export function sharkDistance(t){
 for(let i=1;i<sectors.length;i++){
  const [a,x]=sectors[i-1],[b,z]=sectors[i]
  if(t<=b){
   const u=(t-a)/(b-a)
   return mix(x,z,ease(u))+(b-a)*u*(1-u)*((1-u)*slopes[i-1]-u*slopes[i])
  }
 }
 return STRIKE+min(70,(t-IPO_TIME)*34)
}
function note(g,kind,more){
 const {x,s,y}=g.lead
 g.events.push({kind,t:g.time,id:++g.lastEvent,x,s,y,...more})
}
function rival(g){
 const {ipo:m,buyout:c}=g,t=g.time
 const sold=closingTime(m)
 const freeze=m.blue?clamp(t-g.bay.funded,0,3):0
 const splash=sin(freeze*PI/3)
 const d=m.pursuer=sharkDistance(t-freeze)
 const q=ramp(d,STRIKE-63,STRIKE),leave=ramp(d,STRIKE,STRIKE+59)
 const side=mix(5.8*sin(t*.71+.74),10.7*sin(t*1.1),ramp(d,PIER,SPLASH))
 const at=pose(d,d<STRIKE?side*(1-q):-47*leave)
 const airborne=d>LIFT,low=d>=SPLASH&&d<LIFT
 const y=mix(at.y,SEA+.43,ramp(d,PIER,SPLASH)*(1-ramp(d,LIFT,LIFT+10)))
 const z=clamp((d-PIER)/(SPLASH-PIER))
 const street=14+1.6*cos(.9*t)
 const water=12.8+14*sin(z*PI)
 const ahead=mix(mix(street,water,ramp(d,PIER-16,PIER)),10.3,ramp(d,LIFT-20,LIFT+20))
 const b=c.shark
 b.x=at.x+q*bellX(sold)+splash*8.6
 b.s=at.s
 b.y=mix(y+ahead,bellY(sold),q)+11*leave+16*splash
 b.yaw=-at.dir+.129*sin(.95*t)+1.57*leave+4*PI*ease(freeze/3)
 b.speed=mix(33,50,ramp(d,LIFT-25,LIFT+38))*(1-splash)
 b.bank=clamp(bearing(d,4)*38+.36*cos(.71*t)+splash,-1,1)
 c.age=t;c.draw=.74
 c.target={x:at.x,s:at.s,y,radius:4.71,wet:low,air:airborne,heat:0}
 c.result=d>=STRIKE?'arrived':null
 c.done=sold
}
export function openingRun(seed=382){
 const g=fresh(seed)
 const a=g.lead
 for(let j=0;j<=5;j++){
  const s=OPENING-2.38*j
  const p={...a,index:j,s,x:0,y:ground(s),v:24,vs:24,pitch:Math.atan(slope(s))}
  if(!j)Object.assign(a,p)
  else g.line.push(p)
 }
 for(const o of g.objects)if(o.kind==='hire')g.taken.add(o.id)
 g.fuel=100
 g.ipo={
  stage:'street',d:OPENING,lane:0,lateral:0,wing:0,water:0,roll:null,turn:0,
  stock:0,earned:0,coin:0,trail:[],pursuer:0,stamps:0,press:0,rolls:0,spoke:0
 }
 g.buyout={shark:{},next:99,last:-6,lock:false,result:null}
 rival(g)
 note(g,'opening')
 return g
}

function collect(g){
 const m=g.ipo
 while(m.coin<deposits.length&&m.d>=deposits[m.coin].d){
  const p=deposits[m.coin++]
  if(abs(m.lane-p.lane)>p.radius)continue
  m.stock|=1<<p.i;m.stamps++
  g.score+=1000000;g.fuel=min(100,g.fuel+31)
  m.earned=g.time
  note(g,'equity',{index:p.i,count:m.stamps,worldX:p.x})
 }
}

function depart(g){
 const a=g.lead,m=g.ipo
 m.stage='pier'
 m.launch=g.time
 m.trail=[...g.line].reverse().map(v=>({d:v.s,x:v.x,s:v.s,y:v.y,yaw:v.yaw,pitch:v.pitch,lean:v.lean}))
 m.trail.push({d:a.s,x:a.x,s:a.s,y:a.y,yaw:a.yaw,pitch:a.pitch,lean:a.lean})
 const from={lead:{...a,vs:a.v,vy:0},tick:g.tick}
 express(g,[],from)
 g.swing=g.windup=g.slam=0;g.pivot=null
 note(g,'pier')
}
function launch(g,input){
 const a=g.lead,m=g.ipo
 sail(g,input)
 m.d=a.s;m.water=g.bay.deploy
 m.lane=a.x
 if(!g.bay.launch){
  m.stage='water';m.splash=g.time;m.lane=m.lateral=0
  g.fuel=100;g.boost=0;g.steer=0;g.boosting=false
  a.vx=0
  const w=line(BLUE+28)
  g.bay.whale={x:w.x,s:w.s,dir:w.dir,side:sin(w.dir),ahead:cos(w.dir),u:0,start:g.tick,won:false}
  g.bay.nextBreach=Infinity
 }
}
function stampWake(g){
 const b=g.bay,m=g.ipo,a=g.lead
 b.dir=b.view=-a.yaw;b.turn=g.steer;b.deploy=m.water
 if(g.tick%5===0)b.wake[(g.tick/5-1)%41]={x:a.x,s:a.s,t:g.time,c:cos(b.dir),q:sin(b.dir),force:clamp(a.v/24)}
 // The whale holds a world position. It is up to the driver to reach
 // that point while the animal is clearing the bow.
 if(b.whale){
  const b4=b.funded
  underwriter(g)
  if(!b4&&b.funded){
   m.blue=true;g.fuel=100;g.score+=3000000
   Object.assign(g.events.at(-1),{seconds:3,value:3000000})
  }
 }
}
function roll(g,input,edge){
 const m=g.ipo
 if(m.roll!=null&&g.time-m.roll.start>=1.55)m.roll=null
 if(edge&&!m.roll&&m.wing>.91&&m.d<STRIKE-72){
  const dir=input.steer<-.12?-1:1
  m.roll={start:g.time,dir}
  m.rolls++;g.score+=150000;g.fuel=min(100,g.fuel+14)
  note(g,'barrel',{count:m.rolls})
 }
}
export function corkscrew(g,i=0){
 const r=g.ipo.roll
 if(!r)return 0
 const f=(g.time-r.start-(i===0?0:Math.ceil(i*.5)*.11))/1.08
 return f<=0||f>=1?0:r.dir*2*PI*ease(f)
}
function chase(g,input){
 const a=g.lead,m=g.ipo
 const air=ramp(m.d,LIFT-9,LIFT+30)
 const edge=input.brake&&!g.braking
 g.steer=approach(g.steer,input.steer,12.5)
 g.braking=!!input.brake
 g.boosting=!!input.boost&&g.fuel>(g.boosting?0:4)&&(!g.braking||air>.62)
 g.boost=approach(g.boost,+g.boosting,11)
 const carve=input.brake&&air<.62
 g.drift=approach(g.drift,+carve,9)
 g.fuel=clamp(g.fuel+(g.boosting?-13.7:carve?21:4.7)*dt,0,100)
 roll(g,input,edge)
 const speed=mix(carve?21:28,35,air)+g.boost*(12+6*air)
 a.v=approach(a.v,speed,2.1)
 m.lateral=approach(m.lateral,g.steer*(17+air*4+8*g.drift),6.74)
 m.lane+=m.lateral*dt
 const margin=mix(13.45,17.7,air)
 if(abs(m.lane)>margin){
  const sign=Math.sign(m.lane)
  m.lane=margin*sign;m.lateral=-sign*3.71
  if(g.time-g.lastWall>.7){
   g.lastWall=g.time;a.hit=.6;a.v*=.83;note(g,'wall')
  }
 }
 m.d+=a.v*dt
 m.turn=approach(m.turn,clamp(bearing(m.d,8)*a.v,-1,1),6.5)
 if(m.d>=UNDER-54&&!m.bridge){m.bridge=true;note(g,'bridge')}
 if(m.d>=ABOVE-107&&!m.aim){m.aim=true;note(g,'finale')}
 if(m.d>=LIFT&&m.stage==='water'){
  m.stage='air';m.lift=g.time
  note(g,'soar')
 }
 m.wing=ramp(m.d,LIFT-9,LIFT+26)
 m.water=1-ramp(m.d,LIFT+2,LIFT+32)
 if(m.wing)g.flight={stage:'bell',wing:m.wing,bank:m.turn*.64+g.steer*.57}
 const {x,s,dir}=line(m.d,m.lane)
 const h=height(m.d)
 const wave=sin(g.time*3.2+s*.197)*.078+sin(g.time*2.7+x*.33)*.043
 const y=SEA+h+wave*m.water+.14*sin(g.time*3.87)*(1-m.water)
 a.vx=(x-a.x)/dt;a.vs=(s-a.s)/dt;a.vy=(y-a.y)/dt
 a.x=x;a.s=s;a.y=y
 a.yaw=follow(a.yaw,-dir-atan2(m.lateral,a.v)*.7,12)
 a.pitch=approach(a.pitch,Math.atan2(a.vy,a.v)*.78+.07,9)
 a.hit=max(0,a.hit-2*dt)
 a.lean=approach(a.lean,mix(.32,.43,air)*g.steer+m.turn*mix(.17,.61,air),7)
 a.jump=!!m.lift
 a.air=m.lift?g.time-m.lift:0
 if(m.d<UNDER-10)stampWake(g)
}
function convoy(g){
 const m=g.ipo,a=g.lead,t=m.trail
 if(m.d-t.at(-1).d>.159){
  t.push({d:m.d,x:a.x,s:a.s,y:a.y,yaw:a.yaw,pitch:a.pitch,lean:a.lean})
  while(t.length>2&&t[1].d<m.d-19)t.shift()
 }
 const spread=ramp(m.d,LIFT+3,LIFT+66)
 const near=a.yaw*-1
 for(const [j,o] of g.line.entries()){
  const row=1+Math.floor(j/2)
  const wing=spread*(j===4?0:((j%2)?1:-1)*row*4.29)
  const d=m.d-mix((j+1)*2.46,4.36*row,spread)
  let i=t.length-1
  while(i>1&&t[i-1].d>d)i--
  const l=t[i-1],r=t[i],f=clamp((d-l.d)/(r.d-l.d))
  const span=k=>mix(l[k],r[k],f)
  const yaw=l.yaw+angle(r.yaw-l.yaw)*f
  const s=span('s')-sin(near)*wing
  const x=span('x')+cos(near)*wing
  const y=span('y')+.048*sin(g.time*3.62+j*.919)*m.water+spread*(.19*sin(g.time*3.62+j*.919)-row*.54)
  o.vy=(y-o.y)/dt;o.vx=(x-o.x)/dt;o.vs=(s-o.s)/dt
  o.x=x;o.y=y;o.s=s;o.v=a.v;o.yaw=yaw
  o.pitch=span('pitch');o.lean=span('lean');o.hit=max(0,o.hit-dt*3)
  o.air=a.air;o.jump=a.jump
 }
}

function settle(g,outcome){
 const m=g.ipo
 m.stage='finish';m.at=g.time;m.result=outcome
 if(outcome==='public'){
  g.score+=5000000+(m.perfect?2500000:0)+Math.ceil((closingTime(m)-g.time)*100)*1000
 }
 note(g,'close',{verdict:outcome})
}
function cross(g){
 const a=g.lead,m=g.ipo
 m.off=hypot(a.x-bellX(g.time),a.y-bellY(g.time))
 m.perfect=m.off<=2.56
 m.yaw=a.yaw;m.x=a.x;m.y=a.y;m.s=a.s;m.lean=a.lean;m.pitch=a.pitch
 settle(g,g.time>=closingTime(m)?'private':m.off<=BELL_RADIUS?'public':'missed')
}
function salute(g){
 const a=g.lead,m=g.ipo,t=g.time-m.at
 const u=clamp(t/2.92)
 if(m.result==='private'){
  g.boosting=false;g.boost=approach(g.boost,0,3)
  if(t>=2.92){g.phase='end';g.outcome='private'}
  return
 }
 const speed=34*(1-u)**2
 m.d+=speed*dt
 const focus=ease(u)
 a.x=m.x+sin(t*.72)*5.5*focus
 a.s=m.s-(m.d-STRIKE)
 a.v=speed;a.vs=-speed
 a.y=m.y+focus*9+1.6*sin(3*u)
 a.pitch=mix(m.pitch,.13,focus)
 a.lean=mix(m.lean,0,focus)
 a.yaw=m.yaw+angle(-PI-m.yaw)*focus
 g.boost=approach(g.boost,0,3);g.braking=g.boosting=false
 g.steer=approach(g.steer,0,5)
 if(t>=2.92){g.phase='end';g.outcome=m.result}
}
export function bellStep(g,command=idle){
 if(g.phase!=='run')return
 const m=g.ipo,a=g.lead
 if(m.stage==='street'){
  step(g,command)
  m.d=a.s;m.lane=a.x
  collect(g)
  if(g.phase==='end'){
   settle(g,'private');g.outcome='private';return
  }
  if(a.s>=PIER)depart(g)
 }else{
  const c=encode(command)
  g.record.push(c)
  // The pier uses sail(), which advances its own 120 Hz clock.
  if(m.stage==='pier')launch(g,decode(c))
  else{
   g.time=++g.tick*dt
   if(m.stage==='finish')salute(g)
   else{
    chase(g,decode(c))
    collect(g)
    if(m.d>=STRIKE)cross(g)
   }
  }
  if(m.trail.length&&m.result!=='private')convoy(g)
  if(m.d>=SPLASH&&g.tick%3===0){
   const frames=m.plumes??=[]
   frames.push([a,...g.line].map(p=>[
    p.x,p.y,-p.s,p.yaw,p.pitch,p.lean,corkscrew(g,p.index),
    m.wing,g.flight?.bank??0,m.water,p.index]))
   if(frames.length>25)frames.shift()
  }
 }
 if(!m.result&&g.time>=closingTime(m))settle(g,'private')
 if(!m.struck&&(g.time>=closingTime(m)||m.result==='public')){
  m.struck=g.time
  note(g,'strike',{winner:m.result==='public'})
 }
 rival(g)
}
export function openingReplay(tape,seed){
 const g=openingRun(seed)
 for(const n of tape)bellStep(g,decode(n))
 return g
}
