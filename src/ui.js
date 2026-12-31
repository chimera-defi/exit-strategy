import {END,DECK,SPILLS,PEOPLE,ROLES,CREW,SHIFT,RAMP,clamp} from './course.js'
import {NEED} from './sim.js'
import {QUOTA,CUE_LEAD} from './demoday.js'
import {TICKER} from './airmail.js'
import {challenge} from './reel.js'
import {thirdHireMoment,earnedMission} from './ferryMoment.js'
import {ferryAim} from './ferryAim.js'

export const $=id=>document.getElementById(id)
export function state(tag){document.body.dataset.state=tag}
const cash=v=>'$'+v.toLocaleString('en-US')
export function show(el,text){if(el.textContent!==text)el.textContent=text}
// The HUD already labels the counter “Gongs”. Once over quota, show the total.
export function demoCounter(gongs,required){return gongs>required?String(gongs):gongs+' / '+required}
export function demoGongResult(count,required){return count<required?count+' of '+required+' gongs':'Gongs cleared · Go for gold'}
export const PICKUP_BAND=2
export function ferryPickupCue(target,lead,s,{crew=CREW,people=PEOPLE}={}){
 if(target<0||!crew[target]||!lead)return null
 const [tx,ts]=crew[target],meters=ts-s
 if(!(meters>0&&meters<=106))return null
 const aim=tx-lead.x-(lead.vx||0)*CUE_LEAD
 const name=people[target+1],m=Math.round(meters)
 if(Math.abs(aim)<=PICKUP_BAND)return {line:'Pick up '+name+'  ·  '+m+' m  ·  Lined up',hot:false}
 return {line:(aim<0?'←  ':'')+'Pick up '+name+'  ·  '+m+' m'+(aim>0?'  →':''),hot:false}
}
export function ferryCue(g,target){
 const {s,v}=g.lead,n=g.line.length
 if(g.free||g.track)return null
 const timed=!g.duel&&!g.ipo&&!g.bay&&!g.flight&&!g.buyout
 if(timed&&g.phase==='end')return null
 const pickup=ferryPickupCue(target,g.lead,s)
 if(pickup)return pickup
 if(timed){
  const aim=ferryAim(g)
  if(aim)return aim
  if(s>902)return {line:'Save boost for the pier',hot:false}
 }else{
  if(s>END)return {line:'Aim for the deck',hot:false}
  const danger=s>1000&&s<END
  if(danger)return {line:v<23?'Boost now  ·  52 mph':'Line up the ferry',hot:v<24}
  if(s>902)return {line:'Save boost for the pier',hot:false}
 }
 const imminent=target>=0&&CREW[target][1]-s<51
 const lip=RAMP.find(r=>!r.final&&r.s>s&&r.s-s<41&&Math.abs(g.lead.x-r.x)<5.76)
 const trick=g.pivot||imminent?'':g.lead.jump&&g.lead.air<.37?'Tap drift to pivot':
  lip&&!g.pivots?'Ramp  ·  Drift in air to pivot':''
 if(trick)return {line:trick,hot:false}
 if(g.swing>0&&!imminent)return {line:'Slingshot!',hot:false}
 if(g.windup>=.23&&n)return {line:'Release drift  ·  Slingshot',hot:false}
 if(g.fuel<24)return {line:'Smash to refuel',hot:false}
 if(n&&g.braking&&!g.swing)return {line:'Hold drift + turn',hot:false}
 if(g.drift>.32)return {line:'Drift refills boost',hot:false}
 if(n&&s<126)return {line:'Drift + turn, then release',hot:false}
 if(s<170)return {line:'Boost to flip cars',hot:false}
 if(s<326)return {line:'Smash to refuel',hot:false}
 if(s<414&&n)return {line:'Drift + turn, then release',hot:false}
 return null
}
export function demoCue(cue,{g,nextGong,dgap,v,end,want=0,meters=999,dx=0,n=0,miss='',rung='',coach=false}){
 const dv=Math.max(8,v),arrow=nextGong&&nextGong.x>g.track.x0?'→':'←'
 const sideWord=arrow==='→'?'right':'left'
 if(end)return {line:end[0],hot:!!end[1]}
 const due=want>=0&&meters>0&&(!nextGong||meters<dgap)
 if(due&&meters<106){
  const aim=dx-g.lead.vx*CUE_LEAD
  return {line:(aim<-2.5?'←  ':'')+'Pick up '+PEOPLE[want+1]+'  ·  '+Math.round(meters)+' m'+(aim>2.5?'  →':''),hot:false}
 }
 if(coach&&nextGong&&n===0&&dgap>0&&dgap<=1.05*dv)return {line:'Grab a cofounder first',hot:false}
 if(n>0&&nextGong&&dgap>0){
  if(cue.id!==nextGong.id){cue.id=nextGong.id;cue.stage=0}
  const rules=g.demoRules||{}
  const release=Math.min(rules.releaseMax??28,Math.max((rules.releaseMin??8)+.35*dv,.75*dv))
  const hold=Math.max(release+4,1.15*dv),turn=Math.max(hold+4,1.45*dv)
  if(dgap<=turn&&cue.stage<1)cue.stage=1
  if(dgap<=hold&&cue.stage<2)cue.stage=2
  if(dgap<=release&&cue.stage<3)cue.stage=3
  if(g.swing>0&&dgap<=hold)return {line:'Swing!',hot:false}
  if(cue.stage===3){
   const held=g.windup>=(rules.minWindup??.23)
   return held?{line:'Release Drift · Keep '+sideWord+' '+arrow,hot:true}:{line:'Hold Drift · Steer '+sideWord+' '+arrow,hot:true}
  }
  if(cue.stage===2)return {line:'Hold Drift · Steer '+sideWord+' '+arrow,hot:false}
  if(cue.stage===1)return {line:sideWord==='right'?'Gong on the right →':'← Gong on the left',hot:false}
 }
 if(miss)return {line:miss,hot:true}
 if(rung)return {line:rung,hot:false}
 return {line:null,hot:false}
}
const message={
 landed:['Acquired!', 'A successful exit. Everyone keeps their chair.'],
 solo:['Deal off.', 'The ferry made it. Your team didn’t. Pick up three cofounders next time.'],
 missed:['Missed the last car.','Boost off the big ramp and steer for the moving roof. You can steer in midair.'],
 late:['Out of runway.', 'The last ferry left without you. Boost through cars and refill by breaking things.'],
 swim:['Liquidated.', 'Your startup is now a submersible. Save a burst for the last ramp.']
}
const stuff={glass:'Glass ceiling',mail:'Inbox zero',hydrant:'Cash flow',boxes:'Unboxed',cone:'Roadmap'}
function stunt(e){
 switch(e.kind){
  case 'equity':return '+$1M'
  case 'barrel':return 'Barrel roll!'
  case 'hire':return PEOPLE[e.index]+' joined!'
  case 'round':return e.count===9?'Paper unicorn!':'Funded!'
  case 'touchdown':return 'Wheels down!'
  case 'crunch':return e.part==='cart'?SPILLS[e.style]:e.whip?'Chain bonus!':stuff[e.part]
  case 'smash':return e.part==='gong'?'Gong!':e.whip?'Hostile takeover!':'Car flip!'
  case 'pivot':return '360° pivot!'
  case 'whale':return e.seconds?'Blue +3 seconds!':'Deep pockets!'
  case 'swing':return 'Slingshot!'
  case 'near':return 'Close call'
  case 'cash':return 'Cash grab'
  case 'miss':return PEOPLE[e.index]+' quit!'
  case 'glass':return e.s<10?'':'Glass ceiling'
  case 'wall':return 'Wrong turn!'
  case 'hit':return e.part==='tram'?'Ding ding!':'Fender bender!'
  case 'launch':return e.final?'Ship it!':'Up round!'
  case 'land':return e.value?'Stuck it!':''
 }
}
export function display(){
 const mark=$('run')
 for(const [,s] of CREW){
  const i=document.createElement('i')
  i.style.left=s/END*100+'%'
  mark.append(i)
 }
 const title=document.createElement('span'),award=document.createElement('small')
 const pop=$('popup')
 const head=$('headcount')
 pop.append(title,award)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 const scoreEl=$('score'),wheels=[],groups=[],commas=[]
 scoreEl.textContent=''
 const sign=document.createElement('span')
 sign.className='od-dollar';sign.textContent='$';scoreEl.append(sign)
 for(let g=0;g<3;g++){
  if(g>0){
   const comma=document.createElement('i')
   comma.className='od-comma';comma.textContent=',';scoreEl.append(comma);commas.push(comma)
  }
  const group=document.createElement('span');group.className='od-group'
  for(let k=0;k<3;k++){
   const wheel=document.createElement('span'),reel=document.createElement('span')
   wheel.className='od-wheel';reel.className='od-reel'
   for(let d=0;d<10;d++){
    const digit=document.createElement('span');digit.textContent=d;reel.append(digit)
   }
   wheel.append(reel);group.append(wheel);wheels.push({wheel,reel,d:-1})
  }
  scoreEl.append(group);groups.push(group)
 }
 let lastScore='',lastValue=-1
 function money(value){
  const rounded=Math.max(0,Math.round(value))
  if(rounded===lastValue)return
  lastValue=rounded
  const digits=String(rounded)
  const grouped=digits.replace(/\B(?=(\d{3})+(?!\d))/g,',')
  if(grouped===lastScore)return
  lastScore=grouped
  scoreEl.setAttribute('aria-label','$'+grouped)
  const pad=digits.padStart(9,'0')
  const first=wheels[0].d<0
  wheels.forEach((w,i)=>{
   const d=+pad[i]
   w.wheel.hidden=i<9-digits.length
   if(w.d===d)return
   if(first)w.reel.style.transition='none'
   w.reel.style.transform='translateY(-'+d+'em)'
   w.d=d
  })
  if(first){void scoreEl.offsetWidth;for(const w of wheels)w.reel.style.transition=''}
  const shown=Math.ceil(digits.length/3)
  groups.forEach((group,i)=>{group.hidden=i<3-shown})
  commas.forEach((comma,i)=>{comma.hidden=!(digits.length>(i===0?6:3))})
 }
 let toast=null
 const queue=[]
 function duration(e){
  if(e.kind==='round'&&e.count===9)return 2.1
  if(e.kind==='hire'||e.kind==='steal')return 1.08
  if(e.kind==='near')return .58
  if(e.kind==='pivot'||e.kind==='swing')return .68
  return .78
 }
 function begin(item,at){
  toast={...item,at}
  pop.dataset.kind=item.kind
  pop.style.setProperty('--life',item.dur+'s')
  show(title,item.words.toUpperCase())
  show(award,item.award)
  pop.classList.remove('show')
  void pop.offsetWidth
  pop.classList.add('show')
 }
 function flash(e){
  const words=stunt(e)
  if(!words)return
  if(toast&&e.t<toast.t+.82&&toast.kind==='hire'&&e.kind!=='hire')return
  if(e.value){
   const moneyEl=document.querySelector('.money')
   moneyEl.classList.remove('surge','jackpot')
   void moneyEl.offsetWidth
   moneyEl.classList.add('surge')
   if(e.value>=1500)moneyEl.classList.add('jackpot')
  }
  const item={kind:e.kind,t:e.t,words,award:e.kind==='round'?TICKER[e.count]+' valuation':e.value?'+'+cash(e.value):'',dur:duration(e)}
  if(toast&&!reduce)queue.push(item)
  else begin(item,e.t)
 }
 let lastDelta=0,passed=-1,lastCombo=0,comboText=''
 let celebrating=false,celebrated=null
 const demoState={id:null,stage:0}
 function reset(){
  lastDelta=0;passed=-1;lastCombo=0
  demoState.id=null;demoState.stage=0
  delete $('gap').dataset.split
  toast=null;queue.length=0
  pop.classList.remove('show')
  celebrating=false;celebrated=null
  head.classList.remove('celebrate')
  const mission=$('mission')
  if(mission.classList.contains('earned'))show(mission,'')
  mission.classList.remove('earned','hot')
  document.querySelector('.money').classList.remove('surge','jackpot')
  show($('notice'),'')
  show($('brake'),'Drift')
  $('gongCount').hidden=true
  document.body.classList.remove('sideStreet','ferryRun')
  $('replayMark').classList.remove('behind')
 }
 let street=null
 function hud(g,rival,replay){
  if(street!==g.track){
   street=g.track
   mark.querySelectorAll('i').forEach((dot,i)=>{
    const t=g.track
    dot.style.left=(t?(t.crew[i][1]-t.from)/(t.end-t.from):CREW[i][1]/END)*100+'%'
   })
  }
  const {s,v}=g.lead,n=g.line.length
  document.body.classList.toggle('sideStreet',!!g.track)
  document.body.classList.toggle('ferryRun',!g.track&&!g.free&&!g.ipo&&!g.bay&&!g.flight&&!g.buyout&&!g.duel)
  const district=g.track?.key||''
  if(document.body.dataset.district!==district)document.body.dataset.district=district
  const remain=Math.max(0,SHIFT-g.time)
  money(g.score)
  const combo=$('combo'),comboOn=g.combo>=2&&(!g.ipo||g.ipo.stage==='street')
  const comboNow=comboOn?'×'+g.combo+' COMBO':''
  if(comboNow!==comboText){comboText=comboNow;show(combo,comboNow)}
  if(g.combo!==lastCombo){
   if(comboOn){
    combo.style.setProperty('--heat',clamp((g.combo-2)/6).toFixed(3))
    combo.classList.remove('pulse')
    void combo.offsetWidth
    combo.classList.add('pulse')
   }
   lastCombo=g.combo
  }
  show($('timer'),g.free?'FREE':remain.toFixed(1))
  show($('watch').firstElementChild,g.free?'Ride':district==='seriesB'?'Last car':district==='demoDay'?'Demo Day':'Runway')
  $('watch').classList.toggle('danger',!g.free&&remain<10)
  head.classList.toggle('got',n>=NEED)
  show($('count'),n+' / '+(g.free||n>NEED?5:NEED))
  const moment=thirdHireMoment(g)
  if(moment&&!reduce){
   if(!celebrating||celebrated!==moment.id){
    celebrating=true;celebrated=moment.id
    head.classList.remove('celebrate')
    void head.offsetWidth
    head.classList.add('celebrate')
   }
  }else if(celebrating||celebrated!=null){
   celebrating=false;celebrated=null
   head.classList.remove('celebrate')
  }
  show($('speed'),g.tick||g.ipo||g.free?(v<0?'R ':'')+Math.round(Math.abs(v)*2.23694).toString():'0')
  show($('pressure'),Math.round(g.fuel)+'%')
  const fuel=$('tank').firstElementChild
  fuel.style.transform='scaleX('+g.fuel*.01+')'
  fuel.style.background=g.fuel>21?'var(--mint)':'var(--hot)'
  $('progress').style.transform='scaleX('+clamp(s/END)+')'
  let target=CREW.findIndex(([,d],i)=>d>s&&!g.line.some(a=>a.index===i+1))
  const mission=$('mission')
  if(g.track){
   const to=g.track.end-s,want=g.track.crew.findIndex(([,d],i)=>d>s-1&&!g.line.some(a=>a.index===i+1))
   const dx=want>=0?g.track.crew[want][0]-g.lead.x:0,meters=want>=0?g.track.crew[want][1]-s:999
   $('progress').style.transform='scaleX('+clamp((s-g.track.from)/(g.track.end-g.track.from))+')'
   const end=g.track.finale(g,to),quota=g.gongs!=null
   const required=g.demoRules?.quota??QUOTA
   const gong=quota&&n>0&&g.objects.find(o=>o.kind==='gong'&&!g.taken.has(o.id)&&o.s>s-3&&o.s-s<56&&o.s<s+meters)
   $('gongCount').hidden=!quota
   if(quota){
    show($('gongValue'),demoCounter(g.gongs,required))
    $('gongCount').classList.toggle('paid',g.gongs>=required)
   }
   const ready=g.windup>=.23&&n>0
   const gap=gong?gong.s-s:Infinity
   const eta=gap/Math.max(8,v)
   const demo=g.track.key==='demoDay'&&g.course==='demo'
   const nextGong=demo?g.objects.find(o=>o.kind==='gong'&&!g.taken.has(o.id)&&o.s>s-3):null
   const dgap=nextGong?nextGong.s-s:Infinity
   if(demo){
    const miss=g.gongMiss&&g.time-g.gongMiss.t<1.35?g.gongMiss.reason:''
    const lastSmash=g.events.findLast(e=>e.kind==='smash'&&e.part==='gong')
    const rung=lastSmash&&g.time-lastSmash.t<1.45?demoGongResult(lastSmash.count,required):''
    const cue=demoCue(demoState,{g,nextGong,dgap,v,end,want,meters,dx,n,miss,rung,coach:g.gongs<2})
    mission.classList.toggle('hot',cue.hot)
    mission.classList.toggle('earned',false)
    show(mission,cue.line??(ready?'Release Drift  ·  Slingshot':g.fuel<24?'Smash to refuel':s<230?g.track.banner:quota&&g.gongs>=required?'Gongs cleared  ·  Go for gold':''))
   }else{
    const ring=gap<=Math.min(23,Math.max(13,v*.66))&&gap>0
    const urged=!!gong&&!g.swing&&ready&&ring
    mission.classList.toggle('hot',!!end?.[1]||urged)
    mission.classList.toggle('earned',false)
    const side=gong&&gong.x>g.track.x0?'Right →':'← Left'
    const guide=urged?'Release Drift!':g.swing>0?'Swing!':eta>1.05?side+'  ·  Gong ahead':eta>.8?side+'  ·  Turn now':ready?'Hold Drift…':side+'  ·  Hold Drift'
    show(mission,end?end[0]:gong?guide:meters<106?(dx<-2.5?'←  ':'')+'Pick up '+PEOPLE[want+1]+'  ·  '+Math.max(0,Math.round(meters))+' m'+(dx>2.5?'  →':''):
     ready?'Release Drift  ·  Slingshot':g.fuel<24?'Smash to refuel':s<230?g.track.banner:quota&&g.gongs>=required?'Gongs cleared  ·  Go for gold':'')
   }
  }
  if(!g.track){
   const cue=ferryCue(g,target)
   const base=cue?.line??''
   const line=earnedMission(g,moment,base)
   mission.classList.toggle('earned',line!==base)
   mission.classList.toggle('hot',line===base&&!!cue?.hot)
   show(mission,line)
  }
  if(toast&&g.time>=toast.at+toast.dur){
   toast=null
   pop.classList.remove('show')
   while(queue.length){
    const next=queue.shift()
    if(g.time-next.t>1.4)continue
    begin(next,g.time)
    break
   }
  }
  show($('replayMark'),replay?'▶  Replay':'')
  $('touch').hidden=!!replay
  const r=rival?.frames[g.tick]
  if(rival?.name&&!replay){
   // Compare on the same simulation tick, including the rival's finish bonus.
   const delta=g.score-(r?.score??rival.score)
   if(delta>0&&lastDelta<0)passed=g.time
   if(delta)lastDelta=delta
   const flip=delta>0&&g.time-passed<.87
   const suffix=delta===0?'level':(delta>0?'+':'−')+cash(Math.abs(delta))
   const gap=$('gap'),state=flip?'flip':delta<0?'behind':'ahead'
   if(gap.dataset.split!==state)gap.dataset.split=state
   show(gap,(flip?'Passed ':'')+rival.name+'  ·  '+suffix)
   return
  }
  const delta=r?Math.round(s-r.s):null
  const gap=$('gap'),text=rival&&!replay?(r?'Ghost  '+(delta>=0?'+':'')+delta+' m':'Ghost finished'):''
  if(text&&document.body.classList.contains('ferryRun')){
   if(gap.dataset.split!=='ghost')gap.dataset.split='ghost'
  }else if(!text||gap.dataset.split==='ghost')delete gap.dataset.split
  show(gap,text)
 }
 function outcome(g,rival,best,branch,improved){
  $('photo').hidden=!!g.track
  const [head,line]=g.track?.heads[g.outcome]||message[g.outcome]
  const n=g.line.length
  const deck=g.outcome==='swim'&&g.crossing?.s>=DECK.front
  const saved=branch?.guest&&g.outcome==='landed'&&branch.guest.outcome!=='landed'
  const kicker=branch?'Alternate ending':g.free?'Free ride':g.outcome==='landed'?'The Bay Business Journal':g.outcome==='solo'?'Merger called off':'The Bay Business Journal'
  show($('eyebrow').lastElementChild,kicker)
  show($('headline'),saved?'Saved!':g.free&&g.outcome==='landed'?'All aboard!':head)
  show($('punchline'),saved?'You took the chair at '+branch.from.time.toFixed(2)+'s and saved the company.':g.free&&g.outcome==='landed'?'You caught the ferry. Try it on the clock.':deck?'So close. Steer toward the moving deck, even in midair.':line)
  show($('invoice'),cash(g.score)+'  ·  '+n+' hires  ·  '+(g.gongs!=null?g.gongs+' gongs  ·  ':'')+g.time.toFixed(2)+'s')
  $('rideBlue').hidden=g.outcome!=='landed'||!!g.track
  $('cut').hidden=g.free||!!g.track
  $('replay').hidden=$('playFrame').hidden=g.free
  show($('playFrame'),g.outcome==='landed'?'Playable JPG':'Send this disaster')
  if(rival&&!g.free)show($('notice'),'Ghost  '+cash(rival.score)+'  ·  '+rival.time.toFixed(2)+'s')
  else if(best>0&&!g.free)show($('notice'),improved?'Best exit yet!':'Best exit  '+cash(best))
  else show($('notice'),'')
 }
 return {flash,hud,reset,outcome,reduce}
}
export function codeDialog(setRival){
 const dialog=$('raceDialog'),field=$('code')
 let sharing=false
 $('paste').onclick=()=>{
  if($('rival').textContent){setRival(null);return}
  openReader()
 }
 function openReader(){
  sharing=false
  show($('dialogText'),'Paste a race code or link, or load an original playable JPG to take the controls.')
  show($('feedback'),'')
  field.value='';field.readOnly=false
  $('choosePrint').hidden=$('race').hidden=false
  dialog.showModal();field.focus()
 }
 dialog.querySelector('form').onsubmit=e=>{
  if(e.submitter?.value!=='go'||sharing)return
  const r=challenge(field.value.trim().split('#').at(-1))
  if(r)setRival(r,true)
  else{
   e.preventDefault()
   show($('feedback'),'Couldn’t open that run. Copy the whole race code, including its prefix.')
  }
 }
 async function share(code,message=$('notice')){
  const online=/^https?:$/.test(location.protocol)
  const link=online?location.origin+location.pathname+'#'+code:code
  try{
   await navigator.clipboard.writeText(link)
   show(message,online?'Race link copied.':'Code copied. Paste it in Race a ghost.')
  }catch{
   sharing=true
   show($('dialogText'),online?'Copy this link and send it to a friend.':'Copy the code. Your friend can enter it under Race a ghost.')
   show($('feedback'),'')
   field.value=link;field.readOnly=true
   $('choosePrint').hidden=$('race').hidden=true
   dialog.showModal();field.focus();field.select()
  }
 }
 return {share,openReader}
}
