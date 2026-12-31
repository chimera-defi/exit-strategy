import {fresh,step,decode,encode,RECORD_COURSE} from '../src/sim.js'
import {runAgain} from '../src/takeTwo.js'
import {unpack,challenge} from '../src/reel.js'

export const EXIT_COURSES=Object.freeze(['F','D','B','P'])

function validControls(record){
 for(const code of record){
  if(!Number.isInteger(code)||code<0||code>510)return false
  if(encode(decode(code))!==code)return false
 }
 return true
}

export function judgeExit(course,replay){
 if(!EXIT_COURSES.includes(course))throw new Error('Unknown exit course')
 if(typeof replay!=='string')throw new Error('Replay must be a string')
 let record,g
 const invited=course==='F'?/^ES[26]-/.test(replay):course==='D'&&replay.startsWith('ES9-')
 if(invited){
  const guest=challenge(replay)
  if(!guest)throw new Error('Invalid replay')
  record=guest.record;g=guest.run
 }else{
  record=unpack(replay)
  if(!record)throw new Error('Invalid replay')
  if(course==='F'){
   g=fresh(382,false,record[RECORD_COURSE]||'old')
   for(const code of record){
    if(g.phase!=='run')throw new Error('Replay continues after the run ended')
    step(g,decode(code))
   }
  }else{
   g=runAgain(course,record)
  }
 }
 if(!validControls(record))throw new Error('Invalid controls in replay')
 if(g.phase!=='end')throw new Error('Replay is incomplete')
 if(g.record.length!==record.length)throw new Error('Replay contains extra controls')
 const won=course==='P'?g.outcome==='public':g.outcome==='landed'
 if(!won)throw new Error('Replay did not win the course')
 if(typeof g.score!=='number'||!Number.isFinite(g.score))throw new Error('Replay produced no score')
 return g.score
}

export default judgeExit
