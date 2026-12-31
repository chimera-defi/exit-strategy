import {decode,step,NEED,RECORD_COURSE} from './sim.js'
import {freshAvenue} from './avenue.js'
import {DEMO_TRACK,GONGS,QUOTA} from './demoday.js'
import {openingReplay} from './bellRun.js'
import {pack,unpack} from './reel.js'

// Rebuild from controls. The level descriptor includes functions and cannot be
// structured-cloned. Playback and taking the wheel need independent objects.
export function runAgain(route,record,course=record?.[RECORD_COURSE]){
 if(route==='P')return openingReplay(record)
 const g=route==='B'?freshAvenue():DEMO_TRACK.fresh(course==='demo'?'demo':'old')
 for(const n of record)step(g,decode(n))
 return g
}
export const routeOf=g=>g.ipo?'P':g.track?.key==='seriesB'?'B':'D'

// A live start uses the track default. A sliced recording loses its
// version symbol, so Replay and the ranked ghost pass the revision.
export function sideStart(track,record=null,ready=null,revision){
 if(ready)return runAgain(routeOf(ready),ready.record,ready.course)
 const version=revision??record?.[RECORD_COURSE]??(record?'old':undefined)
 return track.fresh(version)
}
// A Demo Day code has its own road. Use the same Watch and Drive entry
// as a playable JPG, including the handover tick on an invitation.
export function demoTake(guest){
 const whole=guest?.run
 if(whole?.track?.key!=='demoDay')return null
 const frame=runAgain('D',whole.record.slice(0,guest.join??0),whole.course)
 return {frame,whole}
}
// Go back far enough to change a bad outcome. A run short of gongs or
// colleagues has to branch before the last chance to get enough of them.
export function secondJump(g){
 const t=g.track
 let mark=Math.min(t.end-75,g.lead.s-96)
 if(g.line.length<NEED)mark=Math.min(mark,t.crew[t.crew.length-NEED][1]-80)
 const required=g.demoRules?.quota??QUOTA
 if(g.gongs<required)mark=Math.min(mark,GONGS[GONGS.length-required][1]-78)
 const f=t.fresh(g.course)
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
 const course=tape[RECORD_COURSE]||frame.course||'old'
 const route=routeOf(frame),label=route==='D'&&course==='demo'?'D7':route
 return 'ES4-'+label+'-'+frame.tick.toString(36)+'-'+(tape.length?pack(tape,course).slice(4):'')
}
export function readTake(code,lens){
 const p=/^ES4-([BP]|D7?)-([0-9a-z]{1,3})-([a-zA-Z0-9_-]*)$/.exec(code)
 if(!p)return null
 const [,label,join,data]=p,tick=parseInt(join,36),route=label==='D7'?'D':label
 const demo=label==='D7',prefix=demo?'ES7-':'ES1-'
 const tape=data?unpack(prefix+data):[]
 if(!tape||tick>tape.length||join!==tick.toString(36))return null
 const frame=runAgain(route,tape.slice(0,tick),demo?'demo':'old')
 if(frame.phase!=='run'||frame.ipo?.result||frame.tick!==tick)return null
 const whole=tick<tape.length?runAgain(route,tape,demo?'demo':'old'):null
 if(whole&&(whole.phase!=='end'||whole.tick!==tape.length))return null
 return {frame,whole,lens}
}
