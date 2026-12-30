import * as T from 'three'

const ink=0x102d43,navy=0x174969,ivory=0xfff0d7,red=0xef341d,brass=0xffae24
const teak=0xab5e31,lip=0xffd883,soot=0x192331,light=0xffdf8d
const {sin,cos,PI}=Math

// Flat-painted facets. The cabin lights have their own batch so the whole
// interior can warm up with the bay, without touching any of the buffers.
function paint(){
 const xyz=[],rgb=[],index=[],color=new T.Color()
 function face(c,p){
  const first=xyz.length/3
  color.setHex(c)
  for(const [x,y,z] of p){
   xyz.push(x,y,z)
   rgb.push(color.r,color.g,color.b)
  }
  for(let i=2;i<p.length;i++)index.push(first,first+i-1,first+i)
 }
 function finish(name,material){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(index)
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,material)
  mesh.name=name
  return mesh
 }
 return {face,finish}
}

export function ferryCap(night={value:0}){
 const root=new T.Group(),boat=paint(),glow=paint()
 root.name='The Little Acqui-Hire'
 const {face}=boat
 // Each outline runs from the bow down the near side and back up the far side.
 function band(c,a,b){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   face(c,[a[i],a[j],b[j],b[i]])
  }
 }
 function solid(c,lo,hi){
  band(c,lo,hi)
  face(c,lo.slice().reverse())
  face(c,hi)
 }
 function box(c,x,y,z,w,h,d){
  const ring=t=>[[x-w/2,t,z+d/2],[x+w/2,t,z+d/2],[x+w/2,t,z-d/2],[x-w/2,t,z-d/2]]
  solid(c,ring(y-h/2),ring(y+h/2))
 }
 const circle=(x,y,z,r,n)=>Array.from({length:n},(_,i)=>[x+r*sin(2*PI*i/n),y,z+r*cos(2*PI*i/n)])
 function cap(c,x,y,z,r,h,r2=r,n=10){
  solid(c,circle(x,y,z,r,n),circle(x,y+h,z,r2,n))
 }
 const sides=[-1,1]
 // A red waterline and flared navy brim, with a round toe and clipped stern.
 const rim=[[-3.725,.055],[-3.32,1.06],[-2.57,1.58],[-1.53,1.775],[2.98,1.775],[3.58,1.47],[3.725,.93]]
 function section(y,length,width){
  const side=rim.map(([x,z])=>[x*length,y,z*width])
  return side.concat(side.slice().reverse().map(([x,y,z])=>[x,y,-z]))
 }
 let bottom=section(0,.82,.72)
 face(ink,bottom.slice().reverse())
 for(const [c,y,l,w] of [[ink,.18,.9,.82],[red,.4,.964,.92],[navy,1.02,1,1],[ivory,1.145,.995,.99]]){
  const top=section(y,l,w)
  band(c,bottom,top)
  bottom=top
 }
 face(teak,bottom)
 for(let i=-5;i<=6;i++)box(0xd38b4c,i*.5,1.15,0,.033,.016,2.96)
 // The familiar double brow of the big ferry, exaggerated like a tin toy.
 box(ivory,-.1,1.6,0,4.76,.92,2.27)
 box(ink,-.1,1.72,0,4.83,.56,2.34)
 box(red,-.1,2.08,0,5.08,.14,2.61)
 box(ivory,-.1,2.2,0,5.16,.13,2.68)
 box(ink,-1.23,2.61,0,2.12,.73,1.98)
 box(ivory,-1.23,3.015,0,2.54,.18,2.31)
 box(red,-1.23,3.16,0,2.26,.14,2.14)
 for(const d of sides){
  function panel(x,y,z,w,h){
   const u=d*w/2,v=h/2
   glow.face(light,[[x-u,y-v,d*z],[x+u,y-v,d*z],[x+u,y+v,d*z],[x-u,y+v,d*z]])
  }
  for(let i=-3;i<=3;i++)panel(-.1+i*.66,1.73,1.173,.48,.42)
  for(let i=-1;i<=1;i++)panel(-1.23+i*.67,2.62,.994,.51,.51)
  for(const [x,y,z] of [[-2.52,1.74,1.144],[2.31,1.74,1.144],[-2.31,2.64,.973],[-.15,2.64,.973]])
   box(ivory,x,y,d*z,.096,.61,.094)
  // Two gold speed lines on the hull, following the rake of the sides.
  for(const y of [.57,.76]){
   const z=t=>d*(1.775*(.92+.08*(t-.4)/.62)+.006)
   const stripe=[[-1.38,y,z(y)],[2.73,y,z(y)],[2.47,y+.087,z(y+.087)],[-1.38,y+.087,z(y+.087)]]
   face(lip,d===1?stripe:stripe.reverse())
  }
  const rail=d*1.55
  for(let i=-3;i<=4;i++)box(i%2?ivory:red,i*.72,1.418,rail,.082,.55,.084)
  box(ivory,.36,1.684,rail,5.88,.069,.077)
  box(ivory,.36,1.398,rail,5.88,.046,.054)
  // Quartered life ring on each rail. Hollow centre looks through to the cabin.
  const at=(a,r)=>[1.8+r*sin(a),1.473+r*cos(a),d*1.624]
  for(let i=0;i<16;i++){
   const a=i*PI/8,t=a+PI/8
   const strip=[at(a,.43),at(a,.245),at(t,.245),at(t,.43)]
   face(i%4<2?red:ivory,d>0?strip:strip.reverse())
  }
 }
 for(const d of sides){
  const x=d<0?-2.295:-.165
  for(let i=-1;i<=1;i++){
   const z=i*.61
   glow.face(light,[[x,2.4,z+d*.237],[x,2.4,z-d*.237],[x,2.86,z-d*.237],[x,2.86,z+d*.237]])
  }
 }
 // Candy-striped funnels with rolled lips and black throats.
 for(const x of [.55,1.69]){
  const h=x<1?1.39:1.04
  let y=2.26
  for(const [c,f] of [[red,.32],[ivory,.23],[red,.32],[ink,.13]]){
   cap(c,x,y,0,c===ink?.446:.38,h*f)
   y+=h*f
  }
  face(soot,circle(x,y+.008,0,.33,10))
 }
 // A brass ship's bell hangs just clear of the foredeck.
 box(ink,-2.62,1.754,0,.13,1.216,.143)
 box(brass,-2.915,2.397,0,.78,.11,.134)
 cap(ink,-3.12,2.17,0,.061,.2)
 cap(brass,-3.12,1.78,0,.27,.46,.119)
 cap(lip,-3.12,1.68,0,.365,.13,.257)
 cap(brass,-3.12,1.51,0,.098,.18)
 // A pennant with a swallowtail cutout reads from either bank.
 cap(ink,-1.16,3.2,0,.052,1.27,.052,6)
 cap(brass,-1.16,4.43,0,.11,.154,.086,8)
 const top=[-1.16,4.38,0],low=[-1.16,3.79,0],fold=[-.29,4.08,.11]
 for(const p of [[low,fold,top],[fold,[.24,4.19,.04],top],[low,[.24,3.67,.04],fold]]){
  face(red,p)
  face(red,p.slice().reverse())
 }
 const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.09})
 const bulbs=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 root.add(boat.finish('Painted hull and fittings',enamel),glow.finish('Cabin lights',bulbs))
 root.userData.update=()=>{
  const t=night.value
  bulbs.color.setRGB(.62+.52*t,.73+.24*t,.84-.14*t)
  enamel.emissive.setRGB(.008*t,.014*t,.024*t)
 }
 root.userData.update()
 return root
}
