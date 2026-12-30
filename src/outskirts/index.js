import * as T from 'three'
import {prop} from '../art.js'
import {grid} from './topography.js'
import {batch,finish} from './plates.js'
import {lot,ridges} from './town.js'
import {windmill} from './mill.js'
import {glasshouse} from './glass.js'
import {signal} from './signal.js'
import {ballpark} from './ball.js'
import {railway} from './rail.js'
import {port} from './port.js'
import {lateLight,sunlight} from './shadow.js'
import {terrace} from './terrace.js'
import {SEA} from '../course.js'

function enamel(map){
 const m=new T.MeshLambertMaterial({vertexColors:true})
 m.onBeforeCompile=shader=>{
  sunlight(shader,map)
  shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',
   'gl_FragColor.rgb = mix(gl_FragColor.rgb,vec3(.76,.80,.83),.826*smoothstep(86.,760.,vFogDepth));')
 }
 return m
}

function monument(scene,paint,sheet,name,x,s,build,w,d){
 const t=grid(x,s)
 const y=build===railway?0:w===0?SEA:w>100?SEA+4.124:t.up+.163
 const base=w>100?SEA-1:t.down-.74
 if(w)sheet.block(x,base,s,w,y-base,d,0xc0ad8e,0,0,0x82a76c)
 const root=new T.Group()
 root.name=name
 const b=prop(name+' garden')
 const run=build(root,b)
 const kind=build===windmill?'mill':build===glasshouse?'garden':build===signal?'radio':''
 if(kind)terrace(b,w,d,y-base,kind)
 // Moving coaches, cargo and sails are lit at their live positions.
 // Project the unchanging station, quay and mill into the afternoon chart.
 root.traverse(m=>{if(m.isMesh)m.userData.moving=true})
 root.add(b.finish())
 root.traverse(m=>{
  if(!m.isMesh)return
  if(m.geometry.hasAttribute('color'))m.material=paint
  m.castShadow=m.receiveShadow=false
 })
 root.position.set(x,y,-s)
 scene.add(root)
 return (z,u,time)=>{
  root.visible=Math.abs(s-z)<885&&Math.abs(x-u)<820
  if(root.visible)run(time)
 }
}

// The nearby streets keep their own tracked, dynamic shadow camera.
// The low-detail skyline and ground share a flat Lambert material instead.
function shadeDistant(scene,map){
 const flat=scene.getObjectByName('Distant blocks')?.material
 if(!flat)return
 const horizon=flat.clone()
 horizon.onBeforeCompile=shader=>sunlight(shader,map)
 scene.traverse(m=>{if(m.material===flat)m.material=horizon})
}

export function outskirts(scene){
 const group=new T.Group()
 group.name='A city of paper'
 scene.add(group)
 const light=lateLight()
 const paper=finish(light.map),paint=enamel(light.map)
 const hill=batch('Beyond the last block',paper)
 ridges(hill)
 const run=[
  monument(group,paint,hill,'A turn of the sails',-170,224,windmill,60.18,51.18),
  monument(group,paint,hill,'The park express',-170,224,railway,0,0),
  monument(group,paint,hill,'The winter garden',170,480,glasshouse,60.18,51.18),
  monument(group,paint,hill,'Radio Hill',426,-160,signal,58.4,58.4),
  monument(group,paint,hill,'Paper Ballpark',-202,960,ballpark,117.46,117.46),
  monument(group,paint,hill,'Between two cranes',422,970,port,0,0)
 ]
 hill.finish(group)
 const sectors=new Map()
 for(const sign of [-1,1])for(let i=-1;i<11;i++)for(let j=-8;j<17;j++){
  if(i<0&&j>=0)continue
  const x=sign*(i<0?37:106+i*64),s=j*64+32
  const name=[sign,Math.floor(Math.max(i,0)/4),Math.floor((j+8)/6)].join('/')
  if(!sectors.has(name))sectors.set(name,batch('Hillside '+name,paper))
  const b=sectors.get(name)
  const feature=x===-170&&s===224||x===170&&s===480||x===426&&s===-160||
    Math.abs(x+202)<60&&Math.abs(s-960)<60||x===426&&s>=800
  lot(b,x,s,i,j,feature)
 }
 for(const b of sectors.values())b.finish(group)
 light.project(scene,group)
 const edges=(s,x,time)=>{for(const update of run)update(s,x,time)}
 edges.shadeHorizon=()=>shadeDistant(scene,light.map)
 return edges
}
