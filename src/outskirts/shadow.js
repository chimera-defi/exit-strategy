import * as T from 'three'

// One directional depth chart for the entire hillside, independent of the
// rider's small dynamic shadow camera. Sun rays converge on the y=0 map at
// x+37*y/33, s-48*y/33. One texel covers 0.875m, one level covers 1m.
const W=2048,texel=7/8,originX=-896,originS=-619
const {floor,ceil,min,max}=Math

function cast(h,u,v,z,i,j,k){
 const x=u[i],y=v[i],d=z[i]
 const ax=u[j]-x,ay=v[j]-y,bx=u[k]-x,by=v[k]-y
 const area=ax*by-bx*ay
 if(area<=.004)return
 const x0=max(0,ceil(min(x,u[j],u[k]))),x1=min(W-1,floor(max(x,u[j],u[k])))
 const y0=max(0,ceil(min(y,v[j],v[k]))),y1=min(W-1,floor(max(y,v[j],v[k])))
 if(x1<x0||y1<y0)return
 const za=(z[j]-d)/area,zb=(z[k]-d)/area
 if((x1-x0)*(y1-y0)<175){
  for(let b=y0;b<=y1;b++){
   let a=(x0-x)*by-(b-y)*bx,c=(b-y)*ax-(x0-x)*ay
   for(let n=b*W+x0,r=b*W+x1;n<=r;n++,a+=by,c-=ay){
    if(a>=0&&c>=0&&a+c<=area){
     const t=d+a*za+c*zb
     if(t>h[n])h[n]=min(255,t)
    }
   }
  }
  return
 }
 // Cover the long faces of towers and sloping terrain one span at a time.
 // Solve the three edge inequalities at the centre of every scan line.
 const m=by-ay,da=ay?ax/ay:0,db=by?bx/by:0,dc=m?(bx-ax)/m:0
 const dz=by*za-ay*zb,dy=ax*zb-bx*za
 for(let r=y0;r<=y1;r++){
  const p=x+(r-y)*da,q=x+(r-y)*db,c=u[j]+(r-v[j])*dc
  let l=x0,e=x1
  if(ay>0)e=min(e,floor(p))
  if(ay<0)l=max(l,ceil(p))
  if(by>0)l=max(l,ceil(q))
  if(by<0)e=min(e,floor(q))
  if(m>0)e=min(e,floor(c))
  if(m<0)l=max(l,ceil(c))
  let t=d+(l-x)*dz+(r-y)*dy
  for(let j=r*W+l,end=r*W+e;j<=end;j++,t+=dz){
   if(t>h[j])h[j]=min(255,t)
  }
 }
}
function draw(h,mesh,memory){
 if(!mesh.isMesh||mesh.isInstancedMesh||mesh.userData.moving)return
 const g=mesh.geometry,p=g.attributes.position
 if(p.count>memory.size){
  memory.size=p.count
  memory.u=new Float32Array(p.count)
  memory.v=new Float32Array(p.count)
  memory.z=new Float32Array(p.count)
 }
 const {u,v,z}=memory,q=new T.Vector3()
 const matrix=mesh.matrixWorld
 const simple=matrix.equals(identity)&&!p.isInterleavedBufferAttribute
 for(let n=0;n<p.count;n++){
  let x,y,s
  if(simple){
   x=p.array[3*n];y=p.array[3*n+1];s=-p.array[3*n+2]
  }else{
   q.fromBufferAttribute(p,n).applyMatrix4(matrix)
   x=q.x;y=q.y;s=-q.z
  }
  u[n]=(x+y*37/33-originX)/texel-.5
  v[n]=(s-y*48/33-originS)/texel-.5
  z[n]=y+92.5
 }
 const a=g.index?.array
 if(a)for(let n=0;n<a.length;n+=3)cast(h,u,v,z,a[n],a[n+1],a[n+2])
 else for(let n=0;n<p.count;n+=3)cast(h,u,v,z,n,n+1,n+2)
}
const identity=new T.Matrix4()
export function lateLight(){
 const h=new Uint8Array(W*W)
 const map=new T.DataTexture(h,W,W,T.RedFormat)
 map.name='Evening almanac'
 function project(scene,group){
  const memory={size:0}
  group.updateWorldMatrix(true,true)
  group.traverse(o=>draw(h,o,memory))
  for(const block of scene.children){
   if(block.name!=='Distant blocks'&&block.name!=='Bay skyline')continue
   block.updateWorldMatrix(true,true)
   block.traverse(o=>draw(h,o,memory))
  }
  map.needsUpdate=true
 }
 return {project,map}
}

export const dusk=`
 uniform sampler2D sundial;
 varying vec3 hillside;
 float sunAt(vec2 uv,float z){
  return smoothstep(1.22,2.38,texture2D(sundial,uv).r*255.-92.-z);
 }
 float shelter(){
  vec2 groundPlane=vec2(hillside.x,-hillside.z)+hillside.y*vec2(37.,-48.)/33.;
  vec2 at=(groundPlane+vec2(896.,619.))/.875;
  vec2 f=fract(at-.5),p=floor(at-.5)+.5;
  float a=sunAt(p/2048.,hillside.y);
  float b=sunAt((p+vec2(1.,0.))/2048.,hillside.y);
  float c=sunAt((p+vec2(0.,1.))/2048.,hillside.y);
  float d=sunAt((p+vec2(1.))/2048.,hillside.y);
  vec2 edge=min(at,2048.-at);
  return smoothstep(0.,38.,min(edge.x,edge.y))*mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
 }`

export function sunlight(shader,map){
 shader.uniforms.sundial={value:map}
 shader.vertexShader='varying vec3 hillside;\n'+shader.vertexShader.replace(
  '#include <project_vertex>',`#include <project_vertex>
   vec4 hillVertex=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    hillVertex=instanceMatrix*hillVertex;
   #endif
   hillside=(modelMatrix*hillVertex).xyz;`)
 shader.fragmentShader=dusk+'\n'+shader.fragmentShader.replace(
  '#include <fog_fragment>','gl_FragColor.rgb*=1.-shelter()*vec3(.31,.248,.17);\n#include <fog_fragment>')
}
