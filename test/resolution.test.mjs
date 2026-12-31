import test from 'node:test'
import assert from 'node:assert/strict'
import {resolution} from '../src/resolution.js'

test('only sustained pressure reduces HDR sampling, including at the size floor',()=>{
 const r=resolution()
 let p=r.fit(320,500,1)
 for(let i=0;i<12;i++)p=r.sample(p,i===1?.45:.016)
 assert.equal(r.light,false)
 for(let i=0;i<12;i++)p=r.sample(p,.034)
 assert.equal(r.light,true)
 assert.equal(p,1)
 for(let i=0;i<191;i++)p=r.sample(p,.016)
 assert.equal(r.light,true)
 r.sample(p,.016)
 assert.equal(r.light,false)
})
test('slow phones adapt within twelve frames and recover on lighter streets',()=>{
 const r=resolution()
 let p=r.fit(390,844,3)
 assert.equal(p,2)
 for(let i=0;i<12;i++)p=r.sample(p,.05)
 assert.equal(p,1.4)
 for(let i=0;i<60;i++)p=r.sample(p,.04)
 assert.ok(p<.8)
 assert.ok(Math.round(390*844*p*p)>=190000)
 const low=p
 for(let i=0;i<83;i++)p=r.sample(p,.016)
 assert.equal(p,low)
 for(let i=0;i<1100;i++)p=r.sample(p,.016)
 assert.equal(p,2)
})
test('compiling a shader, resizing or resuming from the background cannot move the image budget on its own',()=>{
 const r=resolution()
 let p=r.fit(1280,720,1)
 for(let i=0;i<110;i++)p=r.sample(p,i%12?.016:5)
 assert.equal(p,1)
 p=r.fit(3840,2160,2)
 assert.equal(Math.round(p*p*3840*2160),2350000)
 for(let i=0;i<800;i++)p=r.sample(p,.0111)
 assert.equal(Math.round(p*p*3840*2160),2350000)
})
