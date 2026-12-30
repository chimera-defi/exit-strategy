import * as T from 'three'
import {ease} from '../glider/sail.js'

const {cos,sin,PI,min,max}=Math
const sheet=0xfff0cc,white=0xfffcf4,gold=0xffb226
const creases=[.18,.39,.61,.82]
// Each livery has a different cut at its folded tip. These are the five
// profiles, from Dot's little round dot to Bee's backwards lightning bolt.
const cuts=[null,[.03,.095,.135,.074,.02],[.068,.17,.03,.175,.064],
 [.12,.14,.12,.08,.008],[.01,.04,.12,.184,.078],[.19,.03,.15,.02,.03]]

export function panels(parent,material,{index,coat,trim,ink},tips){
 const geom=new T.BufferGeometry(),sail=new T.Mesh(geom,material)
 sail.name='Fanfold'
 sail.castShadow=sail.receiveShadow=true
 parent.add(sail)
 const columns=[0,.052,.095,.18,.26,.335,.39,.424,.46,.575,.61,.683,.723,.791,.82,.836,.91,1]
 const rows=[0,.051,.081,.21,.38,.55,.72,.865,.93,.966,1]
 const tints=[],indices=[],corners=[]
 const dye=new T.Color()
 const wingTip=cuts[index]
 // Score the creases and ink both long edges. The large white field and
 // diagonal band keep the five planes legible against a moving sea.
 function swatch(u,v){
  if(v<.051)return ink
  if(v<.081)return trim
  if(v>.966)return ink
  if(v>.93)return gold
  if(u>.82)return v>.865?trim:coat
  if(u>.791)return ink
  if(u>.723)return white
  if(u>.683)return trim
  if(u<.095)return u<.052?ink:trim
  if(u>.39&&u<.46)return ink
  if(u>.46&&u<.61)return coat
  if(v>.865)return coat
  return u<.26||u>.61?sheet:white
 }
 // Leave duplicate normals along the embossed folds. Adjacent corners
 // sample precisely the same location, including the raised aileron.
 for(const side of [-1,1]){
  const offset=corners.length
  for(const u of columns)for(const v of rows)corners.push({side,u,v})
  for(let i=1;i<columns.length;i++)for(let j=1;j<rows.length;j++){
   const k=i*rows.length+j+offset
   const color=swatch((columns[i]+columns[i-1])*.5,(rows[j]+rows[j-1])*.5)
   dye.set(color)
   for(let q=0;q<4;q++)tints.push(dye.r,dye.g,dye.b)
   let f=tints.length/3-4
   if(side===1)indices.push(f,f+1,f+2,f,f+2,f+3)
   else indices.push(f,f+2,f+1,f,f+3,f+2)
   for(const a of [k-rows.length-1,k-rows.length,k,k-1]){
    const corner=corners[a]
    ;(corner.copy??=[]).push(f++)
   }
  }
 }
 const coords=new T.BufferAttribute(new Float32Array(tints.length),3).setUsage(T.DynamicDrawUsage)
 geom.setAttribute('position',coords)
 geom.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 geom.setIndex(indices)
 geom.boundingSphere=new T.Sphere(new T.Vector3(0,1.21,.2),2.02)
 const x=new Float64Array(columns.length),y=new Float64Array(columns.length)
 // The root first rises out of the side of the bottle. Then alternating
 // mountain and valley folds unwrap toward each wingtip.
 return (amount,bank,speed,time)=>{
  sail.visible=amount>0
  if(!sail.visible){
   tips[0].set(-.295,1.158,.512)
   tips[1].set(.295,1.158,.512)
   return
  }
  const unfold=ease(amount),raise=ease(2.84*amount),base=.295+.114*raise
  const load=min(1,speed/55),breath=.015*sin(7*time+index)*load
  for(const side of [-1,1]){
   let fold=0
   x[0]=base
   y[0]=1.158+.047*raise
   for(let i=1;i<columns.length;i++){
    const u=columns[i],l=columns[i-1],du=(u-l)*1.311*raise
    if(l===creases[fold])fold++
    const turn=(1-ease(amount*1.35-.083*fold))*(fold%2?-1.31:1.26)
    const flex=(.068+breath-.057*side*bank+(fold===4?.315:0))*unfold
    const a=turn+flex+(fold%2?-.078:.078)
    x[i]=x[i-1]+cos(a)*du
    y[i]=y[i-1]+sin(a)*du
   }
   for(let i=0;i<columns.length;i++){
    const u=columns[i],f=ease((u-.82)/.18)
    const reach=unfold*ease(u/.35)
    const first=.34-.66*reach+.47*u*u*unfold
    const last=.413+.135*reach+.262*u*u*unfold
    for(let j=0;j<rows.length;j++){
     const v=rows[j],t=min(3,Math.floor(v*4))
     const cut=wingTip[t]+(wingTip[t+1]-wingTip[t])*(v*4-t)
     const utrim=side*bank*max(0,(v-.72)/.28)*reach
     const bow=.109*sin(PI*v)-.049*v+.017*sin(PI*v*2)
     const height=y[i]+bow*reach-.109*utrim+.018*sin(time*11.7+index+5*u)*reach*v*load
     const z=first+(last-first)*v+.132*(1-unfold)*u
     const row=(side===1?columns.length:0)+i
     const extension=side*(x[i]+cut*f*unfold)
     if(u===1&&v===.72)tips[side===1?1:0].set(extension,height,z)
     for(const id of corners[row*rows.length+j].copy)coords.setXYZ(id,extension,height,z)
    }
   }
  }
  coords.needsUpdate=true
  geom.computeVertexNormals()
 }
}
