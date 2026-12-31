import test from 'node:test'
import assert from 'node:assert/strict'
import {cue,finalDirection} from '../src/exchange.js'
import {SPLASH,BLUE,LIFT,UNDER,ABOVE,STRIKE,line} from '../src/bellLine.js'

const m=over=>Object.assign({result:null,stage:'air',d:0,stamps:0,earned:0,blue:false,splash:0},over)

test('the opening cue asks for boost straight away',()=>{
 const c=cue(m({stage:'street',d:700}),0)
 assert.match(c,/hold boost/i)
 assert.match(c,/shark/i)
})

test('the street, water and wing cues teach refills and automatic flight',()=>{
 const street=cue(m({stage:'street',d:800}),4)
 assert.match(street,/steer/i)
 assert.match(street,/\$/)
 assert.match(street,/refuel/i)
 const pier=cue(m({stage:'pier',d:1100}),10)
 assert.match(pier,/chairs/i)
 assert.match(pier,/float/i)
 assert.match(pier,/hold boost/i)
 assert.match(cue(m({stage:'water',d:SPLASH+5}),20),/boost.*water/i)
 assert.match(cue(m({stage:'water',d:BLUE}),20),/boost.*blue/i)
 assert.match(cue(m({stage:'water',d:SPLASH+90}),20),/carve.*gold/i)
 assert.match(cue(m({stage:'air',d:LIFT+10}),30),/wings.*open/i)
})

test('the underpass names Roll, its reward, and stays honest about the auto duck',()=>{
 const original=globalThis.matchMedia
 try{
  globalThis.matchMedia=q=>({matches:q.includes('pointer:coarse')})
  const tap=cue(m({d:UNDER-60}),40)
  assert.match(tap,/tap/i)
  assert.match(tap,/roll/i)
  assert.match(tap,/150K/i)
  assert.match(tap,/fuel/i)
  globalThis.matchMedia=q=>({matches:false})
  const key=cue(m({d:UNDER-60}),40)
  assert.match(key,/↓/)
  assert.match(key,/roll/i)
  assert.match(key,/150K/i)
  assert.match(key,/fuel/i)
  const auto=cue(m({d:UNDER}),40)
  assert.match(auto,/underpass/i)
  assert.match(auto,/automatic/i)
  assert.ok(!/\bDuck!\b/.test(auto))
 }finally{
  if(original===undefined)delete globalThis.matchMedia
  else globalThis.matchMedia=original
 }
})

test('late flight cues point at the gold and the bridge instead of vague directions',()=>{
 assert.match(cue(m({d:UNDER+100}),50),/gold/i)
 assert.match(cue(m({d:ABOVE-50}),50),/bridge/i)
 assert.equal(cue(m({d:ABOVE}),50),'')
})

test('the final steer arrow matches the real steering geometry in both directions',()=>{
 for(const d of [ABOVE-20,STRIKE]){
  const p=line(d)
  assert.ok(p.dx<0,'steering right lowers world x on this finish')
  const rightTarget=line(d,1).x
  const leftTarget=line(d,-1).x
  assert.ok(rightTarget<p.x&&leftTarget>p.x)
  assert.match(finalDirection(p.x-rightTarget,false),/right/i)
  assert.match(finalDirection(p.x-leftTarget,false),/left/i)
 }
 assert.match(finalDirection(0,true),/hold the line/i)
})
