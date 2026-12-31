import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,DirectionalLight} from 'three'
import {sightlines} from '../src/crowd/sight.js'
test('spectators visible to either the driver or the sun survive a camera switch',()=>{
 const camera=new PerspectiveCamera(50,.5,.05,155),sun=new DirectionalLight()
 const prepare=sightlines()
 sun.position.set(10,15,40)
 sun.target.position.set(0,0,25)
 let visible=prepare(camera,sun)
 assert.equal(visible(0,0,-20),true)
 assert.equal(visible(0,0,25),true)
 assert.equal(visible(70,0,-2),false)
 camera.lookAt(70,0,-2)
 visible=prepare(camera,sun)
 assert.equal(visible(70,0,-2),true)
 assert.equal(visible(0,0,-20),false)
 assert.equal(visible(0,0,25),true)
})
