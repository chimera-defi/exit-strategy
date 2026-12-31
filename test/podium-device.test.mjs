import test from 'node:test'
import assert from 'node:assert/strict'
import {podium} from '../src/podium.js'

const PREFIX='exit-strategy.podium.v1.'
const WORLD=PREFIX+'exit:F'
const DEVICE=PREFIX+'exit:F.device'

class El{
 constructor(tag){this.tagName=tag;this.children=[];this.parentElement=null;this.className='';this.dataset={};this.attrs={};this.listeners={};this.hidden=false;this.textContent='';this.value='';this.open=false}
 get id(){return this.attrs.id||''}
 set id(v){this.attrs.id=String(v)}
 get firstChild(){return this.children[0]||null}
 appendChild(node){if(node.parentElement)node.parentElement.removeChild(node);this.children.push(node);node.parentElement=this;return node}
 removeChild(node){const i=this.children.indexOf(node);if(i>=0)this.children.splice(i,1);node.parentElement=null;return node}
 setAttribute(k,v){this.attrs[k]=String(v)}
 addEventListener(type,fn){(this.listeners[type]||=[]).push(fn)}
 click(){for(const fn of this.listeners.click||[])fn({type:'click',target:this,preventDefault(){}})}
 showModal(){this.open=true}
 close(){this.open=false;for(const fn of this.listeners.close||[])fn({type:'close'})}
 matches(sel){
  if(sel.startsWith('.'))return this.className.split(/\s+/).includes(sel.slice(1))
  if(sel.startsWith('#'))return this.id===sel.slice(1)
  return this.tagName===sel
 }
 querySelector(sel){return this.querySelectorAll(sel)[0]||null}
 querySelectorAll(sel){
  const out=[]
  const walk=node=>{for(const c of node.children){if(!c.tagName)continue;if(c.matches(sel))out.push(c);walk(c)}}
  walk(this);return out
 }
}
function installDom(){
 const html=new El('html'),head=new El('head'),body=new El('body')
 html.children.push(head,body);head.parentElement=html;body.parentElement=html
 const document={
  head,body,documentElement:html,
  createElement:tag=>new El(tag),
  getElementById:id=>html.querySelector('#'+id)
 }
 globalThis.document=document
}
function storage(seed={}){
 const map=new Map(Object.entries(seed))
 return {
  getItem:k=>map.has(k)?map.get(k):null,
  setItem:(k,v)=>map.set(k,String(v)),
  removeItem:k=>map.delete(k),
  dump:()=>Object.fromEntries(map)
 }
}
const flush=()=>new Promise(r=>setTimeout(r,0))
const row=(name,score,id,replay='ES1-x')=>({rank:0,name,score,id,replay})
const names=board=>{
 const dialog=globalThis.document.getElementById('highScores')
 return dialog.querySelectorAll('.pd-row').map(button=>button.querySelector('.pd-name').textContent)
}
const kicker=()=>globalThis.document.getElementById('highScores').querySelector('.pd-kicker').textContent
const stored=store=>JSON.parse(store.getItem(DEVICE)||'null')||[]
function withEnv(seed,fetcher,run){
 const prevDoc=globalThis.document,prevStore=globalThis.localStorage,prevFetch=globalThis.fetch
 const prevMM=globalThis.matchMedia,prevLoc=globalThis.location
 installDom()
 globalThis.localStorage=storage(seed)
 if(fetcher===undefined)delete globalThis.fetch
 else globalThis.fetch=fetcher
 globalThis.matchMedia=()=>({matches:true})
 globalThis.location={protocol:'file:',origin:'null',pathname:'/x',hash:''}
 return Promise.resolve().then(()=>run()).finally(()=>{
  if(prevDoc===undefined)delete globalThis.document;else globalThis.document=prevDoc
  if(prevStore===undefined)delete globalThis.localStorage;else globalThis.localStorage=prevStore
  if(prevFetch===undefined)delete globalThis.fetch;else globalThis.fetch=prevFetch
  if(prevMM===undefined)delete globalThis.matchMedia;else globalThis.matchMedia=prevMM
  if(prevLoc===undefined)delete globalThis.location;else globalThis.location=prevLoc
 })
}

