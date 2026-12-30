import * as T from 'three'
import {generator} from './course.js'
import {prop,TAU} from './art.js'

function tree(b,x,y,z,rng,h,autumn){
 b.cap(x,y,z,.39,h,0x634331,8,.19)
 const palette=autumn?[0x673248,0xb8512c,0xe8892f,0xffc254,0xe46f2f]:[0x183f38,0x256549,0x549236,0x96b94a,0x72a830]
 const leaves=generator(Math.floor((x+120)*1791-z*21))
 for(let j=0;j<7;j++){
  const a=j*2.39,d=j?1.01+rng()*1.39:0,r=1.32+rng()*1.26
  const sx=x+d*Math.cos(a),sz=z+d*Math.sin(a),sy=y+h+(j?.1+rng()*1.74:2.48)
  const arm=[x+(sx-x)*.74,sy-1.52,z+(sz-z)*.74]
  b.rod([x,y+h*.49,z],arm,.122,0x69402c)
  b.rod(arm,[sx,sy,sz],.089,0x775345)
  const bands=[[-.91,.31],[-.44,.89],[.17,1.02],[.64,.73],[.89,.38]]
  const rows=bands.map(([height,radius])=>Array.from({length:8},(_,i)=>{
   const u=TAU*(i+height*.36)/8,dist=r*radius*(.79+.41*leaves())
   return [sx+Math.sin(u)*dist,sy+r*(height+.28*leaves()),sz+Math.cos(u)*dist]
  }))
  for(let k=0;k<8;k++){
   const l=(k+1)%8
   for(let i=0;i<4;i++){
    const p=rows[i],q=rows[i+1],col=palette[i+(leaves()<.32?1:0)]
    b.face([p[k],p[l],q[l],q[k]],col,0,null,.76+.34*leaves())
   }
   b.face([rows[4][k],rows[4][l],[sx,sy+r*1.14,sz]],palette[3])
   b.face([rows[0][l],rows[0][k],[sx,sy-.84*r,sz]],palette[0])
   for(let j=0;j<3;j++){
    const [xx,yy,zz]=rows[j+1][k],a=leaves()*TAU
    const l=.14+leaves()*.22
    const p=[xx+Math.sin(a)*l,yy+.31,zz+Math.cos(a)*l]
    const q=[xx-Math.cos(a)*l,yy-.21,zz+Math.sin(a)*l]
    b.face([p,q,[xx-.03,yy+.09,zz]],palette[j+1],0,null,1.28)
    b.face([q,p,[xx+.21,yy-.11,zz]],palette[j+2])
   }
  }
 }
}

export function groves(scene){
 const rows=[[],[],[],[]],form=new T.Object3D()
 const add=(x,y,z,rng)=>{
  const length=(3.79+2.9*rng())/5.31
  const side=rng()<.21?2:0
  const a=rng(),k=side+(a>.5?1:0)
  const width=.77+rng()*.46
  // Leave the same stream of random numbers for the lamps and flower beds.
  for(let i=0;i<17;i++)rng()
  form.position.set(x,y,z)
  form.rotation.y=a*TAU
  form.scale.set(width,length,width)
  form.updateMatrix()
  rows[k].push({x,z,mat:form.matrix.clone()})
 }
 function set(b,n){
  const m=b.finish().children[0]
  const meshes=new T.InstancedMesh(m.geometry,m.material,n)
  meshes.name='Avenue canopy'
  meshes.frustumCulled=false
  meshes.castShadow=meshes.receiveShadow=true
  meshes.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(meshes)
  return meshes
 }
 function plant(){
  const species=rows.map((items,id)=>{
   const b=prop('Sycamore'),small=prop('Tree in the distance'),fall=id>1
   tree(b,0,0,0,generator(5729+81*id),5.31,fall)
   small.cap(0,0,0,.33,5.24,0x6d4836,4,.146)
   for(const [x,z,r] of [[-1.11,.81,2.24],[1.26,.53,2.61],[0,-1.34,2.91]]){
    small.cap(x,4.52,z,.31,1.98,fall?0x843738:0x255349,5,r)
    small.cap(x,6.51,z,r,r*.79,fall?0xe8912b:0x789036,5,r*.46)
   }
   const near=set(b,items.length),far=set(small,items.length)
   far.castShadow=false
   return {items,near,far}
  })
  return (g,above)=>{
   for(const {items,near,far} of species){
    let n=0,f=0
    for(const {x,z,mat} of items){
     const ds=g.lead.s+z
     const d=(g.lead.x-x)**2+ds**2+above**2
     if(d<79*79&&(g.free||ds<24))near.setMatrixAt(n++,mat)
     else if(d<422*422&&(g.free||ds<136))far.setMatrixAt(f++,mat)
    }
    near.count=n;far.count=f
    near.visible=!!n;far.visible=!!f
    near.instanceMatrix.needsUpdate=!!n
    far.instanceMatrix.needsUpdate=!!f
   }
  }
 }
 return {add,plant}
}
