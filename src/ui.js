import {END,DECK,SPILLS,PEOPLE,ROLES,CREW,SHIFT,RAMP,clamp} from './course.js'
import {NEED} from './sim.js'
import {QUOTA} from './demoday.js'
import {TICKER} from './airmail.js'
import {challenge} from './reel.js'
import {decorateResult} from './podium.js'

export const $=id=>document.getElementById(id)
export function state(tag){document.body.dataset.state=tag}
const cash=v=>'$'+v.toLocaleString('en-US')
export function show(el,text){if(el.textContent!==text)el.textContent=text}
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
  wheels.forEach((w,i)=>{
   const d=+pad[i]
   w.wheel.hidden=i<9-digits.length
   if(w.d===d)return
   if(w.d<0){w.reel.style.transition='none';w.reel.style.transform='translateY(-'+d+'em)';void w.reel.offsetWidth;w.reel.style.transition=''}
   else{w.reel.style.transform='translateY(-'+d+'em)'}
   w.d=d
  })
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
 function reset(){
  lastDelta=0;passed=-1;lastCombo=0
  delete $('gap').dataset.split
  toast=null;queue.length=0
  pop.classList.remove('show')
  document.querySelector('.money').classList.remove('surge','jackpot')
  show($('notice'),'')
  show($('brake'),'Drift')
  $('gongCount').hidden=true
  document.body.classList.remove('sideStreet')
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
  show($('watch').firstElementChild,g.free?'Ride':'Runway')
  $('watch').classList.toggle('danger',!g.free&&remain<10)
  $('headcount').classList.toggle('got',n>=NEED)
  show($('count'),n+' / '+(g.free||n>NEED?5:NEED))
  show($('speed'),g.tick||g.ipo||g.free?(v<0?'R ':'')+Math.round(Math.abs(v)*2.23694).toString():'0')
  show($('pressure'),Math.round(g.fuel)+'%')
  const fuel=$('tank').firstElementChild
  fuel.style.transform='scaleX('+g.fuel*.01+')'
  fuel.style.background=g.fuel>21?'var(--mint)':'var(--hot)'
  $('progress').style.transform='scaleX('+clamp(s/END)+')'
  let target=CREW.findIndex(([,d],i)=>d>s-1&&!g.line.some(a=>a.index===i+1))
  const mission=$('mission')
  if(g.track){
   const to=g.track.end-s,want=g.track.crew.findIndex(([,d],i)=>d>s-1&&!g.line.some(a=>a.index===i+1))
   const dx=want>=0?g.track.crew[want][0]-g.lead.x:0,meters=want>=0?g.track.crew[want][1]-s:999
   $('progress').style.transform='scaleX('+clamp((s-g.track.from)/(g.track.end-g.track.from))+')'
   const end=g.track.finale(g,to),quota=g.gongs!=null
   const gong=quota&&n>0&&g.objects.find(o=>o.kind==='gong'&&!g.taken.has(o.id)&&o.s>s-3&&o.s-s<56&&o.s<s+meters)
   $('gongCount').hidden=!quota
   if(quota){
    show($('gongValue'),g.gongs+' / '+QUOTA)
    $('gongCount').classList.toggle('paid',g.gongs>=QUOTA)
   }
   const ready=g.windup>=.23&&n>0
   const gap=gong?gong.s-s:Infinity
   const eta=gap/Math.max(8,v)
   const ring=eta<=.4
   const urge=!!gong&&!g.swing&&ready&&ring
   mission.classList.toggle('hot',!!end?.[1]||urge)
   const side=gong&&gong.x>g.track.x0?'Right →':'← Left'
   const guide=urge?'Release Drift!':g.swing>0?'Swing!':eta>1.05?side+'  ·  Gong ahead':eta>.8?side+'  ·  Turn now':ready?'Hold Drift…':side+'  ·  Hold Drift'
   show(mission,end?end[0]:gong?guide:meters<106?(dx<-2.5?'←  ':'')+'Pick up '+PEOPLE[want+1]+'  ·  '+Math.max(0,Math.round(meters))+' m'+(dx>2.5?'  →':''):
    ready?'Release Drift  ·  Slingshot':g.fuel<24?'Smash to refuel':s<230?g.track.banner:quota&&g.gongs>=QUOTA?'Gongs cleared  ·  Go for gold':'')
  }
  const danger=!g.track&&s>1000&&s<END
  const lip=RAMP.find(r=>!r.final&&r.s>s&&r.s-s<41&&Math.abs(g.lead.x-r.x)<5.76)
  const imminent=target>=0&&CREW[target][1]-s<51
  const trick=g.pivot||imminent?'':g.lead.jump&&g.lead.air<.37?'Tap drift to pivot':
   lip&&!g.pivots?'Ramp  ·  Drift in air to pivot':''
  if(!g.track)mission.classList.toggle('hot',danger&&v<24)
  if(!g.track)show(mission,g.free?'':s>END?'Aim for the deck':danger?(v<23?'Boost now  ·  52 mph':'Line up the ferry'):
   trick?trick:s>902?'Save boost for the pier':g.swing>0&&!imminent?'Slingshot!':g.windup>=.23&&n?'Release drift  ·  Slingshot':target>=0&&CREW[target][1]-s<106?
    (CREW[target][0]<-1?'←  ':'')+'Pick up '+PEOPLE[target+1]+'  ·  '+Math.max(0,Math.round(CREW[target][1]-s))+' m'+(CREW[target][0]>1?'  →':''):
    g.fuel<24?'Smash to refuel':n&&g.braking&&!g.swing?'Hold drift + turn':g.drift>.32?'Drift refills boost':
    n&&s<126?'Drift + turn, then release':s<170?'Boost to flip cars':s<326?'Smash to refuel':s<414&&n?'Drift + turn, then release':'')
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
  show($('gap'),rival&&!replay?(r?'Ghost  '+(delta>=0?'+':'')+delta+' m':'Ghost finished'):'')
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
  $('seriesB').hidden=!(g.outcome==='landed'&&!g.track&&!g.free)
  $('demoDay').hidden=!(g.outcome==='landed'&&g.track?.key==='seriesB')
  $('share').hidden=$('cut').hidden=g.free||!!g.track
  $('replay').hidden=$('playFrame').hidden=g.free
  show($('playFrame'),g.outcome==='landed'?'Playable JPG':'Send this disaster')
  if(rival&&!g.free)show($('notice'),'Ghost  '+cash(rival.score)+'  ·  '+rival.time.toFixed(2)+'s')
  else if(best>0&&!g.free)show($('notice'),improved?'Best exit yet!':'Best exit  '+cash(best))
  else show($('notice'),'')
  decorateResult(g)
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
  if(r)setRival(r)
  else{
   e.preventDefault()
   show($('feedback'),'Couldn’t open that run. Copy the full code starting with ES1- or ES2-.')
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