test('offline boot and scores stay on the device instead of cached world rows',()=>withEnv({
 [WORLD]:JSON.stringify([row('BOB',5000,'11','ES1-bob')]),
 [DEVICE]:JSON.stringify([row('MEG',1500,'local-meg','ES1-meg')])
},undefined,async()=>{
 let board=podium({game:'exit',course:'F'})
 board.open('F')
 await flush()
 assert.deepEqual(names(board),['MEG'])
 assert.match(kicker(),/On this device/)
 board.open('F',{score:1200,replay:'ES1-off-1'})
 globalThis.document.getElementById('highScores').querySelector('.pd-initials').value='AAA'
 globalThis.document.getElementById('highScores').querySelector('.pd-post').click()
 assert.deepEqual(names(board),['MEG','AAA'])
 board.open('F',{score:1900,replay:'ES1-off-2'})
 globalThis.document.getElementById('highScores').querySelector('.pd-initials').value='BBB'
 globalThis.document.getElementById('highScores').querySelector('.pd-post').click()
 assert.deepEqual(names(board),['BBB','MEG','AAA'])
 assert.deepEqual(stored(globalThis.localStorage).map(r=>r.name),['BBB','MEG','AAA'])
 assert.deepEqual(JSON.parse(globalThis.localStorage.getItem(WORLD)).map(r=>r.name),['BOB'])
 assert.match(kicker(),/On this device/)
}))

test('online reload shows only server rows while device rows survive for the next offline boot',()=>withEnv({
 [WORLD]:JSON.stringify([row('BOB',5000,'11','ES1-bob')]),
 [DEVICE]:JSON.stringify([row('BBB',1900,'local-bbb','ES1-off-2'),row('MEG',1500,'local-meg','ES1-meg')])
},async()=>({ok:true,json:async()=>({rows:[row('BOB',5000,'11','ES1-bob')]})}),async()=>{
 let board=podium({game:'exit',course:'F'})
 board.open('F')
 await flush()
 assert.deepEqual(names(board),['BOB'])
 assert.match(kicker(),/World top 10/)
 assert.deepEqual(stored(globalThis.localStorage).map(r=>r.name),['BBB','MEG'])
 assert.deepEqual(JSON.parse(globalThis.localStorage.getItem(WORLD)).map(r=>r.name),['BOB'])

 globalThis.fetch=async()=>{throw new Error('offline')}
 installDom()
 board=podium({game:'exit',course:'F'})
 board.open('F')
 await flush()
 assert.deepEqual(names(board),['BBB','MEG'])
 assert.match(kicker(),/On this device/)
 assert.deepEqual(JSON.parse(globalThis.localStorage.getItem(WORLD)).map(r=>r.name),['BOB'])
}))

test('legacy local rows migrate without pulling world rows into the device store, and missing device rows are labelled truthfully',()=>withEnv({
 [WORLD]:JSON.stringify([row('BOB',5000,'11','ES1-bob'),row('LEG',800,'local-legacy','ES1-leg')])
},undefined,async()=>{
 const board=podium({game:'exit',course:'F'})
 board.open('F')
 await flush()
 assert.deepEqual(names(board),['LEG'])
 assert.match(kicker(),/On this device/)
 assert.deepEqual(stored(globalThis.localStorage).map(r=>r.name),['LEG'])
 assert.deepEqual(JSON.parse(globalThis.localStorage.getItem(WORLD)).map(r=>r.name),['BOB'])
}))

test('offline with no device score shows the world cache without calling it local',()=>withEnv({
 [WORLD]:JSON.stringify([row('BOB',5000,'11','ES1-bob')])
},undefined,async()=>{
 const board=podium({game:'exit',course:'F'})
 board.open('F')
 await flush()
 assert.deepEqual(names(board),['BOB'])
 assert.doesNotMatch(kicker(),/On this device/)
 assert.match(kicker(),/World scores/)
 const dialog=globalThis.document.getElementById('highScores')
 assert.equal(dialog.querySelector('.pd-status').textContent,'Offline')
 assert.equal(stored(globalThis.localStorage).length,0)
}))

