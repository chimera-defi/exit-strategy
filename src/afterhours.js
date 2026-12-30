import {footlights} from './footlights.js'
import * as T from 'three'
import {ground,SEA,END} from './course.js'
import {wetStreet} from './pools.js'
import {lampPosition} from './avenues.js'

// Preserve the baked shadow charts, then add a separate emission pass inside
// the same draw. Use a distinct cache key for each shader permutation.
function edit(mat,night,name,code){
 const old=mat.onBeforeCompile,key=mat.customProgramCacheKey()
 mat.onBeforeCompile=(shader,renderer)=>{
  old.call(mat,shader,renderer)
  shader.uniforms.night=night
  shader.fragmentShader='uniform float night;\n'+shader.fragmentShader
  code(shader)
 }
 mat.customProgramCacheKey=()=>key+':'+name
}
function emission(shader,code){
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  if(night>0.){${code}}
  #include <opaque_fragment>`)
}
function neighborhoods(scene,night){
 const seen=new Set()
 scene.traverse(o=>{
  if(!o.isMesh||seen.has(o.material))return
  const m=o.material
  if(o.name.startsWith('Marin ridge')){
   const layer=Number(o.name.slice(-1))
   edit(m,night,'Marin'+layer,shader=>emission(shader,`
    outgoingLight*=mix(vec3(1.),vec3(.118,.019,.184)*${(layer*.32+.54).toFixed(2)},night);`))
  }else if(m.isShaderMaterial&&m.uniforms.sundial){
   // The atlas numbers 1 to 12 are the window paintings. The last row
   // holds the rooftop letters. Give each apartment a different bedtime.
   m.uniforms.night=night
   m.fragmentShader='uniform float night;\n'+m.fragmentShader.replace('gl_FragColor=vec4(mix(painted,air,mist),1.);',`
    vec3 day=mix(painted,air,mist);
    if(night>0.){
     vec2 local=vec2(8.,5.)*vec2(mark.x,1.-mark.y);
     float id=floor(local.x)+8.*floor(local.y);
     vec3 tone=painted*vec3(.182,.206,.376);
     if(id>.5&&id<12.5){
      vec2 glass=fract(local)*vec2(id>8.?8.:id==4.?3.:5.,id>8.?(id==10.?22.:id==12.?16.:11.):id==3.?7.:4.);
      vec2 edge=smoothstep(vec2(.08),vec2(.26),.5-abs(.5-fract(glass)));
      float alpha=edge.x*edge.y;
      vec3 crosswall=abs(cross(dFdx(hillside),dFdy(hillside)));
      float address=round((crosswall.x>crosswall.z?hillside.x:hillside.z)*2.);
      float lamp=fract(sin(dot(mod(floor(glass)+vec2(id,address),25.),vec2(19.2,45.163)))*17114.);
      vec3 color=lamp>.884?vec3(.29,.83,1.):mix(vec3(.94,.323,.082),vec3(1.,.876,.546),lamp);
      tone+=alpha*color*smoothstep(.49,.72,lamp)*(.56+.36*lamp);
     }
     if(id>=32.)tone+=painted*vec3(.89,.73,.68);
     day=mix(day,mix(tone,vec3(.29,.105,.305),mist),night);
    }
    gl_FragColor=vec4(day,1.);`)
  }else if(o.name.startsWith('Suspension bridge')){
   edit(m,night,'cables',shader=>emission(shader,`
    float paint=smoothstep(.081,.35,diffuseColor.r-diffuseColor.g);
    outgoingLight+=night*paint*vec3(.38,.022,.008);`))
  }else if(m.isMeshLambertMaterial&&m.onBeforeCompile.toString().includes('vFogDepth')){
   const tower=o.name.startsWith('Bay skyline')
   edit(m,night,tower?'bay':'coast',shader=>{
    shader.fragmentShader=shader.fragmentShader.replace(/vec3\(\.76,\.80,\.83\)|vec3\(\.69,\.75,\.8\)/g,
     'mix($&,vec3(.302,.163,.35),night)')
    if(tower){
     shader.vertexShader='varying vec3 district;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndistrict=position;')
     shader.fragmentShader='varying vec3 district;\n'+shader.fragmentShader
     emission(shader,`
      vec2 at=vec2((district.x+district.z)*.35,district.y*.27);
      float on=fract(sin(dot(floor(at),vec2(34.56,13.43)))*11745.28);
      vec2 edge=smoothstep(vec2(.13),vec2(.23),.5-abs(fract(at)-.5));
      outgoingLight+=night*edge.x*edge.y*smoothstep(.46,.79,on)*mix(vec3(.186,.421,.38),vec3(.726,.319,.14),on);`)
    }
   })
  }else return
  seen.add(m)
 })
}

