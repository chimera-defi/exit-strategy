import {clamp} from './course.js'

const empty={steer:0,gas:0,orbitX:0,orbitY:0,boost:false,brake:false}
const press=(pad,i)=>pad?.buttons?.[i]?.pressed||pad?.buttons?.[i]?.value>.54
const digital=(pad,a,b)=>+press(pad,a)- +press(pad,b)
function stick(v){
 const a=Math.abs(v||0)
 return a<=.15?0:Math.sign(v)*clamp((a-.15)/.85)
}
export function axes(pad){
 if(!pad||pad.connected===false)return empty
 const axis=i=>stick(pad.axes?.[i])
 return {
  steer:digital(pad,15,14)||axis(0),
  gas:digital(pad,12,13)||-axis(1)||0,
  orbitX:axis(2),orbitY:axis(3),
  boost:press(pad,0)||press(pad,7),
  brake:press(pad,1)||press(pad,6)
 }
}
function direction({steer,gas}){
 if(Math.max(Math.abs(steer),Math.abs(gas))<.55)return null
 if(Math.abs(steer)>Math.abs(gas))return steer<0?'Left':'Right'
 return gas>0?'Up':'Down'
}
const actions=['accept','back','camera','wing','chart','dock','brake','fire','port','pause']
const bumps={
 hire:[63,.1,.59],hit:[119,.61,.23],smash:[130,.81,.41],wall:[72,.32,.11],
 pivot:[81,.12,.43],steal:[122,.26,.78],whale:[180,.67,.67],bite:[187,.63,.24],
 launch:[69,.16,.29],land:[76,.46,.17],round:[73,.2,.39],finish:[203,.46,.61]
}
function buzz(pad,values){
 const motor=pad?.vibrationActuator
 if(!motor?.playEffect||!values)return
 const [duration,strongMagnitude,weakMagnitude]=values
 try{motor.playEffect('dual-rumble',{duration,strongMagnitude,weakMagnitude})?.catch(()=>{})}catch{}
}

// A browser may expose the first controller in slot three. Keep a seat
// for each player during a split-screen race even if one pad goes away.
export function gamepads(){
 let pair=[null,null],before=new Map()
 const pads=[empty,empty]
 function poll(list,locked,now){
  const found=Array.from(list??[]).filter(p=>p&&p.connected!==false)
  const byIndex=new Map(found.map(p=>[p.index,p]))
  pair=pair.map(p=>byIndex.get(p?.index)??null)
  if(!locked&&!pair[0]&&pair[1])pair.reverse()
  for(const p of found){
   if(pair.includes(p))continue
   const j=pair.indexOf(null)
   if(j===-1)break
   pair[j]=p
  }
  const next=new Map(),edges=[]
  for(const [seat,pad] of pair.entries()){
   const control=pads[seat]=axes(pad)
   if(!pad)continue
   const k=pad.index
   const was=before.get(k)
   const mask=actions.reduce((s,label,i)=>press(pad,i)?s|(1<<i):s,0)
   const changed=mask&~(was?.mask||0)
   const dir=direction(control)
   const move=dir&&(dir!==was?.dir||now>=was.again)
   const again=move?now+(dir===was?.dir?135:370):was?.again??0
   next.set(k,{mask,dir,again})
   if(changed){
    const button=actions.find((_,i)=>changed&(1<<i))
    edges.push({seat,button})
   }else if(move)edges.push({seat,button:dir})
  }
  before=next
  return {count:next.size,edges}
 }
 // Remember which physical button launched an invitation. Losing the
 // pad or letting go of that button ends its boost, even after a seat swap.
 function ignition(){
  for(const [index,{mask}] of before){
   const held=mask&((1<<9)|(1<<7)|1)
   if(held)return ()=>!!(before.get(index)?.mask&held)
  }
  return null
 }
 return {poll,pads,ignition,bump(kind,seat=0){buzz(pair[seat],bumps[kind])}}
}
