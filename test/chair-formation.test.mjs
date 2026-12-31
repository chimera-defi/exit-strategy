import test from 'node:test'
import assert from 'node:assert/strict'
import {register} from 'node:module'
import * as T from 'three'
import {fresh,step,joinTeam} from '../src/sim.js'
import {freshAvenue} from '../src/avenue.js'
import {freshDemo} from '../src/demoday.js'
import {ground,STEP} from '../src/course.js'
import {hitch} from '../src/tow.js'

// Node has no image loader or canvas. Skip only the texture paint. The
// riders, transforms, shadows and tow geometry are the actual scene objects.
register('data:text/javascript,'+encodeURIComponent(`
 export function load(url,context,next){
  if(url.endsWith('.webp'))return {shortCircuit:true,format:'module',source:'export default ""'}
  return next(url,context)
 }`))
const {racers}=await import('../src/racers.js')
const {materials}=await import('../src/city/finish.js')
function cast(){
 materials() // Cache untextured materials before adding the ribbon canvas.
 const doc=globalThis.document
 const context={beginPath(){},lineTo(){},closePath(){},fill(){},fillText(){},fillRect(){},
  createRadialGradient(){return {addColorStop(){}}}}
 globalThis.document={createElement:()=>({getContext:()=>context})}
 try{return racers(new T.Scene(),{value:0})}
 finally{if(doc)globalThis.document=doc;else delete globalThis.document}
}

test('the chairs, wheel shadows and tow lines stay on the simulated path through centre',()=>{
 const {animate,kit}=cast()
 for(const g of [fresh(382,false,'new'),fresh(),freshAvenue(),freshDemo()]){
  // Give a straight train a tiny lateral nudge, then let it settle.
  g.objects=[]
  g.lead.s=140
  g.lead.y=ground(g.lead.s)
  for(let i=1;i<=5;i++)joinTeam(g,i,g.lead.x+.0001)
  let crossed=false
  for(let n=0;n<90;n++){
   step(g)
   if(g.line[0].x<g.lead.x)crossed=true
   if(n%3)continue
   animate(g,g.time,3*STEP,0,0)
   let ahead=kit[0].root
   for(const p of g.line){
    const {root,shade,link}=kit[p.index]
    assert.equal(root.position.x,p.x)
    assert.equal(shade.position.x,p.x)
    assert.ok(link.mesh.visible)
    const middle=hitch(root).lerp(hitch(ahead),.5)
    assert.ok(link.mesh.position.distanceTo(middle)<1e-6)
    ahead=root
   }
  }
  assert.ok(crossed)
 }
})
