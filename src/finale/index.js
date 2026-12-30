import * as T from 'three'
import {score,duration,sea} from './score.js'
import {streaks,sparks} from './stars.js'
import {surface,water} from './tide.js'

// Pack identical paint runs together. At each tenth of a second, upload
// the stars that can be alight during that interval in their original
// drawing order. The shader handles the exact instant and length of a tail.
function pack(rows,widths){
 const stride=Object.values(widths).reduce((a,b)=>a+b)
 const values=new Float32Array(stride*rows.length)
 const runs=[]
 let offset=0
 for(const row of rows){
  const [birth,life]=row.flight
  runs.push({from:Math.floor(10*birth),until:Math.ceil(10*(birth+life)),offset})
  for(const key in widths){
   values.set(row[key],offset)
   offset+=widths[key]
  }
 }
 return {values,runs,stride,widths}
}
function ribbon(spec,segments){
 const g=new T.InstancedBufferGeometry()
 const vertices=[],faces=[]
 for(let i=0;i<=segments;i++){
  const t=segments===1?2*i-1:(i/segments)**1.39
  vertices.push(-1,t,0,1,t,0)
  const a=i*2
  if(i)faces.push(a-2,a-1,a,a,a-1,a+1)
 }
 g.setIndex(faces)
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 const {values,runs,stride,widths}=spec
 const data=new T.InstancedInterleavedBuffer(new Float32Array(values.length),stride)
 data.setUsage(T.DynamicDrawUsage)
 let offset=0
 for(const [key,n] of Object.entries(widths)){
  const name=key==='at'?'anchor':key==='colour'?'pigment':key
  g.setAttribute(name,new T.InterleavedBufferAttribute(data,n,offset))
  offset+=n
 }
 let last=-1
 g.instanceCount=0
 function reveal(t){
  const now=Math.floor(10*t)
  if(now===last)return
  last=now
  let k=0
  for(const {from,until,offset} of runs){
   if(from>now||until<=now)continue
   for(let j=offset;j<offset+stride;j++)data.array[k++]=values[j]
  }
  g.instanceCount=k/stride
  if(k){
   data.clearUpdateRanges()
   data.addUpdateRange(0,k)
   data.needsUpdate=true
  }
 }
 return {g,reveal}
}

let show
function plumes(){
 if(!show){
  const {stars,bursts}=score()
  const ripples=bursts.map(({at,when,r,colour,tide})=>({at,colour,cue:[when,r,tide],flight:[when,tide*1.88]}))
  show={sky:pack(stars,{at:3,velocity:3,colour:3,physics:3,flight:4}),bay:pack(ripples,{at:3,colour:3,cue:3})}
 }
 return {sky:ribbon(show.sky,8),bay:ribbon(show.bay,1)}
}

export function bridgeSalute(scene,night){
 const {sky,bay}=plumes()
 const uniforms={time:{value:0},night,sea:{value:sea},hush:{value:0}}
 function draw(name,geometry,vertexShader,fragmentShader,order){
  const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
   depthTest:true,depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true,
   toneMapped:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
   blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
  const m=new T.Mesh(geometry,material)
  m.name=name
  m.visible=false
  m.frustumCulled=false
  m.renderOrder=order
  scene.add(m)
  return m
 }
 const lit=draw('Paper stars',sky.g,streaks,sparks,29)
 const pool=draw('Bridge ripples',bay.g,surface,water,28)
 // Reduced motion holds one quiet arrangement of stars and reflections.
 // There is no strobing, launch or wink in that still.
 return function salute(seconds,reduced=false){
  lit.visible=pool.visible=seconds>=0&&seconds<duration
  uniforms.time.value=reduced?2.185:seconds
  uniforms.hush.value=reduced?1:0
  if(!lit.visible)return
  sky.reveal(uniforms.time.value)
  bay.reveal(uniforms.time.value)
  lit.visible=sky.g.instanceCount>0
  pool.visible=bay.g.instanceCount>0
 }
}
