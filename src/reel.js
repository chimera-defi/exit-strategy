import {fresh,step,decode,pivotAngle,RECORD_COURSE} from './sim.js'
import {SHIFT,STEP} from './course.js'
import {freshDemo} from './demoday.js'

const PACK={old:'ES1',new:'ES5',demo:'ES7'}
const JOIN={old:'ES2',new:'ES6',demo:'ES9'}
const COURSE_PREFIX={ES1:'old',ES5:'new',ES7:'demo'}
const JOIN_PREFIX={ES2:'old',ES6:'new',ES9:'demo'}

const MAX_TICKS=SHIFT/STEP
const mark=(record,course)=>{
 Object.defineProperty(record,RECORD_COURSE,{value:course,enumerable:false,configurable:true,writable:true})
 return record
}
// Little-endian input plus a variable length repeat count. The share format
// holds the controls, never a claimed score, end result or player identity.
export function pack(record,course=record?.[RECORD_COURSE]||'old'){
 if(!record.length||record.length>MAX_TICKS)throw RangeError('Bad duration')
 const bytes=[]
 for(let i=0;i<record.length;){
  const c=record[i]
  let n=1
  while(i+n<record.length&&record[i+n]===c)n++
  bytes.push(c&255,c>>8|Math.min(n-1,127)<<1)
  if(n>=128)bytes.push(n-128&127,(n-128)>>7)
  i+=n
 }
 const prefix=PACK[course]||PACK.old
 return prefix+'-'+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
}
export function unpack(code){
 if(typeof code!=='string'||code.length>20000)return null
 const parts=/^(ES[157])-([a-zA-Z0-9_-]+)$/.exec(code)
 if(!parts)return null
 const course=COURSE_PREFIX[parts[1]]
 const input=[]
 try{
  const packed=atob(parts[2].replaceAll('-','+').replaceAll('_','/'))
  let i=0
  while(i<packed.length){
   const lo=packed.charCodeAt(i++),hi=packed.charCodeAt(i++)
   const c=lo+(hi&1)*256
   let count=(hi>>1)+1
   if(count===128)count+=packed.charCodeAt(i++)+(packed.charCodeAt(i++)<<7)
   if(i>packed.length||(c&127)===127||count+input.length>MAX_TICKS)return null
   for(let j=0;j<count;j++)input.push(c)
  }
  if(!input.length||pack(input,course)!==code)return null
  return mark(input,course)
 }catch{return null}
}
export function invite(record,tick,course=record?.[RECORD_COURSE]||'old'){
 if(!Number.isInteger(tick)||tick<0||tick>=record.length)throw RangeError('Choose a moment in the race')
 const prefix=JOIN[course]||JOIN.old
 return prefix+'-'+tick.toString(36)+'-'+pack(record,course).slice(4)
}
export function challenge(code){
 let join=null,body=code,course='old'
 if(typeof code==='string'&&/^ES[269]-/.test(code)){
  const parts=/^(ES[269])-([0-9a-z]{1,3})-([a-zA-Z0-9_-]+)$/.exec(code)
  if(!parts)return null
  course=JOIN_PREFIX[parts[1]]
  join=parseInt(parts[2],36)
  if(join.toString(36)!==parts[2])return null
  body=PACK[course]+'-'+parts[3]
 }
 const record=unpack(body)
 if(!record||join!==null&&join>=record.length)return null
 course=record[RECORD_COURSE]||course
 const g=course==='demo'?freshDemo('demo'):fresh(382,false,course)
 const frames=[]
 for(const c of record){
  if(g.phase!=='run')return null
  const {x,s,y,yaw,lean,pitch}=g.lead
  frames.push({x,s,y,yaw:yaw+pivotAngle(g),lean,pitch})
  step(g,decode(c))
 }
 if(g.phase!=='end')return null
 return {run:g,score:g.score,outcome:g.outcome,time:g.time,frames,record,code,join}
}
