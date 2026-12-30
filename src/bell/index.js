import * as T from 'three'
import {bake} from '../ride/kit.js'
import {distanceControl} from '../ride/distance.js'
import {captain} from './captain.js'
import {chime} from './chime.js'
import {shark} from './shark.js'
import {stern} from './stern.js'

// The rider bake shares its maps with the rest of the city. This airship
// catches a reflection from the bank of lights below the flight deck.
function enamel(root,night,ranges){
 let hull
 const {setDistant}=distanceControl(ranges)
 const eye=new T.Vector3(),cen=new T.Vector3(0,11,0)
 // The flight camera can move in a second pass in a split-screen game.
 // Each mesh chooses its draw range at submission for that particular view.
 const choose=(_,scene,camera)=>{
  const d=eye.setFromMatrixPosition(camera.matrixWorld)
    .distanceTo(cen.set(0,11,0).applyMatrix4(root.matrixWorld))
  setDistant(d>107)
 }
 root.traverse(o=>{
  if(!o.isMesh||o.material.name!=='Runway · lacquer, cloth and aluminium')return
  if(!hull){
   hull=o.material.clone()
   hull.name='Fortune • painted brass and silk'
   hull.customProgramCacheKey=()=> 'Bell • first light'
   hull.onBeforeCompile=shader=>{
    shader.uniforms.bellHour=night
    shader.fragmentShader='uniform float bellHour;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 toLens=normalize(vViewPosition);
     float water=clamp(.15-normal.y*.84,0.,1.);
     float edge=pow(1.-clamp(dot(toLens,normal),0.,1.),2.);
     vec3 reflected=mix(vec3(.55,.78,1.3),vec3(1.34,.64,.27),water);
     outgoingLight+=diffuseColor.rgb*(.114+.47*bellHour)*reflected;
     outgoingLight+=edge*(.093+.255*bellHour)*reflected;
     #include <opaque_fragment>
    `)
   }
  }
  o.material=hull
  o.onBeforeRender=choose
 })
}

export function createBell({night}){
 const root=new T.Group()
 root.name='Lady Fortune • opening bell'
 const parts=[shark(root),stern(root,night),captain(root,night),chime(root,night)]
 const ranges=[]
 bake(root,ranges)
 enamel(root,night,ranges)
 function update({time,ring}){
  for(const move of parts)move(time,ring)
 }
 update({time:0,ring:-1})
 return {root,update}
}
