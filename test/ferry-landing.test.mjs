import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {register} from 'node:module'
const webpLoader = [
 'export function load(url,context,next){',
 ' if(!url.endsWith(".webp"))return next(url,context)',
 ' return {format:"module",source:"export default null",shortCircuit:true}',
 '}'
].join('\n')
register('data:text/javascript,'+encodeURIComponent(webpLoader))
const {materials}=await import('../src/city/finish.js')
materials()
const scratch=new Proxy({
 measureText(){return {width:10}},
 createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}}
},{get:(target,k)=>target[k]??(()=>scratch)})
const oldDocument=globalThis.document
globalThis.document={createElement:()=>({getContext:()=>scratch})}
after(()=>{
 if(oldDocument===undefined)delete globalThis.document
 else globalThis.document=oldDocument
})
const {ferry}=await import('../src/office.js')
const {DECK,deckY,ferryX}=await import('../src/course.js')

test('ferry landing guides are one mint-white mesh on the deck, clear of the open center',()=>{
 const scene=new T.Scene(),update=ferry(scene)
 const lamps=scene.getObjectByName('Landing guide lamps')
 assert.ok(lamps)
 const material=lamps.material
 assert.ok(material.isMeshBasicMaterial)
 assert.equal(material.vertexColors,true)
 assert.equal(material.toneMapped,false)
 assert.equal(material.fog,false)
 assert.equal(material.color.getHex(),0xcaffef)
 assert.equal(lamps.castShadow,false)
 const meshes=[]
 lamps.parent.traverse(o=>{if(o.isMesh)meshes.push(o)})
 assert.equal(meshes.length,1)
 const pos=lamps.geometry.attributes.position
 let left=0,right=0,minAbs=Infinity,minY=Infinity,maxY=-Infinity,minZ=Infinity,maxZ=-Infinity
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  if(x<0)left++;else right++
  minAbs=Math.min(minAbs,Math.abs(x))
  minY=Math.min(minY,y);maxY=Math.max(maxY,y)
  minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z)
 }
 assert.ok(left>0&&right>0)
 assert.ok(minAbs>DECK.width/2-2,DECK.width/2-minAbs)
 assert.ok(minZ>0&&maxZ<DECK.length/2)
 assert.ok(minY>0&&maxY<.041)
 update(58.9)
 assert.equal(lamps.parent.parent.position.x,ferryX(58.9))
 assert.equal(lamps.parent.parent.position.y,deckY())
 assert.equal(lamps.parent.parent.position.z,-DECK.front-DECK.length/2)
})
