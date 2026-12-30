import * as T from 'three'
import {dusk} from './shadow.js'
import {skylineAtlas} from './litho.js'

const {min,floor}=Math

// All tints, panes, streets and roof tiles share one atlas. Each sector
// has one indexed draw, with its street-facing shadows baked at construction.
export function finish(mapLight){
 const map=skylineAtlas()
 return new T.ShaderMaterial({
  uniforms:{sundial:{value:mapLight},paper:{value:map}},toneMapped:false,
  vertexShader:`
   attribute vec3 tint;
   varying vec3 hillside;
   varying vec3 pigment;
   varying vec2 mark;
   varying float mist;
   varying vec3 air;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    hillside=p.xyz;
    vec3 dir=p.xyz-cameraPosition;
    float d=length(dir);
    float warmth=smoothstep(.25,1.,dot(normalize(dir),normalize(vec3(-.44, .14, -.84))));
    air=mix(vec3(.69,.777,.844),vec3(1.,.817,.669),warmth);
    mist=1.-exp(-.00087*max(0.,d-70.)-.00000198*d*d);
    mark=uv;
    pigment=tint;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:dusk+`
   uniform sampler2D paper;
   varying vec3 pigment;
   varying vec2 mark;
   varying float mist;
   varying vec3 air;
   void main(){
    vec3 painted=texture2D(paper,mark).rgb*pigment;
    painted*=1.-shelter()*vec3(.337,.264,.17);
    gl_FragColor=vec4(mix(painted,air,mist),1.);
   }`
 })
}
export function batch(name,material){
 const xyz=[],tint=[],index=[],uv=[]
 const U=[0,1,1,0],V=[0,0,1,1]
 // Coordinates are east, height, metres downhill.
 function plane(p,tone,sheet=0,value=1){
  const n=xyz.length/3,cols=sheet%8,rows=floor(sheet/8)
  const R=(tone>>16)&255,G=(tone>>8)&255,B=tone&255
  for(let i=0;i<p.length;i++){
   const v=p[i],k=(v[3]??1)*value
   xyz.push(v[0],v[1],-v[2])
   tint.push(min(255,R*k),min(255,G*k),min(255,B*k))
   uv.push((cols+(sheet?.022+.956*U[i]:.5))/8,1-(rows+(sheet?.978-.956*V[i]:.5))/5)
  }
  index.push(n,n+1,n+2)
  if(p.length===4)index.push(n,n+2,n+3)
 }
 function slab(x,y,s,w,d,col,tile=0,grade=0){
  const l=x-w*.5,r=x+w*.5,a=s-d*.5,b=s+d*.5
  plane([[l,y+grade*d*.5,a],[r,y+grade*d*.5,a],[r,y-grade*d*.5,b],[l,y-grade*d*.5,b]],col,tile)
 }
 // Walls and roof share their silhouette but have separate UVs and lighting.
 function block(x,y,s,w,h,d,c,wall=0,roof=0,cap=c){
  const l=x-w*.5,r=x+w*.5,a=s-d*.5,b=s+d*.5,top=y+h
  const bottom=wall?.769:.848
  const p=[l,top,a],q=[r,top,a],u=[r,top,b],v=[l,top,b]
  const j=[l,y,a,bottom],k=[r,y,a,bottom],m=[r,y,b,bottom],n=[l,y,b,bottom]
  plane([j,k,q,p],c,wall,.876)
  plane([k,m,u,q],c,wall,.701)
  plane([m,n,v,u],c,wall,1.08)
  plane([n,j,p,v],c,wall,1.015)
  plane([p,q,u,v],cap,roof,1.063)
 }
 function finish(parent){
  if(!index.length)return
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('tint',new T.Uint8BufferAttribute(tint,3,true))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index)
  geo.computeBoundingSphere()
  const m=new T.Mesh(geo,material)
  m.name=name
  parent.add(m)
  return m
 }
 return {plane,block,slab,finish}
}
