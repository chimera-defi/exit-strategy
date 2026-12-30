import {decode,step,NEED} from './sim.js'
import {freshAvenue} from './avenue.js'
import {freshDemo,GONGS,QUOTA} from './demoday.js'
import {openingReplay} from './bellRun.js'
import {pack,unpack} from './reel.js'

// Rebuild from controls. The level descriptor includes functions and cannot be
// structured-cloned. Playback and taking the wheel need independent objects.
export function runAgain(route,record){
 if(route==='P')return openingReplay(record)
 const g=route==='B'?freshAvenue():freshDemo()
 for(const n of record)step(g,decode(n))
 return g
}
export const routeOf=g=>g.ipo?'P':g.track?.key==='seriesB'?'B':'D'

// Go back far enough to change a bad outcome. A run short of gongs or
// colleagues has to branch before the last chance to get enough of them.
export function secondJump(g){
 const t=g.track
 let mark=Math.min(t.end-75,g.lead.s-96)
 if(g.line.length<NEED)mark=Math.min(mark,t.crew[t.crew.length-NEED][1]-80)
 if(g.gongs<QUOTA)mark=Math.min(mark,GONGS[GONGS.length-QUOTA][1]-78)
 const f=t.fresh()
 for(const n of g.record){
  if(f.lead.s>=mark||f.tick>=g.tick-1)break
  step(f,decode(n))
 }
 return f
}

// A paused photo ends at the click. A photo from the results has the
// original ending too. A recipient can choose Watch or Drive.
export function printTake(frame,whole){
 const tape=(whole??frame).record
 return 'ES4-'+routeOf(frame)+'-'+frame.tick.toString(36)+'-'+(tape.length?pack(tape,tape[Symbol.for('exit.course')]).slice(4):'')
}
export function readTake(code,lens){
 const p=/^ES4-([BDP])-([0-9a-z]{1,3})-([a-zA-Z0-9_-]*)$/.exec(code)
 if(!p)return null
 const [,route,join,data]=p,tick=parseInt(join,36)
 const tape=data?unpack('ES1-'+data):[]
 if(!tape||tick>tape.length||join!==tick.toString(36))return null
 const frame=runAgain(route,tape.slice(0,tick))
 if(frame.phase!=='run'||frame.ipo?.result||frame.tick!==tick)return null
 const whole=tick<tape.length?runAgain(route,tape):null
 if(whole&&(whole.phase!=='end'||whole.tick!==tape.length))return null
 return {frame,whole,lens}
}
