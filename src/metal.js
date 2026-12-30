import {TAU} from './art.js'

const {cos,sin,PI}=Math

// Build latitude rings with a single vertex at each pole. Alternating
// copper sheets catch the light even at a distance.
export function globe(b,x,y,z,rx,ry,rz,c,n=12,bands=7,hemisphere=false){
 const lo=hemisphere?0:-PI/2,step=(PI/2-lo)/bands
 const point=(i,j)=>{
  const a=i*TAU/n,h=lo+j*step
  return [x+rx*sin(a)*cos(h),y+ry*sin(h),z+rz*cos(a)*cos(h)]
 }
 for(let i=0;i<n;i++)for(let j=0;j<bands;j++){
  const color=Array.isArray(c)?c[i%c.length]:c
  const p=point(i,j),q=point(i+1,j),u=point(i+1,j+1),v=point(i,j+1)
  if(j===0&&!hemisphere)b.face([p,u,v],color)
  else if(j===bands-1)b.face([p,q,u],color)
  else b.face([p,q,u,v],color)
 }
}
export function disc(b,x,y,z,r,depth,c,n=24,span=TAU){
 const p=(j,d)=>[x+r*cos(j*span/n),y+r*sin(j*span/n),d]
 const a=z-depth*.5,t=z+depth*.5
 for(let j=0;j<n;j++){
  b.face([[x,y,t],p(j,t),p(j+1,t)],c)
  b.face([[x,y,a],p(j+1,a),p(j,a)],c)
  b.face([p(j,a),p(j+1,a),p(j+1,t),p(j,t)],c)
 }
}
export function arc(b,path,n,r,c,k=6){
 let last=path(0)
 for(let i=1;i<=n;i++){
  const next=path(i/n)
  b.rod(last,next,r,c,k)
  last=next
 }
}
export function dial(b,x,y,z,r,n,reach,width,metal,tip=metal){
 for(let j=0;j<n;j++){
  const a=TAU*j/n
  const h=j%4?reach*.57:reach,d=r-.5*h
  b.box(x+sin(a)*d,y+cos(a)*d,z,width,h,width,j%4?metal:tip,0,-a)
 }
}
