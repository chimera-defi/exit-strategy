import test from 'node:test'
import assert from 'node:assert/strict'
import {traveller} from '../src/tickets.js'
import {stuntRun} from '../src/stunt.js'
import {fresh,step} from '../src/sim.js'

const api=()=>({arrival:{},passport:{stamps:[],hands:0},earn(k){this.passport.stamps.push(k)}})
test('a ticket remembers actual achievements across any order of landings',()=>{
 const v=api()
 v.passport.hands=10
 const p=traveller(v),{run,code}=stuntRun()
 for(const e of run.events)p.award(run,e)
 assert.ok(p.stamps.has('hands/swallow')&&p.stamps.has('hands/wing'))
 assert.equal(v.passport.stamps.includes('city/exit'),true)
 assert.equal(v.passport.stamps.includes('city/pivot'),true)
 assert.equal(v.passport.stamps.includes('city/lunch'),false)
 const a=fresh()
 const carts=a.objects.filter(o=>o.kind==='cart')
 const taste=()=>{const x=carts.find(c=>c.s>a.lead.s-.2)?.x||0;step(a,{steer:(x-a.lead.x)*.22})}
 while(a.lead.s<312)taste()
 for(const e of a.events)p.award(a,e)
 assert.equal(v.passport.stamps.filter(k=>k==='city/lunch').length,1)
 v.arrival.city=JSON.parse(JSON.stringify(p.snapshot(a,null,code,run.score)))
 const again=traveller(v)
 assert.equal(again.count,3)
 assert.equal(again.menu,31)
 const read=again.restore(()=>null)
 assert.equal(read('premiere'),code)
 assert.equal(Number(read('best')),run.score)
})
test('completed flight, slides and a shark escape persist when storage is empty',()=>{
 const v=api(),p=traveller(v)
 const g=fresh(382,true)
 g.slides=63;g.unicorn=g.shades=true
 v.arrival.city=p.snapshot(g,null,null,0)
 const r=traveller(v).restore(()=>null)
 assert.equal(r('slides'),'63')
 assert.equal(r('shades'),'1')
 assert.equal(r('unicorn'),'1')
})
