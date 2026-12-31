import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {finishCrop} from '../src/podium.js'

test('the picture keeps the live lens and centres the whole crew in a phone crop',()=>{
 const camera=new PerspectiveCamera(71,390/785,.1,200)
 camera.position.set(0,4,11)
 camera.lookAt(0,-1,0)
 camera.updateMatrixWorld()
 const previous=camera.projectionMatrix.clone()
 const kit=Array.from({length:6},(_,i)=>({root:{position:new Vector3((i-2.5)*1.55,0,0)}}))
 const g={line:[1,2,3,4,5].map(index=>({index})),track:{}}
 const {x,y,w,h}=finishCrop(g,307,618,camera,kit)
 const band=w*660/1200
 const frame=camera.clone()
 frame.setViewOffset(307,618,x,y+(h-band)*.28,w,band)
 for(const {root} of kit){
  const p=root.position.clone();p.y+=1.02
  const q=p.project(frame)
  assert.ok(Math.abs(q.x)<1&&Math.abs(q.y)<.55&&q.z<1)
 }
 assert.ok(camera.projectionMatrix.equals(previous))
 assert.equal(camera.view,null)
})

test('crops stay on the screen in portrait and landscape, even with no visible rider',()=>{
 for(const [sw,sh] of [[307,618],[320,716],[960,600],[2210,800],[512,288]]){
  for(const g of [{line:[]},{line:[],track:{}},{line:[],ipo:{}}]){
   const {x,y,w,h}=finishCrop(g,sw,sh)
   assert.ok(x>=0&&y>=0&&x+w<=sw+1e-6&&y+h<=sh+1e-6)
   assert.ok(Math.abs(w/h-1.6)<1e-6)
  }
 }
})
