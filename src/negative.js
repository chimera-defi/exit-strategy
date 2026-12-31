import {pack,unpack,invite,challenge} from './reel.js'
import {replay} from './sim.js'
import {openingReplay} from './bellRun.js'
import {freshDemo} from './demoday.js'
import {step,decode} from './sim.js'
function replayDemo(record){const g=freshDemo('demo');for(const n of record)step(g,decode(n));return g}
import {printTake,readTake} from './takeTwo.js'

// A standard JPEG application segment (ITU T.81, B.2.4.6). Leave JFIF
// first. A regular photo viewer skips over the little strip of controls.
const mark=new TextEncoder().encode('EXIT STRATEGY\0ROLL 1\0')
const size=(data,i)=>data[i]*256+data[i+1]
function* markers(data){
 if(size(data,0)!==0xffd8)return
 for(let i=2;i+4<=data.length;){
  if(data[i]!==255)return
  if(data[i+1]===255){i++;continue}
  const type=data[i+1],n=size(data,i+2)
  if(type===217||type===218||n<2||n+2>data.length-i)return
  yield {type,start:i+4,end:i+2+n}
  i+=n+2
 }
}
export function imprint(data,code,lens){
 if(!code)return data
 if(size(data,0)!==0xffd8)throw Error('JPEG unavailable')
 const first=markers(data).next().value
 const at=first?.type===224?first.end:2
 const body=new TextEncoder().encode(code+'\n'+JSON.stringify(lens))
 const n=2+mark.length+body.length
 if(n>65535)throw Error('Film too long')
 const pic=new Uint8Array(data.length+2+n)
 pic.set(data.subarray(0,at))
 pic.set([255,239,n>>8,n&255],at)
 pic.set(mark,at+4)
 pic.set(body,at+4+mark.length)
 pic.set(data.subarray(at),at+2+n)
 return pic
}

// An in-progress race ends at the shutter. A picture from the editor
// carries the complete recording, including the rest of the ghost run.
export function filmStrip(frame,original,withEnding=false){
 if(frame.free||frame.team!=null||frame.phase!=='run'||frame.ipo?.result)return ''
 if(frame.track||frame.ipo&&original&&withEnding)return printTake(frame,original)
 if(frame.ipo)return 'ES3-'+(frame.record.length?pack(frame.record,frame.course).slice(4):'')
 if(original)return invite(original.record,frame.tick,original.course)
 // At tick zero there are no controls to carry the course prefix.
 if(!frame.record.length)return frame.course==='new'?'START5':'START'
 return pack(frame.record,frame.course)
}

const limits=[[0,3],[-Math.PI,Math.PI],[-.65,1.56],[.28,3.8],[-.5,.5],[0,1],[0,1]]
export function lensData([aspect,yaw,pitch,dolly,roll,night,ink]){
 return [aspect,Math.atan2(Math.sin(yaw),Math.cos(yaw)),pitch,dolly,roll,+night,+ink]
}
function valid(settings){
 return Array.isArray(settings)&&settings.length===limits.length&&
  limits.every(([lo,hi],i)=>{
   const value=settings[i]
   return Number.isFinite(value)&&value>=lo&&value<=hi&&(i>0&&i<5||Number.isInteger(value))
  })
}
export function develop(data){
 try{
  for(const {type,start,end} of markers(data)){
   if(type!==239||end-start<=mark.length||!mark.every((v,i)=>v===data[start+i]))continue
   const payload=new TextDecoder().decode(data.subarray(start+mark.length,end))
   const cut=payload.indexOf('\n')
   if(cut<1||end-start>21000)return null
   const code=payload.slice(0,cut),lens=JSON.parse(payload.slice(cut+1))
   if(!valid(lens))return null
   if(code.startsWith('ES4-'))return readTake(code,lens)
   if(code.startsWith('ES3-')){
    const input=code.length===4?[]:unpack('ES1-'+code.slice(4))
    if(!input)return null
    const frame=openingReplay(input)
    return !frame.ipo.result?{frame,ghost:null,lens}:null
   }
   const invited=/^ES[269]-/.test(code)
   const course=/^ES(?:5|6|7|9)-/.test(code)||code==='START5'?'new':'old'
   const version=code.startsWith('ES7-')||code.startsWith('ES9-')?'demo':course
   const ghost=invited?challenge(code):null
   const atStart=code==='START'||code==='START5'
   const record=ghost?ghost.record.slice(0,ghost.join):atStart?[]:unpack(code)
   if(!record)return null
   const frame=version==='demo'?replayDemo(record):replay(382,record,course)
   return frame.phase==='run'?{frame,ghost,lens}:null
  }
 }catch{}
 return null
}