test('mixed device rows from an older offline save keep only local runs on device and keep world rows in world',()=>withEnv({
 [WORLD]:JSON.stringify([row('BOB',5000,'11','ES1-bob')]),
 [DEVICE]:JSON.stringify([row('BOB',5000,'11','ES1-bob'),row('TEA',1800,'local-tea','ES1-tea')])
},undefined,async()=>{
 const board=podium({game:'exit',course:'F'})
 board.open('F')
 await flush()
 assert.deepEqual(names(board),['TEA'])
 assert.match(kicker(),/On this device/)
 assert.deepEqual(stored(globalThis.localStorage).map(r=>r.name),['TEA'])
 assert.deepEqual(JSON.parse(globalThis.localStorage.getItem(WORLD)).map(r=>r.name),['BOB'])
}))

test('offline local rows dedupe replays across stores and keep the best ten by score',()=>withEnv({
 [WORLD]:JSON.stringify([
  row('OLD',900,'local-old','ES1-same'),
  ...Array.from({length:11},(_,i)=>row('R'+i,100+i,'local-r'+i,'ES1-r'+i))
 ]),
 [DEVICE]:JSON.stringify([row('NEW',950,'local-new','ES1-same')])
},undefined,async()=>{
 const board=podium({game:'exit',course:'F'})
 board.open('F')
 await flush()
 assert.deepEqual(names(board),['NEW','R10','R9','R8','R7','R6','R5','R4','R3','R2'])
 assert.deepEqual(stored(globalThis.localStorage).map(r=>r.name),['NEW','R10','R9','R8','R7','R6','R5','R4','R3','R2'])
 assert.deepEqual(JSON.parse(globalThis.localStorage.getItem(WORLD)).map(r=>r.name),[])
}))

test('legacy local rows stay in the world store when saving their device replacement fails',()=>withEnv({
 [WORLD]:JSON.stringify([row('BOB',5000,'11','ES1-bob'),row('LEG',800,'local-legacy','ES1-leg')])
},undefined,async()=>{
 const store=globalThis.localStorage,setItem=store.setItem
 store.setItem=(k,v)=>{if(k.endsWith('.device'))throw new Error('full');setItem(k,v)}
 const board=podium({game:'exit',course:'F'})
 board.open('F')
 await flush()
 assert.deepEqual(names(board),['LEG'])
 assert.equal(store.getItem(DEVICE),null)
 assert.deepEqual(JSON.parse(store.getItem(WORLD)).map(r=>r.name),['BOB','LEG'])
}))

test('empty offline board says it is on this device with the Offline status',()=>withEnv({},undefined,async()=>{
 const board=podium({game:'exit',course:'F'})
 board.open('F')
 await flush()
 assert.deepEqual(names(board),[])
 assert.match(kicker(),/On this device/)
 const dialog=globalThis.document.getElementById('highScores')
 assert.equal(dialog.querySelector('.pd-status').textContent,'Offline')
 assert.equal(dialog.querySelector('.pd-empty').textContent,'No scores saved on this device yet.')
}))

test('migration does not duplicate world rows when device holds an older remote copy',()=>withEnv({
 [WORLD]:JSON.stringify([row('BOB',5000,'11','ES1-bob'),row('LEG',900,'local-old','ES1-leg')]),
 [DEVICE]:JSON.stringify([row('BOB',5000,'11','ES1-bob'),row('TEA',1800,'local-tea','ES1-tea')])
},undefined,async()=>{
 const board=podium({game:'exit',course:'F'})
 board.open('F')
 await flush()
 assert.deepEqual(names(board),['TEA','LEG'])
 assert.deepEqual(stored(globalThis.localStorage).map(r=>r.name),['TEA','LEG'])
 assert.deepEqual(JSON.parse(globalThis.localStorage.getItem(WORLD)).map(r=>r.name),['BOB'])
}))

test('unsaved legacy world score survives a live GET while server rows show',()=>withEnv({
 [WORLD]:JSON.stringify([row('BOB',5000,'11','ES1-bob'),row('LEG',800,'local-legacy','ES1-leg')])
},async()=>({ok:true,json:async()=>({rows:[row('BOB',5000,'11','ES1-bob')]})}),async()=>{
 const store=globalThis.localStorage,setItem=store.setItem
 store.setItem=(k,v)=>{if(k.endsWith('.device'))throw new Error('full');setItem(k,v)}
 const board=podium({game:'exit',course:'F'})
 board.open('F')
 await flush()
 assert.deepEqual(names(board),['BOB'])
 assert.match(kicker(),/World top 10/)
 assert.equal(store.getItem(DEVICE),null)
 assert.deepEqual(JSON.parse(store.getItem(WORLD)).map(r=>r.name),['BOB','LEG'])
}))