// A single batch of camera-facing soft lights follows the street lamp geometry
// and actual bridge cable profile. Individual quads depth-test against the city.
function bulbs(scene,night){
 const c=[],p=[],h=[],moving=[]
 function lamp(x,y,z,r,color,far=220){
  p.push(x,y,z)
  h.push(r,far)
  c.push(...color)
 }
 function shine(o,x,y,z,size,color,range){
  moving.push({o,id:p.length/3,local:new T.Vector3(x,y,z)})
  lamp(0,0,0,size,color,range)
 }
 const orange=[1,.573,.259],cyan=[.343,.81,1],rose=[1,.18,.263]
 for(let i=0;i<17;i++){
  const start=i*64
  for(const d of [-1,1]){
   for(const at of [13,36]){
    const s=start+at
    lamp(d*8.78,ground(s)+6.142,-s,3.98,(i+(d<0?1:0))%3===0?cyan:orange)
   }
   if(i<16&&(i%2===0||i>=10)){
    const s=start+55.83
    for(const dx of [1.01,6.18])lamp(d*(10.4-dx),ground(s)+5.2,-s+.301,2.52,[.064,1,.62],183)
   }
   if(i<1||i>=16)continue
   for(const k of [5,18,31,43]){
    const {x,s}=lampPosition(d,start+8,k)
    lamp(x,ground(s)+5.38,-s,3.58,k<25?orange:cyan)
   }
  }
  if(i%3===2)for(const v of [13,36])for(let x=-10;x<=10;x++){
   const y=ground(start+v)+8.61-1.52*(1-(x/10.6)**2)
   lamp(x,y-.1,-start-v+.09,1.29,[orange,cyan,rose][(x+10)%3])
  }
 }
 const bridge=(x,y,z,r,c)=>lamp(85+.99280864*x-.1197122*z,SEA+y,-END-420+.1197122*x+.99280864*z,r,c,1870)
 for(let x=-548;x<548;x+=9){
  const y=Math.abs(x)<229?52+80*(x/229)**2:51+81*Math.max(0,1-(Math.abs(x)-229)/315)**2
  bridge(x,y,9.12,9.43,orange)
  if((x+548)%18===0)bridge(x,45.73,9.3,7.2,orange)
 }
 for(const i of [-229,229])for(const z of [-8,8])bridge(i,136.72,z,15.46,rose)
 for(let i=-1;i<2;i+=2){
  for(const s of [-5.58,-1.72,2.14]){
   lamp(4.25*i,7.24,s,1.51,[.196,.51,.73],58)
   lamp((3.54*i)-.28,4.79,s+.023,1.14,[.117,.478,.54],41)
  }
  for(const s of [1093,1096])lamp(i*10.88,ground(s)+1.2,-s,3.88,orange)
 }
 scene.traverse(o=>{
  if(!o.isMesh||o.material.name!=='Plaster and wood')return
  const car=o.name.startsWith('Self driving sedan')
  const boat=o.name.startsWith('The Acqui-Hire')
  if(!car&&!boat)return
  for(const d of [-1,1]){
   if(car){
    shine(o,.62*d,.89,2.29,1.27,[1,.062,.007],123)
    shine(o,.62*d,.79,-2.31,1.88,[.917,.83,.648],124)
   }else{
    for(let i=0;i<12;i+=2)shine(o,d*7.06,1.4,i*2.7-14.95,2.42,i%4?orange:cyan,214)
    shine(o,d*7.06,3.2,-12,4,cyan,327)
    shine(o,d*4.25,6.93,-14,5,rose,328)
   }
  }
 })
 const base=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry()
 geo.index=base.index
 geo.setAttribute('position',base.attributes.position)
 geo.setAttribute('center',new T.InstancedBufferAttribute(new Float32Array(p),3))
 geo.setAttribute('lamp',new T.InstancedBufferAttribute(new Float32Array(h),2))
 geo.setAttribute('tint',new T.InstancedBufferAttribute(new Float32Array(c),3))
 geo.instanceCount=h.length/2
 const lights=new T.Mesh(geo,new T.ShaderMaterial({
  uniforms:{night},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   attribute vec3 center;
   attribute vec2 lamp;
   attribute vec3 tint;
   varying vec2 offset;
   varying vec3 hue;
   void main(){
    vec4 p=modelViewMatrix*vec4(center,1.);
    offset=position.xy*2.;
    float view=length(p.xyz);
    float far=1.-smoothstep(lamp.y*.53,lamp.y,view);
    hue=tint*far;
    p.xy+=position.xy*lamp.x*min(view*.06+1.,1.61)*step(.015,far);
    p.z+=min(.46,-p.z*.11);
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   uniform float night;
   varying vec2 offset;
   varying vec3 hue;
   void main(){
    float r=length(offset);
    float soft=max(0.,1.-r);
    float center=1.-smoothstep(.032,.122,r);
    vec3 bright=hue*(2.5*center+.73*pow(soft,6.1)+.129*soft*soft);
    gl_FragColor=vec4(bright,night);
   }`
 }))
 lights.name='Night lights'
 lights.frustumCulled=false
 scene.add(lights)
 const pts=geo.attributes.center,point=new T.Vector3()
 pts.setUsage(T.DynamicDrawUsage)
 return ()=>{
  lights.visible=night.value>.001
  if(!lights.visible)return
  let last
  for(const {o,id,local} of moving){
   if(!o.parent.parent.visible){pts.setXYZ(id,0,-3000,0);continue}
   if(last!==o){o.updateWorldMatrix(true,false);last=o}
   point.copy(local).applyMatrix4(o.matrixWorld)
   pts.setXYZ(id,point.x,point.y,point.z)
  }
  pts.needsUpdate=true
 }
}
export function evenings(scene,night,lane){
 neighborhoods(scene,night)
 const lights=bulbs(scene,night)
 const update=wetStreet(lane.material,night,edit)
 return g=>{
  lights()
  if(night.value>.001)update(g)
 }
}

// Bounce warm light off the upholstery and give the ears and extinguisher
// rims a cool edge. This follows the camera when two players split the screen.
const patched=new WeakSet()
export function portraitLight(root,night){
 root.traverse(m=>{
  if(!m.isMesh||!m.material.isMeshStandardMaterial||patched.has(m.material))return
  const mat=m.material
  patched.add(mat)
  if(mat.name==='Union Bay · chair riders'){
   edit(mat,night,'Union Bay',shader=>emission(shader,footlights))
   return
  }
  edit(mat,night,'portrait',shader=>emission(shader,`
   vec3 eye=normalize(vViewPosition);
   vec3 key=normalize(vec3(-.72,.69,.66));
   float catchLight=max(dot(key,normal),0.);
   float rim=pow(1.-clamp(dot(normal,eye),0.,1.),2.);
   float side=smoothstep(-.49,.49,normal.x);
   float lift=smoothstep(-.7,.58,normal.y);
   vec3 reflected=mix(vec3(.86,.274,.115),vec3(.119,.475,1.),side);
   float shine=pow(max(0.,dot(normal,normalize(eye+vec3(.4,.6,.68)))),84.);
   vec3 shineColor=mix(vec3(.285,.31,.51),vec3(1.,.817,.573),catchLight);
   outgoingLight+=(.4+.6*night)*(diffuseColor.rgb*shineColor*(.5+.36*lift)
    +reflected*rim*(.085+.38*lift)+vec3(.24,.185,.15)*shine*(1.-roughnessFactor));
  `))
 })
}
