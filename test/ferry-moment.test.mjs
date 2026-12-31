import test from 'node:test'
import assert from 'node:assert/strict'
import {thirdHire,thirdHireMoment,thirdHireEvent,earnedMission,HIRE_LINE,HIRE_MOMENT} from '../src/ferryMoment.js'
import {takeover} from '../src/takeover.js'

class El{
 constructor(tag='div'){
  this.tagName=tag;this.children=[];this.parentElement=null;this.style={setProperty(){}};this.dataset={};this.hidden=false;this.textContent='';this.offsetWidth=1;this.reads=0
  const classes=new Set(),adds=[]
  this.classList={
   add:(...v)=>{for(const c of v){if(!classes.has(c)){classes.add(c);adds.push(c)}}},
   remove:(...v)=>v.forEach(c=>classes.delete(c)),
   toggle:(c,force)=>{const on=force===undefined?!classes.has(c):!!force;if(on){if(!classes.has(c)){classes.add(c);adds.push(c)}}else classes.delete(c);return on},
   contains:c=>classes.has(c)
  }
  this._adds=adds
  this.attributes={}
 }
 setAttribute(k,v){this.attributes[k]=String(v)}
 removeAttribute(k){delete this.attributes[k]}
 get firstElementChild(){return this.children[0]||(this.children[0]=new El())}
 append(...nodes){for(const n of nodes){if(typeof n==='string')continue;n.parentElement=this;this.children.push(n)}}
 appendChild(n){this.append(n);return n}
 querySelectorAll(){return []}
 querySelector(){return null}
}
function install(reduce=false){
 const ids=new Map()
 const get=id=>{if(!ids.has(id))ids.set(id,new El());return ids.get(id)}
 const body=new El('body')
 const document={
  body,
  getElementById:get,
  createElement:tag=>new El(tag),
  querySelector:sel=>{if(sel==='.money')return get('money');if(sel==='#mission')return get('mission');return null},
  querySelectorAll:()=>[]
 }
 globalThis.document=document
 globalThis.matchMedia=()=>({matches:reduce})
 return {get,document}
}
function game(events,time,extra={}){
 return {
  time,events,line:events.filter(e=>e.kind==='hire').map(e=>({index:e.index})),
  track:null,free:false,ipo:null,phase:'run',seed:382,course:'new',
  lead:{s:670,v:26,x:0,jump:false,air:0,vx:0},
  fuel:70,score:21000,combo:1,tick:0,windup:0,swing:0,drift:0,braking:false,
  pivot:null,pivots:0,gongs:null,demoRules:null,objects:[],taken:new Set(),...extra
 }
}
function withUi(reduce,run){
 const prevDoc=globalThis.document,prevMM=globalThis.matchMedia
 const dom=install(reduce)
 return import('../src/ui.js').then(({display})=>run(display(),dom)).finally(()=>{
  if(prevDoc===undefined)delete globalThis.document;else globalThis.document=prevDoc
  if(prevMM===undefined)delete globalThis.matchMedia;else globalThis.matchMedia=prevMM
 })
}
const hires=labels=>labels.map((index,i)=>({id:i+1,t:20+i,kind:'hire',index,s:57}))

test('third hire is counted in real event order, including a skipped cofounder',()=>{
 const events=[
  {id:1,t:4.2,kind:'hire',index:1},
  {id:2,t:11.8,kind:'miss',index:2},
  {id:3,t:15.9,kind:'hire',index:3},
  {id:4,t:23.9,kind:'hire',index:4}
 ]
 const g=game(events,23.9)
 const third=thirdHire(g)
 assert.equal(third.index,4)
 assert.equal(third.t,23.9)
 assert.equal(thirdHireMoment(game(events,23.89)),null)
 assert.equal(thirdHireMoment(game(events,23.9)),third)
 assert.equal(thirdHireMoment(game(events,23.9+HIRE_MOMENT-.001)),third)
 assert.equal(thirdHireMoment(game(events,23.9+HIRE_MOMENT+.001)),null)
 assert.equal(thirdHireEvent(events[1],g),false)
 assert.equal(thirdHireEvent(events[3],g),true)
 for(const mode of [{track:{key:'demoDay'}},{free:true},{duel:true},{ipo:{}},{bay:{}},{flight:{}},{buyout:{}},{phase:'end'}]){
  const off=game(events,23.9,mode)
  assert.equal(thirdHire(off),null)
  assert.equal(thirdHireEvent(events[3],off),false)
 }
})

