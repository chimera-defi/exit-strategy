import * as T from 'three'

// The hydrofoil, bell and riders all start with the same atlas. Give
// this cast its own material while sharing the original maps.
export function chairCoat(){
 const cloth=new Map()
 return root=>{
  root.traverse(part=>{
   const base=part.material
   if(!part.isMesh||base.name!=='Runway · lacquer, cloth and aluminium')return
   if(!cloth.has(base)){
    const coat=base.clone()
    coat.name='Union Bay · chair riders'
    cloth.set(base,coat)
   }
   part.material=cloth.get(base)
  })
  return root
 }
}

// The same light on the Runway surface as the late sun and cooler shop
// window in Union Bay. Normal and eye are in view space, so the two
// sources exchange sides on the coat as the chair turns under the camera.
export const footlights=`
 vec3 toLens=normalize(vViewPosition);
 float face=clamp(dot(normal,toLens),0.,1.);
 vec3 key=normalize(vec3(-.69,.67,.91));
 float cheek=clamp((dot(normal,key)+.24)*.81,0.,1.);
 float wrap=cheek*cheek;
 float wool=1.-metalnessFactor;
 float edge=1.-face;
 float up=smoothstep(-.78,.44,normal.y);
 float right=smoothstep(-.14,.86,normal.x);
 vec3 rim=mix(vec3(1.,.32,.081),vec3(.132,.53,1.),right);
 vec3 sky=vec3(.19,.178,.33)*(.65+.45*up);
 vec3 light=vec3(1.,.58,.266)*(.19+1.49*wrap);
 vec3 base=diffuseColor.rgb*(sky+light)*(.46+.54*wool);
 vec3 reflection=reflect(-toLens,normal);
 float gleam=max(0.,dot(reflection,key));
 float glass=pow(gleam,24.)*(1.-roughnessFactor);
 vec3 luster=vec3(.606,.404,.205)*glass;
 vec3 piping=rim*(.065+.59*up)*edge*edge*(.98+.24*metalnessFactor);
 outgoingLight+=night*(base+luster+piping);
`

// Project the original five wheel contacts into the existing soft shade.
// The material is local to this rider, and shares its program with the rest.
const centers=Array.from({length:5},(_,i)=>{
 const a=(i+.5)*(Math.PI*2/5)
 return new T.Vector3(.42*Math.sin(a),0,.42*Math.cos(a))
})

const footprints=`
 if (bayHour>0.){
  float heel=0.;
  for(int j=0;j<5;++j){
   vec4 foot=bayTreads[j];
   vec2 stepXY=(vMapUv-foot.xy)*baySize*foot.z;
   float gap=dot(stepXY,stepXY);
   float dark=max(0.,1.-gap);
   float soft=max(0.,1.-gap*.364);
   heel=max(heel,(.57*dark*dark+.43*soft*soft)*foot.w);
  }
  float ink=bayHour*heel;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.008,.003,.012),ink*.72);
  diffuseColor.a+=(1.-diffuseColor.a)*ink*.872;
 }
`

// The last four metres of a downhill block curve back into the cross
// street. Estimate how far the road rises above the tangent under the
// front and back edges of the shadow. Leave room for the metre-wide
// asphalt strips between samples as well as the five small imprints.
function lowering(ground,s,r){
 const y=ground(s),tilt=(ground(s+.5)-ground(s-.5))*r
 const rise=Math.max(ground(s+r)-y-tilt,ground(s-r)-y+tilt)
 // A signed drop lets a tight curve lift the plane a few millimetres.
 // On the steepest block the chord alone can add 6.5 mm to the rise.
 return Math.min(.033,.036-rise)
}

export function wheelShade(plane,root,hour,ground){
 const material=plane.material=plane.material.clone()
 const {width,height}=plane.geometry.parameters
 const drop={value:0}
 const dots=centers.map(()=>new T.Vector4())
 const footprint=new T.Matrix4(),v=new T.Vector3()
 const prior=plane.onBeforeRender
 plane.onBeforeRender=function(){
  prior.apply(this,arguments)
  if(hour.value<=0)return
  drop.value=lowering(ground,-plane.matrixWorld.elements[14],height*.5)
  footprint.copy(plane.matrixWorld).invert().multiply(root.matrixWorld)
  // 0.047 m above the road for the shade and 0.018 m for the seat.
  // Fade each point independently as pitching lifts its tyre.
  const scale=plane.matrixWorld.getMaxScaleOnAxis()
  const radius=root.matrixWorld.getMaxScaleOnAxis()*.161
  for(let i=0;i<5;i++){
   v.copy(centers[i]).applyMatrix4(footprint)
   const gap=v.z*scale+.029
   const power=1.-T.MathUtils.smoothstep(gap,.013,.124)
   dots[i].set(.5+v.x/width,.5+v.y/height,scale/radius,power)
  }
 }
 material.customProgramCacheKey=()=> 'Evening wheels'
 material.onBeforeCompile=shader=>{
  shader.uniforms.bayDrop=drop
  shader.uniforms.bayHour=hour
  shader.uniforms.bayTreads={value:dots}
  shader.uniforms.baySize={value:new T.Vector2(width,height)}
  // The broad contact plane normally floats at 47 mm so markings and
  // ramps stay visible. Lower it towards the street before darkening it,
  // or it paints a horizontal line across each wheel seen from the side.
  shader.vertexShader='uniform float bayHour,bayDrop;\n'+shader.vertexShader
   .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z-=bayDrop*smoothstep(.03,.76,bayHour);')
  shader.fragmentShader='uniform float bayHour;\nuniform vec2 baySize;\nuniform vec4 bayTreads[5];\n'+shader.fragmentShader
   .replace('#include <map_fragment>', '#include <map_fragment>\n'+footprints)
 }
 return plane
}
