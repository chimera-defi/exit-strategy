import test from 'node:test'
import assert from 'node:assert/strict'
import {directory} from '../src/directory.js'
import {crossings,cityPass} from '../src/outings.js'

const solo=()=>cityPass(()=>null,()=>{})
const localOrder=[
 'ride/run','menu/series-b','menu/demo-day','ride/bell','ride/takeover','menu/pair','ride/money','menu/ghost',
 'sf','menu/whale','menu/sail','ride/air','ride/hands','menu/map','menu/tickets',
 'ride/palace','ride/stunts','ride/rescue','menu/trailers','menu/chair','menu/last-gong','menu/all-eight',
 'menu/photo','menu/scores','menu/practice'
]
const labels={
 'ride/run':'Ferry run','ride/takeover':'Race Marlowe',sf:'Free ride','ride/air':'Glider','ride/palace':'The Palace films',
 'ride/rescue':'Five Seconds','ride/bell':'Going Public','ride/stunts':'Stunt Reel','ride/hands':'All Hands','ride/money':'Shark Money',
 'menu/series-b':'Series B','menu/demo-day':'Demo Day','menu/pair':'2 players','menu/whale':'Whale run','menu/sail':'Sail the bay',
 'menu/trailers':'Trailers','menu/photo':'Photo mode','menu/tickets':'Tickets','menu/scores':'High scores','menu/practice':'Practice swing',
 'menu/chair':'Take the chair','menu/ghost':'Race a ghost','menu/map':'City map','menu/last-gong':'Last gong','menu/all-eight':'All eight'
}
const worlds=[
 {id:'jin',title:'Jin Lake',hint:'Drift through peach blossoms at dusk.'},
 {id:'fair/redline',title:'Redline',hint:'Race the lantern fair’s original line.'},
 {id:'fair/newgame',title:'New Game',hint:'Try a fresh fairground cabinet.'},
 {id:'coast',title:'Coastline',hint:'Follow the outer shore after sunset.'}
]
const externalIds=worlds.map(d=>d.id)
function host(local=false){
 if(local)return {...solo(),destinations:worlds}
 return {destinations:worlds}
}
test('the stand-alone menu lists every canonical card once in section order',()=>{
 const cards=directory(crossings(solo()).catalogue)
 assert.deepEqual(cards.map(d=>d.id),localOrder)
 assert.deepEqual([...new Set(cards.map(d=>d.section))],['Races','Explore','Screening room','Extras'])
 for(const d of cards){
  assert.deepEqual(Object.keys(d),['id','title','hint','section','art'])
  assert.equal(d.title,labels[d.id])
  assert.equal(d.art,d.id)
  assert.ok(d.hint.trim(),d.id+' needs its short description')
  assert.ok(!d.hint.includes('\n'))
  for(const value of Object.values(d))assert.equal(typeof value,'string')
 }
 assert.equal(new Set(cards.map(d=>d.id)).size,cards.length)
})
test('the first-ride cards say what to press and what the sign means',()=>{
 const cards=directory(crossings(solo()).catalogue)
 const hint=id=>cards.find(d=>d.id===id).hint
 const series=hint('menu/series-b')
 assert.match(series,/hire 3/i)
 assert.match(series,/boost/i)
 assert.match(series,/cable car/i)
 const bell=hint('ride/bell')
 assert.match(bell,/hold boost/i)
 assert.match(bell,/shark/i)
 assert.match(bell,/bell/i)
 const whale=hint('menu/whale')
 assert.match(whale,/hold boost/i)
 assert.match(whale,/blue/i)
 assert.match(whale,/gold fins/i)
})
test('external destinations keep their order and titles on connected and stand-alone crossings',()=>{
 for(const local of [false,true]){
  const {catalogue}=crossings(host(local))
  const cards=directory(catalogue)
  const originals=cards.filter(d=>externalIds.includes(d.id))
  assert.deepEqual(originals.map(d=>d.id),externalIds)
  assert.deepEqual(originals.map(d=>d.title),worlds.map(d=>d.title))
  assert.deepEqual(originals.map(d=>d.hint),worlds.map(d=>d.hint))
  assert.ok(originals.every(d=>d.section==='Worlds'&&d.art===d.id))
  assert.equal(cards.findIndex(d=>d.section==='Worlds'),localOrder.length)
  assert.equal(cards.some(d=>d.id.startsWith('3d/')),false)
  for(const d of catalogue)assert.equal(cards.filter(x=>x.id===d.id).length,1,d.id)
  assert.equal(new Set(cards.map(d=>d.id)).size,cards.length)
 }
})
test('an available fair attraction gets a routed 3D companion using the original art',()=>{
 const calls=[]
 const cards=directory(crossings(host()).catalogue,id=>{
  calls.push(id)
  return id==='fair/redline'
 })
 assert.deepEqual(calls,['fair/redline','fair/newgame'])
 const at=cards.findIndex(d=>d.id===externalIds[0])
 assert.deepEqual(cards.slice(at,at+5).map(d=>d.id),['jin','fair/redline','3d/fair/redline','fair/newgame','coast'])
 const dimensional=cards.find(d=>d.id==='3d/fair/redline')
 assert.equal(dimensional.title,'Redline 3D')
 assert.equal(dimensional.hint,'Try this attraction in 3D at Sky Market.')
 assert.equal(dimensional.section,'Worlds')
 assert.equal(dimensional.art,'fair/redline')
 assert.equal(cards.some(d=>d.id==='3d/fair/newgame'),false)
})
test('directory is pure and leaves the cross-world catalogue unchanged',()=>{
 const v=host()
 const {catalogue}=crossings(v)
 const before=structuredClone(catalogue)
 const first=directory(catalogue,id=>id==='fair/redline')
 first[0].title='changed'
 first.find(d=>d.id==='jin').hint='changed'
 const second=directory(catalogue,id=>id==='fair/redline')
 assert.deepEqual(catalogue,before)
 assert.equal(second[0].title,'Ferry run')
 assert.equal(second.find(d=>d.id==='jin').hint,worlds[0].hint)
 assert.notEqual(second[0],first[0])
 assert.deepEqual(second,directory(catalogue,id=>id==='fair/redline'))
})
test('a bare external world still gets a short readable hint',()=>{
 const {catalogue}=crossings({destinations:[{id:'jin'}]})
 const card=directory(catalogue).find(d=>d.id==='jin')
 assert.equal(card.title,'jin')
 assert.equal(card.hint,'Explore jin across the open bay.')
})
