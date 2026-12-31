import {NEED} from './sim.js'

export const HIRE_MOMENT = 2.2
export const HIRE_LINE = '3 hired · Catch the ferry'
export const DOCK_WARNING_S = 1000

// The third hire in event order, regardless of which cofounder was skipped.
// Only the solo Ferry Run gets the moment, including its replays.
export function thirdHire(g){
 if(!g||g.phase!=='run'||g.track||g.free||g.duel||g.ipo||g.bay||g.flight||g.buyout)return null
 let count=0
 for(const e of g.events||[]){
  if(e.kind==='hire'&&++count===NEED)return e
 }
 return null
}

export function thirdHireMoment(g){
 const e=thirdHire(g)
 if(!e)return null
 return g.time>=e.t&&g.time<e.t+HIRE_MOMENT?e:null
}

export function thirdHireEvent(e,g){
 if(!e||e.kind!=='hire')return false
 const third=thirdHire(g)
 return !!third&&(third===e||third.id===e.id)
}

export function earnedMission(g,moment,base){
 if(!moment||g.lead?.s>DOCK_WARNING_S)return base
 return HIRE_LINE
}
