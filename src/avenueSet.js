// Meshes that exist only for Series B: its ramps, props and the three cars to catch.
import * as T from 'three'
import {ground} from './course.js'
import {kicker} from './road.js'
import {objects} from './objects.js'
import {createCableCar} from './cablecar/index.js'
import {car as layout} from './cablecar/layout.js'
import {AVENUE_TRACK,CARS,REACH,ROOF,avenueCourse,carX,DEPTH} from './avenue.js'

// The same cable slot continues across the blocks. One visible slice of
// one mesh, so the grooves, polished steel and lamps cost one draw.
function cableWay(root,x0){
 const xyz=[],colors=[],ink=new T.Color()
 const first=66,last=992
 function strip(x,w,z,end,lift,color){
  const low=ground(z)+lift,high=ground(end)+lift
  xyz.push(x-w,low,-z, x+w,low,-z, x+w,high,-end, x+w,high,-end, x-w,high,-end, x-w,low,-z)
  ink.setHex(color)
  for(let i=0;i<6;i++)colors.push(ink.r,ink.g,ink.b)
 }
 for(let z=first;z<last;z++){
  for(const sign of [-1,1]){
   const x=x0+sign*1.24
   strip(x,.134,z,z+1,.022,0x122039)
   strip(x+sign*.055,.044,z,z+1,.034,0x9abbd3)
   strip(x+sign*.097,.017,z,z+1,.039,0xe2fbff)
   if(z%8===0)strip(x+sign*.23,.071,z,z+.69,.038,0x40faff)
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const rail=new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
 rail.name='Market Street cable rails'
 root.add(rail)
 // Six triangles per rail and an extra pair of lights every eight metres.
 const start=z=>36*(z-first)+12*(Math.ceil(z/8)-Math.ceil(first/8))
 return (s,far)=>{
  const lo=start(Math.min(last,Math.max(first,Math.floor(s-25))))
  const hi=start(Math.min(last,Math.max(first,Math.ceil(s+far))))
  geom.setDrawRange(lo,hi-lo)
 }
}
export function avenueSet(scene,night){
 const root=new T.Group()
 root.name='Series B'
 scene.add(root)
 const props=objects(root,avenueCourse(),night),rails=cableWay(root,AVENUE_TRACK.x0)
 const ramps=AVENUE_TRACK.ramps.map(r=>{
  const {obj,timer}=kicker(r);root.add(obj)
  return {obj,timer,s:r.s}
 })
 const glow=new T.MeshBasicMaterial({color:0x61ffcb,toneMapped:false})
 const deck=new T.BoxGeometry(REACH*2,.14,DEPTH)
 const canopy=new T.MeshStandardMaterial({color:0x684039,roughness:.7})
 const cars=CARS.map(s=>{
  const car=createCableCar(night),mount=new T.Group()
  // Stretched so the cars stand end to end: the whole roof the judge accepts is drawn.
  // Fit the arched coach under a flat roof rack covering the scored area.
  car.root.scale.set((REACH*2-.18)/layout.length,(ROOF-.14)/3.91,DEPTH/layout.width)
  const rack=new T.Mesh(deck,canopy)
  rack.position.y=ROOF-.07
  mount.add(car.root,rack)
  // A lit hem along the roof shows where the wheels can go.
  for(const z of [-1.55,1.55]){
   const rail=new T.Mesh(new T.BoxGeometry(REACH*2,.055,.115),glow)
   rail.position.set(0,ROOF+.004,z)
   mount.add(rail)
  }
  mount.position.set(carX(0),ground(s),-s)
  root.add(mount)
  return {car,mount}
 })
 return {
  root,
  update(g,time,far){
   const s=g.lead.s
   props(g,time,far);rails(s,far)
   for(const r of ramps){r.obj.visible=r.s>s-20&&r.s<s+far;r.timer.value=time}
   const x=carX(g.time)
   for(const [i,{car,mount}] of cars.entries()){
    mount.visible=CARS[i]-s<far+80
    mount.position.x=x
    car.update(time+i,x-AVENUE_TRACK.x0,1)
   }
  }
 }
}
