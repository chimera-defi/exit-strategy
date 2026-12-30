import * as T from 'three'

const {PI,sin,cos}=Math
const sides=[-1,1]
const radius=.184,track=1.02,centres=[-3.37,-2.16,2.16,3.37]
const iron=0x202431,soot=0x101723,blue=0x394659,steel=0x8699a2
const nickel=0xc4d2cc,red=0x95222a,brass=0xc38331,cap=0xffcb65

// Combine painted castings into the fixed frame and a single repeating axle.
function foundry(){
 const p=[],n=[],c=[],tri=[],tint=new T.Color()
 function cast(g,paint,x,y,z){
  const first=p.length/3
  tint.setHex(paint)
  const {position,normal}=g.attributes
  for(let i=0;i<position.count;i++){
   p.push(x+position.getX(i),y+position.getY(i),z+position.getZ(i))
   n.push(normal.getX(i),normal.getY(i),normal.getZ(i))
   c.push(tint.r,tint.g,tint.b)
  }
  for(const i of g.index.array)tri.push(first+i)
 }
 function bar(color,x,y,z,w,h,d,angle=0){
  cast(new T.BoxGeometry(w,h,d).rotateZ(angle),color,x,y,z)
 }
 function pin(color,x,y,z,r,w,sides=8){
  cast(new T.CylinderGeometry(r,r,w,sides).rotateX(PI/2),color,x,y,z)
 }
 function finish(){
  const g=new T.BufferGeometry()
  for(const [name,data] of [['position',p],['normal',n],['color',c]])g.setAttribute(name,new T.Float32BufferAttribute(data,3))
  g.setIndex(tri)
  return g
 }
 return {cast,bar,pin,finish}
}

function wheelset(){
 const {cast,pin,bar,finish}=foundry()
 pin(iron,0,0,0,.039,2.32)
 for(const d of sides){
  // Turn the rim in three passes. Leave daylight between the spokes.
  const turn=(color,profile)=>{
   const curve=profile.map(([r,z])=>new T.Vector2(r,z))
   cast(new T.LatheGeometry(curve,24).rotateX(d*PI/2),color,0,0,d*track)
  }
  turn(steel,[[.146,-.053],[.179,-.053],[radius,-.046],[radius,.044]])
  turn(nickel,[[radius,.044],[.178,.054],[.164,.054]])
  turn(iron,[[.164,.054],[.143,.047],[.146,-.053]])
  for(let j=0;j<8;j++){
   const a=j*PI/4
   bar(red,.103*cos(a),.103*sin(a),d*track,.103,.026,.057,a)
  }
  pin(blue,0,0,d*track,.069,.113,12)
  pin(brass,0,0,d*1.082,.054,.024,12)
  // The key on the axle end makes the direction of roll readable.
  pin(brass,0,0,d*1.198,.044,.024,12)
  bar(cap,.014,0,d*1.213,.045,.013,.008)
 }
 return finish()
}

function chassis(){
 const {bar,pin,finish}=foundry()
 for(const d of sides){
  // Longitudinal sills, grip shank and a pair of opposed cable jaws.
  bar(iron,0,.427,d*.738,7.85,.128,.139)
  bar(blue,0,.357,d*.769,7.81,.024,.138)
  bar(iron,0,.275,d*.069,.234,.411,.052)
  bar(brass,0,.09,d*.055,.418,.061,.084)
  bar(soot,d*2.765,.38,0,.348,.176,1.792)
  pin(iron,d*2.765,.274,0,.069,2.29)
  bar(blue,d*2.765,.464,0,.616,.054,1.46)
  // End guards rake down and away from the floor.
  bar(iron,d*3.926,.194,0,.077,.098,1.865)
  for(const z of [-.84,-.42,0,.42,.84])
   bar(blue,d*3.794,.335,z,.369,.044,.054,-d*.847)
  for(const side of sides){
   const z=side*1.141
   // The equalizer rests on the journal boxes. A graduated stack of
   // spring leaves bows down to the bolster between the two wheels.
   bar(iron,d*2.765,.295,z,1.543,.048,.077)
   for(let j=0;j<3;j++)for(const a of sides){
    const w=.429-.078*j
    bar(j===0?steel:blue,d*2.765+a*w*.49,.184+.023*j+.087*w,z,w,.017,.087,a*.176)
   }
   for(const a of sides){
    bar(iron,d*2.765+a*.429,.279,z,.054,.105,.094)
    pin(brass,d*2.765+a*.429,.261,side*1.196,.024,.024)
   }
   bar(iron,d*2.765,.238,z,.127,.158,.096)
   bar(brass,d*2.765,.208,side*1.193,.079,.084,.013)
   bar(iron,d*2.765,.331,side*.995,.074,.054,.323)
  }
 }
 for(const x of centres)for(const d of sides){
  const z=d*1.141
  bar(blue,x,.232,z,.12,.166,.081)
  pin(iron,x,radius,z,.078,.099,12)
  for(const a of sides){
   pin(steel,x+a*.043,.291,d*1.188,.013,.018,6)
   // Keep the shoes just off the running surface.
   bar(iron,x+a*.224,.172,d*track,.047,.124,.081,-a*.101)
   bar(blue,x+a*.217,.262,d*1.09,.033,.108,.103,a*.146)
  }
 }
 return finish()
}

export function trucks(){
 const root=new T.Group()
 root.name='Union Line · running gear'
 const frame=new T.Mesh(chassis(),new T.MeshStandardMaterial({vertexColors:true,metalness:.37,roughness:.6}))
 frame.name='Grip, guards and suspension'
 const wheels=new T.InstancedMesh(wheelset(),new T.MeshStandardMaterial({vertexColors:true,metalness:.46,roughness:.32}),centres.length)
 wheels.name='Paired steel tyres'
 wheels.instanceMatrix.setUsage(T.DynamicDrawUsage)
 root.add(frame,wheels)
 const m=new T.Matrix4()
 // Allow one float32 rounding step each for the tyre and its rotation.
 const axleHeight=radius*(1+2**-22)
 function update(distance){
  m.makeRotationZ(-distance/radius)
  for(let i=0;i<centres.length;i++)wheels.setMatrixAt(i,m.setPosition(centres[i],axleHeight,0))
  wheels.instanceMatrix.needsUpdate=true
 }
 update(0)
 return {root,update}
}
