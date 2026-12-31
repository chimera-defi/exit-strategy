import {CREW,RAMP,END,ferryX} from './course.js'
import {fresh,step,replay} from './sim.js'
import {pack,challenge,invite} from './reel.js'

// Pip’s stunt double drives the same course using the same two buttons
// and analog stick as a player. The notes are where to aim and when to
// use the extinguishers. Everything in the resulting film is replayed.
const cars=[[-2.7,97],[5,175],[.3,217],[3.3,292],[-3,351],[2,465],[-2,553],[3.5,607],[1,720],[5,803],[-3,872]]
const burn=[[69,102],[155,212],[275,366],[434,603],[695,905]]
const brake=[[608,618],[727,737],[902,912]]
function direct(g){
 const {x,s,air}=g.lead
 const crew=CREW.find(([,d])=>d>s-.3)
 const lip=RAMP.find(r=>!r.final&&r.s>s-.057)
 const car=cars.find(([,d])=>s<d-(d===351||d===607?7:5))
 const tx=car&&car[1]<(crew?.[1]??Infinity)&&car[1]<(lip?.s??Infinity)?car[0]:
  lip&&(!crew||lip.s<crew[1])?lip.x:crew?.[0]??ferryX(g.time+Math.max(0,END+31-s)/26)
 return {
  steer:(tx-x)*.205,
  boost:s>1000||burn.some(([a,b])=>s>a&&s<b),
  brake:air>=.24&&air<.277||brake.some(([a,b])=>s>=a&&s<b)
 }
}
export function stuntRun(course='old'){
 const g=fresh(382,false,course)
 while(g.phase==='run')step(g,direct(g))
 return challenge(pack(g.record,g.course))
}

// A five-second playable trailer. The driver releases the jets at the last
// jump in town. Pass the chair to another player just as it leaves the lip.
export function lastRide(){
 const race=stuntRun()
 const tick=race.frames.findIndex(f=>f.s>=990)
 const off=replay(race.run.seed,race.record.slice(0,tick))
 while(off.phase==='run')step(off)
 return invite(off.record,tick)
}