test('the third-hire line lasts 2.2 game seconds and yields only beyond the critical dock warning',()=>{
 const third={id:4,t:23.9,kind:'hire',index:5,s:908}
 const events=[{id:1,t:20,kind:'hire',index:1,s:57},{id:2,t:21,kind:'hire',index:2,s:232},third]
 const g=game(events,24.1,{lead:{s:908,v:26,x:0,jump:false,air:0,vx:0}})
 const moment=thirdHireMoment(g)
 assert.equal(moment,third)
 assert.equal(earnedMission(g,moment,'Save boost for the pier'),HIRE_LINE)
 assert.equal(earnedMission(game(events,24.1,{lead:{s:1000,v:26,x:0,jump:false,air:0,vx:0}}),moment,'Save boost for the pier'),HIRE_LINE)
 const late=game(events,24.1,{lead:{s:1001,v:26,x:0,jump:false,air:0,vx:0}})
 assert.equal(earnedMission(late,moment,'Hold boost  ·  ← Left'),'Hold boost  ·  ← Left')
})

test('HUD third-hire moment rewards once for Bee at the last hire, yields beyond 1000, and resets',()=>withUi(false,async (ui,dom)=>{
 const {get}=dom
 const events=[
  {id:1,t:22.1,kind:'hire',index:1,s:57},
  {id:2,t:22.4,kind:'miss',index:4},
  {id:3,t:22.8,kind:'hire',index:2,s:232},
  {id:4,t:23.9,kind:'hire',index:5,s:908}
 ]
 const g=game(events,23.9,{lead:{s:908,v:26,x:0,jump:false,air:0,vx:0}})
 ui.hud(g,null,false)
 assert.equal(get('mission').textContent,HIRE_LINE)
 assert.ok(get('mission').classList.contains('earned'))
 assert.ok(get('headcount').classList.contains('celebrate'))
 assert.ok(get('headcount').classList.contains('got'))
 const adds=get('headcount')._adds.filter(c=>c==='celebrate').length
 for(const t of [24.0,24.1,24.2,24.5,25.0]){g.time=t;ui.hud(g,null,false)}
 assert.equal(get('headcount')._adds.filter(c=>c==='celebrate').length,adds,'no per-frame re-pulse')
 assert.ok(get('headcount').classList.contains('celebrate'))
 g.time=23.9+HIRE_MOMENT+.001
 ui.hud(g,null,false)
 assert.notEqual(get('mission').textContent,HIRE_LINE)
 assert.equal(get('mission').classList.contains('earned'),false)
 assert.equal(get('headcount').classList.contains('celebrate'),false)

 g.time=23.91;ui.hud(g,null,false)
 assert.ok(get('headcount').classList.contains('celebrate'))
 ui.reset()
 assert.equal(get('headcount').classList.contains('celebrate'),false)
 assert.equal(get('mission').classList.contains('earned'),false)
 ui.hud(g,null,false)
 assert.ok(get('headcount').classList.contains('celebrate'),'replay re-arms the same moment')

 g.lead.s=1000;g.time=23.92;ui.hud(g,null,false)
 assert.equal(get('mission').textContent,HIRE_LINE)
 g.lead.s=1001;g.time=23.92;ui.hud(g,null,false)
 assert.equal(get('mission').textContent,'Hold boost  ·  ← Left')
 assert.equal(get('mission').classList.contains('earned'),false)
 assert.ok(get('headcount').classList.contains('celebrate'),'past 1000 the critical dock warning wins the line')
}))

test('reduced motion keeps the line but skips the headcount animation',()=>withUi(true,async (ui,dom)=>{
 const {get}=dom
 const g=game([
  {id:1,t:20,kind:'hire',index:1},
  {id:2,t:21,kind:'hire',index:2},
  {id:3,t:23.9,kind:'hire',index:4}
 ],23.9)
 ui.hud(g,null,false)
 assert.equal(get('mission').textContent,HIRE_LINE)
 assert.equal(get('headcount').classList.contains('celebrate'),false)
}))

test('CSS ships a mint burst around headcount and turns it off for reduced motion',async()=>{
 const {readFileSync}=await import('node:fs')
 const css=readFileSync(new URL('../src/ui.css',import.meta.url),'utf8')
 assert.match(css,/#headcount\.celebrate\{animation:hireKick/)
 assert.match(css,/#headcount\.celebrate::before/)
 assert.match(css,/@keyframes hireKick/)
 assert.match(css,/prefers-reduced-motion:reduce\)\{[^\n]*#headcount\.celebrate[^\n]*animation:none/)
})

test('solo Ferry Run HUD class comes and goes across a duel takeover seat',()=>withUi(false,async (ui,dom)=>{
 const seat=takeover(false).seats[0]
 ui.hud(game([],10),null,false)
 assert.ok(dom.document.body.classList.contains('ferryRun'))
 ui.hud(seat,null,false)
 assert.equal(dom.document.body.classList.contains('ferryRun'),false)
 ui.hud(game([],10),null,false)
 assert.ok(dom.document.body.classList.contains('ferryRun'))
}))
