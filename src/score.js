import {clamp} from './course.js'

const cues={glass:[0,1.18,.77],smash:[3,.94,.9],crunch:[3,.7,.53],hit:[3,.93,.87],wall:[3,.69,.49],
 hire:[8,.91,.7],slide:[8,.93,.91],steal:[8,.87,.82],lost:[3,.35,.55],swing:[5.05,.86,.54],fuel:[8.03,.42,.29],near:[8,.36,.25],swim:[9.94,1.12,.91],
 late:[13,1.39,.75],landed:[13,1.35,.8],solo:[13,1.17,.77],launch:[5.05,.48,.38],turn:[5.32,.61,.41],pivot:[8.02,.68,.57],
 cast:[5.05,.61,.41],backspin:[5.91,.73,.32],meeting:[8,.88,.86],reject:[9.99,.74,.72],hands:[13,1.39,.95],
 whale:[13,1.42,.82],splash:[9.94,1.06,.63],takeoff:[5.04,1.35,.86],round:[8.02,.92,.79],touchdown:[3,.24,.31],
 land:[3,.21,.23],boost:[5.06,2.24,.27]}
const offering={pier:[6.72,1.9,.87],soar:[6.92,1.51,.94],equity:[8.95,1,.46],strike:[0,6.53,1.27]}
const chase={deal:[12.29,1.36,1.02],lock:[7.95,1.51,.71],bite:[10.35,1.14,.91],
 evade:[12.31,.86,.54],escaped:[14.37,1.56,1.04],eaten:[11.03,.47,.59]}

function effect(e){
 const tag=e.kind==='finish'?e.reason:e.kind
 const cue=cues[tag]
 if(!cue)return
 const [offset,length,amp]=cue
 const rate=tag==='meeting'?.77+.125*e.count:tag==='landed'?1.09:tag==='solo'?.78:tag==='late'?.64:tag==='hire'?1.045+e.index*.074:
  tag==='round'?.89+.046*e.count:tag==='fuel'?1.64:tag==='glass'?.98:tag==='hit'?.83:1+Math.sin(e.id*.6)*.13
 return {offset,length,amp,rate}
}

// The microphone follows the lead chair, including when a trailing chair
// swats an object. Keep the same perspective in live play, a cut and its file.
export function cuePlan(e){
 const notes=[]
 const emit=(bank,offset,length,amp,rate=1,pan=0)=>notes.push({bank,offset,length,amp,rate,pan})
 if(e.part==='gong'){
  const pan=clamp((e.worldX-e.leadX)*.12,-.64,.64)||0
  emit('strike',0,1.7,.89,1.22,pan)
  emit('foley',8.02,.58,.47,1.31,pan)
  return notes
 }
 if(e.kind==='meeting')emit('shore',18.5,.682,.86,.81+.122*e.count)
 if(e.kind==='takeoff')emit('shore',13.5,4.706,.74,1.18)
 if(e.kind==='hands')emit('shore',19.5,6,.62)
 if(offering[e.kind]){
  const [offset,length,amp]=offering[e.kind]
  emit('strike',offset,length,amp,e.kind==='equity'?1.16+.024*e.count:1)
 }
 if(e.kind==='barrel')emit('foley',5.04,.89,.53,1.37)
 if(e.kind==='equity')emit('foley',8.01,.71,.74,.978+.048*e.count)
 if(chase[e.kind]){
  const [offset,length,amp]=chase[e.kind]
  emit('chase',offset,length,amp,e.kind==='bite'?.89+.10*e.hits:1)
 }else{
  const note=effect(e)
  if(note){
   const pan=clamp(((e.worldX??e.x)-(e.leadX??e.x))*.115,-.64,.64)||0
   emit('foley',note.offset,note.length,note.amp,note.rate,pan)
  }
 }
 return notes
}
