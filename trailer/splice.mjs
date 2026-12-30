// Build the same ES2 and ES4 invitations that a player saves from the photo booth.
// Keep one tape per run. Each film frame just needs a tape number and a join prefix.
import {readFileSync as file} from 'node:fs'
import {develop,filmStrip} from '../src/negative.js'
import {step} from '../src/sim.js'
import {pack} from '../src/reel.js'
import {actors,names,lengths,describe} from './cuts.mjs'

export function splice(){
 const reels=[],timeline=[],starts=[],photos=[34] // Glass breaking on the cover.
 const from=new URL('stills/',import.meta.url)
 for(const [chapter,section] of names.entries()){
  const [photo]=actors[section]
  const {frame,whole,ghost,lens}=develop(file(new URL(photo+'.jpg',from)))
  // The final few seconds are the friend's take. They held boost from
  // the shutter on the pier, instead of watching the recorded finish.
  const second=section==='return',shutter=frame.tick
  if(second)while(frame.phase==='run')step(frame,{boost:true})
  const run=second?frame:(whole??ghost.run)
  const tape=pack(run.record).slice(4)
  const id=second?3:section==='car'?1:section==='festival'?2:0
  reels[id]={tape,lens:[0,...lens.slice(1,6),0],score:run.score}
  starts.push(timeline.length)
  for(let i=0;i<lengths[section];++i){
   const {tick}=describe(section,i)
   // During a victory shot put the driver back at the last playable approach.
   const join=tick>=run.tick?shutter:Math.max(0,tick)
   const prefix=filmStrip({...run,phase:'run',tick:join},run,true)
   if(!prefix.endsWith(tape))throw Error('Missing race tape')
   if(chapter===photos.length&&chapter<4&&join===shutter)photos.push(timeline.length)
   timeline.push([id,prefix.slice(0,-tape.length),join,chapter])
  }
 }
 return {reels,timeline,starts,photos}
}
