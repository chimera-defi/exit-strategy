import * as T from 'three'
import {forecast} from './memo.js'

const {min,max,sin,cos,abs}=Math
export function ease(x) {
  x=min(1,max(0,x))
  return x*x*x*(x*(x*6-15)+10)
}

const across=5,down=12,folds=4,step=across+1,unit=step*(down+1)
// Each panel has its own normals. The duplicate edge positions and print
// coordinates are evaluated from the same integer column on both sides.
export function makeSail(parent){
  const n=2*folds*unit
  const p=new T.BufferAttribute(new Float32Array(3*n),3).setUsage(T.DynamicDrawUsage)
  const uv=new T.BufferAttribute(new Float32Array(2*n),2),ids=[]
  const sections=folds*across
  for(let leaf=0;leaf<folds*2;leaf++){
    const side=leaf<folds?-1:1
    for(let row=0;row<=down;row++)for(let col=0;col<=across;col++){
      const i=leaf*unit+row*step+col
      const u=((leaf%folds)*across+col)/sections
      uv.setXY(i,.5+side*.5*u,row/down)
      if(row<down&&col<across){
        const b=i+1,c=i+step,d=c+1
        if(side===1)ids.push(i,c,b,b,c,d)
        else ids.push(i,b,c,b,d,c)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',p)
  geo.setAttribute('uv',uv)
  geo.setIndex(ids)
  const paper=new T.MeshStandardMaterial({map:forecast(),roughness:.88,side:T.DoubleSide})
  const page=new T.Mesh(geo,paper)
  page.castShadow=page.receiveShadow=true
  page.name='Quarterly forecast'
  parent.add(page)
  const x=new Float64Array(sections+1),y=new Float64Array(sections+1)
  function pose(clock,deploy,bank,speed){
    // Accordion with four parallel hinges on each side. Each small span
    // segment keeps its length even as it swings through the vertical.
    const lift=ease(deploy/.37)
    const open=ease((deploy-.23)/.77)
    const length=ease((deploy-.29)/.42)
    const pop=ease(deploy/.16)
    const flex=(.22+.78*min(1,abs(speed)/47))*open
    const bend=.046*flex*sin(clock*2.88)
    const extent=.683*pop/across
    const roll=-.28*bank*open,rx=cos(roll),ry=sin(roll)
    const alt=1.255+1.415*lift
    const rise=1.495*(1-open)+.048*open
    for(let j=0;j<sections;j++){
      const u=(j+.5)/sections
      const a=rise*(Math.floor(j/across)%2?-1:1)+open*(.047+.193*u*u)+bend*u
      x[j+1]=x[j]+cos(a)*extent
      y[j+1]=y[j]+sin(a)*extent
    }
    for(let side=-1;side<=1;side+=2){
      const offset=side<0?0:folds*unit
      for(let j=0;j<=sections;j++){
        const u=j/sections, edge=x[j]*side
        const lag=clock*17.53-u*4.2
        const wave=sin(clock*4.63-2.8*u+side*.41)
        const lead=-1.047+.904*u+.13*u*u
        const trail=.674+.62*u-.078*sin(u*4*Math.PI)
        const load=flex*u*u*(.077*wave+.039*bank*side)
        const tip=ease((u-.82)/.18)
        for(let r=0;r<=down;r++){
          const v=r/down
          const flutter=flex*v*v*u*(.04*sin(lag-5.8*v)+.023*sin(lag*.69+side-6.3*v))
          const curl=tip*v*v*(side===1?.147:.075)*open
          const bow=(1-u*.48)*(.337-.556*v+.459*v*(1-v))
          const dy=y[j]+load+flutter+curl+length*bow
          const z=.573+.201*v+length*(lead+(trail-lead)*v-.573-.201*v)-curl*.21
          const col=offset+Math.floor(j/across)*unit+j%across+step*r
          const X=rx*edge-ry*dy,Y=alt+rx*dy+ry*edge
          if(j<sections)p.setXYZ(col,X,Y,z)
          if(j&&j%across===0)p.setXYZ(col-unit+across,X,Y,z)
        }
      }
    }
    p.needsUpdate=true
    geo.computeVertexNormals()
    geo.computeBoundingBox()
    geo.computeBoundingSphere()
  }
  function eye(vector,sign,crease,row,col=0) {
    const k=(sign<0?0:folds)+crease
    return vector.fromBufferAttribute(p,k*unit+row*step+col)
  }
  return {pose,eye}
}
