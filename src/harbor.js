import * as T from 'three'
import {waterfront} from './waterfront.js'
import {END,SEA,ground,generator,clamp,DECK,ferryX} from './course.js'
import {V,prop,red,paper,steel,brass,coal,place,radial,billboard,blob} from './art.js'

export function headlands(scene,rnd){
 for(let layer=1;layer<5;layer++){
  const n=530,xyz=[],rgb=[],idx=[]
  const z=-END-600-layer*228
  const c=new T.Color([0x476d7b,0x71879a,0x9a9fae,0xbfb3b3,0xcebec0][layer])
  const glow=new T.Color(0xe6bf9a)
  for(let i=0;i<=n;i++){
   const x=(i/n-.5)*3180
   const h=12+layer*28+Math.sin(x*.014+layer*3)*13+Math.cos(x*.023+layer)*7+
    Math.cos(x*.005)*24+Math.sin(x*.056+layer*5)*3+Math.sin(x*.113)*2+rnd()*3
   const tone=c.clone().lerp(glow,clamp(.65-Math.abs(x+225+layer*80)/608))
   const low=tone.clone().lerp(glow,.18)
   xyz.push(x,SEA-4,z,x,SEA+Math.max(3,h),z)
   rgb.push(low.r,low.g,low.b,tone.r,tone.g,tone.b)
   const k=i*2
   if(i<n)idx.push(k,k+2,k+1,k+1,k+2,k+3)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(idx)
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false}))
  m.name='Marin ridge '+layer
  scene.add(m)
 }
}
function dock(){
 const b=prop('Pier Nine')
 const y=ground(END),z=-END
 const wood=0x87523b,post=0x51352d
 for(const f of [-1,1]){
  const a=f*33
  b.box(a,y-.93,z+1.6,45,1.58,3.8,wood)
  b.box(f*65,y-1.42,z+36,92,2.4,62,0x77523e)
  b.box(a,y-.051,z+2,45,.15,4,0xc2834c)
  for(let i=0;i<10;i++)b.box(a,y+.04,z+.1+i*.422,45,.046,.387,i%2?0xa8663c:0xb87743)
  for(let i=0;i<17;i++){
   const x=f*(11.22+i*2.7)
   b.cap(x,y-3,z+.26,.25,3.66,post,8,.27)
   b.cap(x,y+.66,z+.26,.26,.07,0xc59057)
   for(let j=0;j<3;j++)b.cap(x,y+.26+j*.071,z+.26,.29,.05,paper,9)
   if(i<16)b.rod([x,y+.32,z+.26],[x+f*2.7,y+.32,z+.26],.064,0x9b7d61)
   if(i%3===0){
    b.cap(x,y,z+1.36,.34,.68,coal)
    b.cap(x,y+.66,z+1.36,.435,.22,0xf29921)
   }
  }
  for(const k of [14.4,18,24.3,36.2]){
   const x=k*f
   b.box(x,y+.11,z+10,1.52,.23,1.59,steel)
   b.cap(x,y+.1,z+10,.641,1.31,0xb04123,12)
   for(const h of [.32,.88,1.35])b.cap(x,y+h,z+10,.673,.118,0xf2bd46,12)
  }
  const u=35*f
  for(const dx of [-3,3])for(const dz of [0,5]){
   b.rod([u+dx,y,z+11+dz],[u+dx*.42,y+8,z+13+dz*.4],.37,0x15656a)
  }
  b.box(u,y+8,z+14,6,1.27,5,0xe18b35)
  b.box(u+1.2,y+9.66,z+14,2.6,2.3,3,steel)
  b.box(u+1.2,y+9.85,z+14,2.7,1.36,3.05,0x63abb6)
  const end=[u-f*4,y+22,z-13]
  for(const dx of [-1,1]){
   b.rod([u+dx,y+9,z+13],[end[0]+dx*.36,end[1],end[2]],.19,brass)
   b.rod([u+dx,y+12.6,z+16],[end[0]+dx*.36,end[1],end[2]],.114,red)
   b.rod([u+dx,y+9,z+17],[u+dx,y+12.6,z+16],.21,brass)
  }
  b.rod(end,[end[0],y+7,z-13],.044,coal)
  b.box(end[0],y+6,z-13,1.14,1.33,.58,brass)
  for(let i=0;i<9;i++){
   const p=i/9,q=(i+1)/9
   b.rod([u+p*(end[0]-u)+.96,y+9+p*13,z+13-26*p],[u+q*(end[0]-u)-.86,y+12.6+q*9.4,z+16-29*q],.084,red)
  }
 }
 return b.finish()
}
function sailboat(sail){
 const b=prop('Sloop')
 for(const f of [-1,1]){
  const quad=[[-4.8,.82,0],[-2.91,.56,f*.99],[2.12,.46,f*1.12],[4.18,.72,f*.66]]
  for(let i=0;i<3;i++){
   const a=quad[i],c=quad[i+1]
   const pts=[a,c,[c[0]*.91,-.22,c[2]*.74],[a[0]*.91,-.22,a[2]*.74]]
   b.face(f>0?pts.reverse():pts,paper);b.rod(a,c,.086,steel)
  }
  b.rod([0,8.35,0],[2.8,.54,f*.94],.028,steel)
 }
 b.box(.6,.64,0,3.6,.72,1.6,paper)
 b.box(.8,.96,0,2.86,.34,1.61,steel)
 b.cap(0,.84,0,.052,8.67,steel)
 const colors=[sail,paper,paper,red,paper,sail]
 for(const f of [-1,1]){
  const width=f===1?3.73:-3.41
  for(let j=0;j<6;j++){
   const point=(k,m)=>[width*k*m,9.3-7.75*k,.53*Math.sin(m*Math.PI)*k]
   for(let u=0;u<4;u++){
    const a=point(j/6,u/4),b1=point(j/6,(u+1)/4)
    const c=point((j+1)/6,u/4),d=point((j+1)/6,(u+1)/4)
    const pts=[a,b1,d,c]
    b.face(pts,colors[j]);b.face([...pts].reverse(),colors[j])
   }
  }
 }
 return b.finish()
}
function buoy(){
 const b=prop('Buoy')
 b.cap(0,-.47,0,.88,.86,0xc52c0e,14,.77)
 b.cap(0,.32,0,.91,.15,coal,14)
 b.cap(0,.47,0,.76,.62,red,14,.36)
 b.cap(0,.91,0,.41,.42,paper,12,.23)
 b.cap(0,1.32,0,.2,1.76,red)
 b.cap(0,3.02,0,.34,.21,steel)
 b.cap(0,3.21,0,.215,.34,0xffcd39)
 b.cap(0,3.54,0,.35,.15,steel)
 return b.finish()
}
function birds(scene){
 const count=21,xyz=new Float32Array(count*6*3),geo=new T.BufferGeometry()
 const pos=new T.BufferAttribute(xyz,3)
 geo.setAttribute('position',pos)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x433d43,side:T.DoubleSide}))
 mesh.frustumCulled=false;scene.add(mesh)
 return t=>{
  for(let i=0;i<count;i++){
   const f=t*.15+i,g=i%3
   const x=Math.cos(f+g)*44+Math.sin(i)*17
   const y=SEA+9+g*1.8+Math.sin(f*2.5)*3
   const z=-END-49-8*(i%9)+Math.sin(f)*6
   const flap=Math.sin(i+t*(5+g))
   for(let j=0;j<2;j++){
    const k=i*6+j*3,sign=j?1:-1
    pos.setXYZ(k,x,y,z)
    pos.setXYZ(k+1,x+sign*.99,y+flap*.39,z+.067)
    pos.setXYZ(k+2,x+sign*.28,y+.089,z+.44)
   }
  }
  pos.needsUpdate=true
 }
}
export function piers(scene){
 const updateQuay=waterfront(scene)
 const base=dock();scene.add(base)
 const boats=[0xe45520,0xf8c640,0x12bda0,0x5476a3,0xbb3430,0xffd747].map((c,i)=>{
  const o=sailboat(c)
  scene.add(o);o.scale.setScalar(1+(i%3)*.51)
  return o
 })
 const gulls=birds(scene)
 const post=buoy(),shine=radial(0xff9f28,.86)
 const buoys=[]
 for(const f of [-1,1])for(let i=0;i<4;i++){
  const m=post.clone()
  m.add(billboard(shine,0,3.41,0,1.8))
  place(scene,m,f*(19.5+5*i),SEA,-END-15-i*15)
  buoys.push(m)
 }
 return function update(time,s){
  base.visible=s>END-542
  updateQuay(time,s)
  for(const [i,b] of boats.entries()){
   const t=i*.62+time*.4
   b.position.set((i%2?1:-1)*(57+28*i+23*Math.sin(t*.12)),SEA+.19*Math.sin(t*2.8),-END-92-31*(i%4))
   b.rotation.set(.061*Math.cos(t*2.8),i*.25-.75,.028*Math.sin(t))
  }
  for(const [i,b] of buoys.entries()){
   b.position.y=SEA+.144*Math.sin(i+time*1.14)
   b.rotation.z=.116*Math.sin(i+time*1.36)
  }
  shine.opacity=.14+.74*Math.max(0,Math.cos(time*3))**5
  gulls(time)
 }
}
