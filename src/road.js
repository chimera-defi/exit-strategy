import {grain} from './grain.js'
import * as T from 'three'
import tarBump from '../art/road_damaged_clean_nor_gl_1k.jpg'
import tarArm from '../art/road_damaged_clean_arm_1k.jpg'
import {ground,slope,END,clamp,generator,RAMP,mix} from './course.js'
import {V,texture,prop,faceSign,quad,place,brass,steel,red,coal,paper} from './art.js'
import {detail} from './detail.js'
import {strip} from './markers.js'
import {peninsula,silhouette} from './horizon.js'
import {createBlock} from './city/index.js'
import {roadside} from './roadside.js'

function asphalt(rnd){
 const t=texture(1024,2048,(p,w,h)=>{
  const raw=p.createImageData(w,h)
  grain(raw.data,w,h,rnd)
  p.putImageData(raw,0,0)
  p.save();p.scale(w/19.4,32);p.translate(9.7,0)
  const rect=(x,y,a,b,c)=>{p.fillStyle=c;p.fillRect(x-a/2,y,a,b)}
  for(const d of [-1,1]){
   rect(.165*d,8,.118,48,'#ecae48')
   rect(8.83*d,8,.09,48,'#dcdfd9')
   rect(6.96*d,8,.09,48,'#deddd4')
   for(let j=0;j<7;j++){
    rect(3.43*d,10+j*6.66,.116,2.52,'#e2dedd')
    rect(7.97*d,10+j*6.66,2,.1,'#c7c7bc')
   }
   for(let j=0;j<16;j++)rect(.3*d,8+3*j,.14,.12,'#ffc635')
   for(let i=0;i<2;i++){
    const x=d*(2.15+i*3.6),a=51
    p.fillStyle='#deded3'
    p.beginPath()
    p.moveTo(x,a);p.lineTo(x+.68,a+1.6);p.lineTo(x+.16,a+1.3)
    p.lineTo(x+.16,a+3.4);p.lineTo(x-.16,a+3.4);p.lineTo(x-.16,a+1.3);p.lineTo(x-.68,a+1.6);p.fill()
   }
  }
  for(const y of [4.1,57.4]){
   for(let n=-9;n<10;n++)rect(n*.97,y,.45,2.42,'#e1dfd5')
   rect(0,y<8?6.96:56.73,18.75,.29,'#e1ddc7')
  }
  for(let j=0;j<46;j++){
   let x=rnd()*19-9.5,y=rnd()*64
   p.lineWidth=.016+rnd()*.022;p.strokeStyle='rgba(12,21,32,.69)'
   p.beginPath();p.moveTo(x,y)
   for(let k=0;k<8;k++){x+=rnd()*.46-.23;y+=rnd()*.44;p.lineTo(x,y)}
   p.stroke()
  }
  for(let i=0;i<90;i++){
   const x=rnd()*17-8.5,y=rnd()*57
   p.strokeStyle='rgba(18,18,17,.115)';p.lineWidth=.075+rnd()*.19
   p.beginPath();p.moveTo(x,y);p.bezierCurveTo(x+.26,y+1,x+rnd()*2-1,y+4,x+.38,y+7);p.stroke()
  }
  for(let i=0;i<4;i++){
   const x=(i%2?1:-1)*[5,2.8,7.85,4.92][i],y=6+i*15
   for(const [a,c] of [[.428,'#22242c'],[.382,'#9b948b'],[.341,'#30343a']]){
    p.fillStyle=c;p.beginPath();p.ellipse(x,y,a,a,0,0,7);p.fill()
   }
   for(let t=-2;t<=2;t++)rect(x+t*.1,y-.24,.035,.48,'#777675')
  }
  p.restore()
  const img=p.getImageData(0,0,w,h)
  for(let i=0;i<img.data.length;i+=4){
   if(img.data[i]<132)continue
   const d=(rnd()-.5)*33-(rnd()<.052?110:0)
   for(let c=0;c<3;c++)img.data[i+c]+=d
  }
  p.putImageData(img,0,0)
 })
 t.wrapT=T.RepeatWrapping;t.anisotropy=8
 return t
}
function roadway(scene,rng){
 const map=asphalt(rng)
 function bitumen(url){
  const t=new T.TextureLoader().load(url)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2.4,8);t.anisotropy=4
  return t
 }
 const mat=new T.MeshStandardMaterial({map,normalMap:bitumen(tarBump),normalScale:new T.Vector2(.55,.55),
  roughnessMap:bitumen(tarArm),roughness:.76,metalness:.05,envMapIntensity:.36})
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', `
   #include <map_fragment>
   float line = smoothstep(.239,.52,diffuseColor.r);
   float path = abs(vMapUv.x-.5)*2.;
   diffuseColor.rgb *= mix(.66,1.22,line)*mix(1.,.58,smoothstep(.72,1.,path));
  `)
 }
 const xyz=[],uv=[],tri=[]
 for(let s=-16;s<=END;s++){
  const y=ground(s),n=xyz.length/3
  xyz.push(-9.7,y,-s,9.7,y,-s)
  uv.push(0,s/64,1,s/64)
  if(s<END)tri.push(n,n+1,n+2,n+1,n+3,n+2)
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(tri);geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 const lane=new T.Mesh(geo,mat)
 lane.receiveShadow=true
 scene.add(lane)
 return lane
}
function sidewalk(side,start,rng){
 const p=prop('Cast concrete')
 for(let j=8;j<56;j+=2){
  const s=start+j,x=11.4*side,sidewalk=0xbcb4a8
  const top=(xx,ds)=>[xx,ground(s+ds)+.16,-s-ds]
  const f=rng()
  p.face([top(x-1.7,0),top(x+1.7,0),top(x+1.7,2),top(x-1.7,2)],sidewalk,0,null,.76+f*.23)
  for(let k=0;k<2;k++){
   const z=s+k,y=ground(z),a=9.7*side
   const c=(s%22<5)?0xca5133:0xaea49a
   const pts=[[a,y-.25,-z],[a,y+.16,-z],[a,ground(z+1)+.16,-z-1],[a,ground(z+1)-.25,-z-1]]
   p.face(side===1?pts:pts.reverse(),c)
   p.face([top(a-.125,k),top(a+.125,k),top(a+.125,k+1),top(a-.125,k+1)].map(([x,y,z])=>[x,y+.01,z]),c)
  }
  p.box(x,ground(s)+.165,-s,3.35,.006,.02,0x514f50)
 }
 const cross=start+64
 p.box(side*31.7,ground(cross)-.19,-cross,44,.37,16,0x626671)
 for(const a of [-1,1]){
  p.box(side*31.7,ground(cross),-cross+a*.16,43.7,.009,.12,0xe29d3b)
  for(let k=1;k<=8;k++)p.box(side*13.4,ground(cross)-.003,-cross+a*k*.91,2.5,.015,.335,paper)
 }
 if(cross%320===0){
  for(const a of [-1,1]){
   p.box(side*21,ground(cross)+.012,-cross+1.03*a,42,.038,.15,steel)
   p.box(side*21,ground(cross)+.035,-cross+1.02*a,42,.025,.05,0xeccba3)
  }
 }
 return p.finish()
}
export function kicker(r){
 const b=prop(r.final?'Shipping ramp':'Launch ramp')
 const x=r.x,h=r.rise,s=r.s,z=-s,d=r.run,y=ground(s),w=r.w/2
 const at=(xx,l,dh=0)=>[x+xx,ground(s-l*d)+h*(1-l)+dh,z+l*d]
 for(let i=0;i<d;i++){
  const a=i/d,c=(i+1)/d
  b.face([at(-w,c),at(w,c),at(w,a),at(-w,a)],i%2?0x344351:0x263645)
  for(const f of [-1,1]){
   const u=at(w*f,a),v=at(w*f,c)
   const q=[u,v,at(w*f,c,-h*(1-c)),at(w*f,a,-h*(1-a))]
   b.face(f>0?q:q.reverse(),brass)
   b.rod(at(w*f,a,.07),at(w*f,c,.07),.085,i%2?0xf9bb27:coal,6)
  }
 }
 b.box(x,y+h/2,z,w*2,h,.12,0xe88816)
 const obj=b.finish(),{lights,timer}=strip(r,at,w)
 obj.add(lights)
 return {obj,timer}
}
export function makeRoad(scene,props){
 const rng=generator(8291)
 const lane=roadway(scene,rng)
 roadside(scene)
 peninsula(scene)
 const pieces=[],sides=[],frontage=[],outlines=[]
 for(const r of RAMP){
  const {obj,timer}=kicker(r);scene.add(obj)
  pieces.push([obj,r.s,timer])
 }
 for(let index=0;index<=16;index++){
  const start=64*index+8
  const name=index<4?'painted':index<9?'mission':index<13?'financial':'wharf'
  const root=new T.Group()
  root.name=name+' '+index
  for(const side of [-1,1]){
   root.add(sidewalk(side,start-8,rng))
   const style=(side===1&&index===0)?'mission':name
   const w=createBlock({index,side,start,end:start+48,ground,style,seed:802})
   root.add(w)
   frontage.push({index,side,start,style,face:w})
  }
  const corner=props(index,name,rng)
  root.add(corner)
  scene.add(root)
  sides.push(root)
  outlines.push(silhouette(scene,frontage.at(-1).face,frontage.at(-2).face))
 }
 const update=(s,far=220,free=false,above=0,x=0,time=0)=>{
  const back=free?far:18
  const range=above>14?712:441
  for(let i=0;i<sides.length;i++){
   const d=i*64+32-s
   const near=Math.hypot(d,above,x)<(free?Math.min(far,132):151)
   sides[i].visible=near&&d+32+back>0&&d<far+32
   outlines[i].visible=!sides[i].visible&&d<range&&(free?d>-range:d>-51)
  }
  for(const {index,face,start,side} of frontage)if(sides[index].visible)detail(face,Math.hypot(start+24-s,above,x-side*14))
  for(const [o,z,timer] of pieces){o.visible=z>s-back&&z<s+far;timer.value=time}
 }
 return {update,lane,frontage}
}