test('offline post reports a full device store and lets the player retry with the same initials and run',()=>withEnv({
 [DEVICE]:JSON.stringify([row('MEG',1500,'local-meg','ES1-meg')])
},undefined,async()=>{
 const board=podium({game:'exit',course:'F'})
 board.open('F')
 await flush()
 const dialog=globalThis.document.getElementById('highScores')
 const store=globalThis.localStorage,setItem=store.setItem
 store.setItem=(k,v)=>{if(k.endsWith('.device'))throw new Error('full');setItem(k,v)}
 board.open('F',{score:1200,replay:'ES1-off-1'})
 dialog.querySelector('.pd-initials').value='AAA'
 dialog.querySelector('.pd-post').click()
 assert.equal(dialog.querySelector('.pd-message').textContent,'Could not save on this device. Try again.')
 assert.equal(dialog.querySelector('.pd-initials').value,'AAA')
 assert.equal(dialog.querySelector('.pd-post').disabled,false)
 assert.deepEqual(names(board),['MEG'])
 assert.deepEqual(stored(store).map(r=>r.name),['MEG'])
 store.setItem=setItem
 dialog.querySelector('.pd-post').click()
 assert.equal(dialog.querySelector('.pd-message').textContent,'Offline — saved on this device.')
 assert.deepEqual(names(board),['MEG','AAA'])
}))

test('offline post pushed out by ten higher device runs is not saved and keeps its initials',()=>withEnv({
 [DEVICE]:JSON.stringify([
  ...Array.from({length:9},(_,i)=>row('R'+(8-i),208-i,'local-r'+(8-i),'ES1-r'+(8-i))),
  row('KEN',100,'local-ken','ES1-same')
 ])
},undefined,async()=>{
 const board=podium({game:'exit',course:'F'})
 board.open('F')
 await flush()
 const dialog=globalThis.document.getElementById('highScores')
 board.open('F',{score:50,replay:'ES1-new-eleventh'})
 dialog.querySelector('.pd-initials').value='AAA'
 dialog.querySelector('.pd-post').click()
 assert.equal(dialog.querySelector('.pd-message').textContent,'Missed this device’s top 10. Run not saved.')
 assert.equal(dialog.querySelector('.pd-initials').value,'AAA')
 assert.equal(dialog.querySelector('.pd-post').disabled,false)
 assert.deepEqual(names(board),['R8','R7','R6','R5','R4','R3','R2','R1','R0','KEN'])
 assert.deepEqual(stored(globalThis.localStorage).map(r=>r.name),['R8','R7','R6','R5','R4','R3','R2','R1','R0','KEN'])
}))


test('repeat offline post of a replay keeps new initials on an equal score and rejects a lower score',()=>withEnv({
 [DEVICE]:JSON.stringify([row('MEG',1250,'local-meg','ES1-pilot')])
},undefined,async()=>{
 const board=podium({game:'exit',course:'F'})
 board.open('F')
 await flush()
 const dialog=globalThis.document.getElementById('highScores')
 board.open('F',{score:1250,replay:'ES1-pilot'})
 dialog.querySelector('.pd-initials').value='JET'
 dialog.querySelector('.pd-post').click()
 assert.equal(dialog.querySelector('.pd-message').textContent,'Offline — saved on this device.')
 assert.deepEqual(names(board),['JET'])
 assert.deepEqual(stored(globalThis.localStorage).map(r=>r.name),['JET'])
 board.open('F',{score:100,replay:'ES1-pilot'})
 dialog.querySelector('.pd-initials').value='LOU'
 dialog.querySelector('.pd-post').click()
 assert.equal(dialog.querySelector('.pd-message').textContent,'Kept your higher score for this run.')
 assert.equal(dialog.querySelector('.pd-initials').value,'LOU')
 assert.equal(dialog.querySelector('.pd-post').disabled,false)
 assert.deepEqual(names(board),['JET'])
 assert.deepEqual(stored(globalThis.localStorage).map(r=>r.name),['JET'])
}))
