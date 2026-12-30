import * as T from 'three'
import {TAU,prop,place,texture,steel,coal,paper,brass} from '../art.js'
import {disc,arc,globe} from '../metal.js'

export {TAU,prop,place,disc,arc,globe,steel,coal,paper,brass}
export const sides=[-1,1]
export const gold=0xffc42c
const {cos,sin,PI}=Math

// Two porcelain signs share the same face and read correctly in both
// directions. In a pile-up, the camera can pass the counter going uphill.
function sign([title,bg,fg,trim]){
 const map=texture(768,192,(c,w,h)=>{
  const brass='#ffe485'
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  const sheen=c.createLinearGradient(0,0,0,h)
  sheen.addColorStop(0,'#fff6b537');sheen.addColorStop(.37,'#ffffff00')
  sheen.addColorStop(.88,'#180c220e');sheen.addColorStop(1,'#180c2250')
  c.fillStyle=sheen;c.fillRect(0,0,w,h)
  c.lineWidth=5;c.strokeStyle=fg;c.strokeRect(8,8,w-16,h-16)
  for(const x of [25,w-25])for(const y of [26,96,166]){
   c.fillStyle=brass
   c.fillRect(x-5,y-6,10,12)
  }
  c.save()
  c.font='italic 900 144px Barlow,Impact,"Arial Black","Liberation Sans",sans-serif'
  c.textAlign='center';c.textBaseline='alphabetic'
  const m=c.measureText(title)
  const a=m.actualBoundingBoxAscent||110,d=m.actualBoundingBoxDescent||2
  const x=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)*.5||0
  c.translate(w*.5-2,h*.5-4)
  c.scale((w-91)/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight||m.width),124/(a+d))
  c.fillStyle=trim;c.fillText(title,x+3,(a-d)*.5+7)
  c.fillStyle=fg;c.fillText(title,x,(a-d)*.5)
  c.restore()
 })
 const geom=new T.BufferGeometry(),p=[],uv=[],tri=[]
 for(const f of sides){
  const k=p.length/3
  for(const v of [-1,1])for(const u of [-1,1]){
   p.push(f*u*1.07,.551+.268*v,f*.581)
   uv.push((u+1)*.5,(v+1)*.5)
  }
  tri.push(k,k+1,k+3,k,k+3,k+2)
 }
 geom.setIndex(tri)
 geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const panel=new T.Mesh(geom,new T.MeshBasicMaterial({map,toneMapped:false}))
 panel.name=title
 return panel
}

// Handcarts ride on two real axles. The colours and cut of the counter
// identify each stall even from behind. Facing +Z, tabletop y=.902.
export function carriage(b,paint,edge){
 b.box(0,.201,0,2.214,.111,1.078,steel)
 b.box(0,.54,0,2.25,.618,1.105,paint)
 b.box(0,.219,0,2.297,.071,1.152,edge)
 b.box(0,.857,0,2.389,.09,1.249,edge)
 b.box(0,.796,0,2.318,.049,1.148,steel)
 for(const x of [-1,1]){
  b.box(x*1.106,.546,0,.052,.57,1.153,edge)
  for(const z of [-1,1]){
   const u=x*.836
   disc(b,u,.161,z*.529,.161,.129,coal,12)
   disc(b,u,.161,z*.605,.097,.038,edge,10)
   disc(b,u,.161,z*.631,.042,.027,steel,8)
   b.box(x*1.109,.554,z*.574,.053,.492,.043,brass)
  }
 }
}
export function canopy(b,x,y,w,d,n,c1,c2,slope=0){
 const span=w/n
 for(let j=0;j<n;j++){
  const u=x+(j-(n-1)*.5)*span,ink=j%2?c2:c1,v=y+(u-x)*slope
  b.box(u,v,0,span+.001,.053,d,ink,0,Math.atan(slope))
  for(const f of sides)b.box(u,v-.07,f*(d*.5-.028),span+.001,.146,.044,ink,0,Math.atan(slope))
 }
}
// The street builder takes triangles and quads. Form a shallow ridge
// inside each paper silhouette so both faces catch the light as it turns.
export function fold(node,points,ink,lift){
 const middle=[0,0,lift]
 for(const p of points)for(let k=0;k<3;k++)middle[k]+=p[k]/points.length
 for(let i=0;i<points.length;i++){
  node.face([middle,points[i],points[(i+1)%points.length]],ink)
 }
}
export function post(b,x,z,h,color=brass){
 b.cap(x,.896,z,.036,h-.896,color,6)
 b.cap(x,.91,z,.059,.093,steel,7)
}
export function medallion(b,x,y,z,r,base,eye){
 disc(b,x,y,z,r,.067,base,12)
 for(const f of sides)disc(b,x+f*r*.321,y+r*.091,z+.048,r*.1,.024,eye,6)
 arc(b,t=>[x+r*.434*cos(PI*(1.15+.7*t)),y+r*.4*sin(PI*(1.15+.7*t)),z+.068],5,.012,eye,4)
}

const pantry=new Map()
export function cart(style,recipe){
 let stock=pantry.get(style)
 if(!stock){
  const [name,,,,base,trim,make]=recipe
  const booth=prop(name+' stand'),act=prop(name+' • live')
  carriage(booth,base,trim)
  const move=make(booth,act)
  const frame=booth.finish()
  const puppet=act.finish()
  if(act.lit){
   const light=new T.MeshBasicMaterial({name:'Firelight',vertexColors:true,toneMapped:false})
   for(const mesh of puppet.children){
    mesh.material=light
    mesh.castShadow=mesh.receiveShadow=false
   }
  }
  frame.add(sign(recipe),puppet)
  stock={frame,move}
  pantry.set(style,stock)
 }
 const root=stock.frame.clone(),model=root.children.at(-1)
 function play(t){stock.move(model,t)}
 play(0)
 return {root,play}
}
