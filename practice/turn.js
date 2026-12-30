import {unpack} from '../src/reel.js'
import {decode,step} from '../src/sim.js'
import {runAgain} from '../src/takeTwo.js'
import {eight} from './record.js'

export const start=2705
export const handoff=2950
export const launchLens=[1,-.095,.32,.76,0,1,1]
export const span=156
export const lens=[1,2.4,.175,.84,-.04,1,1]
export const record=()=>unpack(eight)
export const impact=g=>g.events.findLast(e=>e.part==='gong'&&e.object===59)
export const passed=g=>g.line.at(-1).s>840.37

// Highlight what hits the real pan. These are meter marks, not hit tests.
export const chairs=[
 {seat:3,band:[46,58],demo:52},
 {seat:4,band:[90,110],demo:100},
 {seat:5,band:[111,131],demo:121}
]
export function lesson(){
 const tape=record()
 const {track,...initial}=runAgain('D',tape.slice(0,start))
 // Return the previous six steering samples to the bend. The assisted
 // right turn now starts at 2759, widening Bee's window from 10 to 21 ticks.
 tape.splice(2753,6,128,128,132,136,140,144)
 function reset(){return {...structuredClone(initial),track}}
 function drive(g,held){
  const c=g.tick<handoff?decode(tape[g.tick]):{steer:0,boost:true}
  c.brake=g.tick-start<held
  step(g,c)
 }
 return {reset,drive}
}

const prefix='finish-eight/'
export const share=held=>prefix+held
export function heldTicks(key){
 if(typeof key!=='string'||!key.startsWith(prefix))return
 const n=Number(key.slice(prefix.length))
 if(Number.isInteger(n)&&n>=0&&n<=span&&share(n)===key)return n
}

// The short address carries the player's timing. Reproduce the swing and
// provide a watchable finish plus a fresh, independent state for the driver.
export function finishShot(held){
 const {reset,drive}=lesson()
 const whole=reset()
 while(whole.tick<handoff)drive(whole,held)
 const frame=runAgain('D',whole.record)
 while(whole.phase==='run')drive(whole,held)
 return {frame,whole}
}
