import * as T from 'three'
import {car,posts,windows} from './layout.js'

const {PI,sin,cos}=Math
const sides=[-1,1]
const red=0xad1523,scarlet=0xe13129,wine=0x5d101f
const oak=0xa84b1e,amber=0xdf8836,walnut=0x61270f,cream=0xffefbd
const gold=0xffc33e,glint=0xffec94,bronze=0xab5e1b,black=0x18202b
const jade=0x184345,slate=0x263542,glass=0x538786

// One painted batch, in coach coordinates. Keep the fittings faceted so the
// brass catches passing light in little bands rather than a single highlight.
function enamels(){
 const points=[],rgb=[],tri=[],tint=new T.Color()
 function face(c,p){
  const first=points.length/3
  tint.setHex(c)
  for(const a of p){
   points.push(...a)
   rgb.push(tint.r,tint.g,tint.b)
  }
  for(let i=2;i<p.length;i++)tri.push(first,first+i-1,first+i)
 }
 function join(c,a,b){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   face(c,[a[i],a[j],b[j],b[i]])
  }
  face(c,a.slice().reverse())
  face(c,b)
 }
 function box(c,x,y,z,w,h,d){
  const u=w/2,v=d/2
  const p=t=>[[x-u,t,z+v],[x+u,t,z+v],[x+u,t,z-v],[x-u,t,z-v]]
  join(c,p(y-h/2),p(y+h/2))
 }
 function rod(c,a,b,r,n=6,end=r){
  const dir=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
  const u=dir.clone().cross(Math.abs(dir.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
  const v=dir.clone().cross(u)
  function ring(at,radius){
   return Array.from({length:n},(_,i)=>{
    const angle=i*2*PI/n
    return new T.Vector3().fromArray(at).addScaledVector(u,radius*cos(angle)).addScaledVector(v,radius*sin(angle)).toArray()
   })
  }
  join(c,ring(a,r),ring(b,end))
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(tri)
  g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.12,roughness:.48}))
  m.name='Union Line · lacquer, walnut and leaf'
  return m
 }
 return {box,rod,face,finish}
}

function cabin({box}){
 box(black,0,.543,0,7.94,.104,2.38)
 box(walnut,0,car.deck-.087,0,8.04,.136,2.42)
 for(let i=-6;i<=6;i++)box(i%2?oak:0xbc5c25,0,car.deck-.012,i*.177,7.95,.024,.174)
 for(const d of sides){
  // A continuous clear fascia behind the two illustrated side signs.
  box(red,0,(car.sill+.54)/2,d*1.22,7.98,car.sill-.54,.118)
  box(wine,0,.592,d*1.233,8.05,.111,.134)
  box(gold,0,.679,d*1.265,8.04,.034,.077)
  box(cream,0,1.357,d*1.23,8.034,.066,.154)
  box(amber,0,car.sill-.019,d*1.211,8.046,.038,.19)
  box(walnut,0,1.335,d*1.147,7.93,.115,.049)
  box(wine,0,.449,d*1.162,8.19,.124,.293)
  box(black,0,.522,d*1.162,8.16,.038,.294)
  box(bronze,0,.492,d*1.294,8.18,.041,.028)
  for(const x of posts)box(black,x,.414,d*1.043,.11,.157,.127)
  // End aprons and sprung wooden buffers. The lamp mounts between the ribs.
  box(red,d*3.974,.981,0,.154,.878,2.438)
  box(cream,d*3.995,1.379,0,.15,.092,2.49)
  box(gold,d*4.054,.675,0,.032,.032,2.469)
  box(black,d*4.09,.499,0,.275,.167,2.21)
  box(walnut,d*4.188,.538,0,.134,.097,1.98)
  for(const z of [-1.12,-.72,.72,1.12]){
   box(wine,d*4.061,1,z,.026,.55,.084)
   box(gold,d*4.078,1,z,.014,.491,.021)
  }
  for(const x of sides){
   box(wine,x*3.958,1.013,d*1.222,.123,.619,.13)
   box(scarlet,x*3.945,1.013,d*1.293,.068,.608,.012)
  }
 }
}

function seating({box,rod}){
 for(const d of sides){
  // A common timber spine with a curved comb of slats on either side.
  const x=d*2.86
  box(walnut,x,1.211,0,1.91,.789,.123)
  box(amber,x,1.614,0,1.971,.064,.186)
  for(const s of sides){
   for(let j=0;j<5;j++)box(j%2?amber:oak,x,1.011,s*(.432+j*.109),1.95,.058,.103)
   for(let j=0;j<6;j++)box(j%2?0xc36323:amber,x,1.081+j*.091,s*(.35-j*.028),1.95,.083,.061)
   for(const a of [-.839,.839]){
    box(walnut,x+a,.929,s*.548,.079,.102,.828)
    box(black,x+a,.807,s*.771,.074,.238,.084)
    rod(bronze,[x+a,.94,s*.36],[x+a,1.604,s*.127],.047)
    box(walnut,x+a,.813,s*.163,.081,.271,.236)
   }
  }
 }
}

function trim({box,face,rod}){
 for(const d of sides){
  const side=(c,p)=>face(c,d===1?p:p.reverse())
  // Winged sunbursts on the four otherwise bare end panels.
  for(const a of sides){
   const x=a*3.188
   box(wine,x,1.015,d*1.282,1.336,.538,.015)
   box(scarlet,x,1.015,d*1.292,1.236,.445,.012)
   for(const s of sides){
    box(gold,x,1.015+s*.23,d*1.298,1.282,.022,.012)
    for(let i=0;i<3;i++)box(i===1?cream:gold,x+s*(.388-.035*i),1.099-i*.082,d*1.303,.35-i*.074,.036,.012)
   }
   for(const [c,r,z] of [[gold,.201,1.301],[jade,.167,1.304]]){
    const disk=Array.from({length:16},(_,i)=>[x+r*cos(PI*i/8),1.015+r*sin(PI*i/8),z*d])
    side(c,disk)
   }
   for(let i=0;i<8;i++){
    const p=(r,j)=>[x+r*cos(PI*(i+j)/4),1.015+r*sin(PI*(i+j)/4),d*1.308]
    side(i%2?cream:gold,[p(0,0),p(.063,-.5),p(.149,0),p(.063,.5)])
   }
  }
  for(const x of posts){
   box(walnut,x,2.32,d*1.173,.096,1.822,.122)
   box(amber,x,2.325,d*1.236,.076,1.783,.021)
   rod(gold,[x,1.422,d*1.28],[x,3.126,d*1.28],.028,8)
   for(const y of [1.476,2.942]){
    box(bronze,x,y,d*1.232,.119,.099,.156)
    box(glint,x,y+.047,d*1.23,.126,.024,.158)
   }
  }
  // Ivory fans below the eaves, traced in gold against dark cherry.
  for(let i=0;i<windows.length;i++){
   const x=windows[i]
   box(wine,x,3.105,d*1.199,posts[i+1]-posts[i]-.098,.237,.126)
   for(let j=0;j<12;j++){
    const p=(k,h)=>{
     const u=k/12,r=(posts[i+1]-posts[i])*.5-.057
     return [x+r*(2*u-1),2.88+.205*Math.sqrt(4*u*(1-u))+h,d*1.269]
    }
    const l=p(j,0),r=p(j+1,0)
    side(cream,[l,r,[r[0],3.218,r[2]],[l[0],3.218,l[2]]])
    side(gold,[p(j,-.034),p(j+1,-.034),r,l])
   }
   box(red,x,3.139,d*1.28,.071,.089,.028)
  }
 }
}

function controls({box,rod,face}){
 for(const d of sides){
  // Brass grip lever and ratcheted pedestal, visible through the end lights.
  const x=d*3.815
  box(black,x,.907,0,.148,.443,.402)
  box(bronze,x,1.161,0,.162,.129,.484)
  rod(black,[x,1.131,0],[d*3.565,1.566,0],.039)
  rod(oak,[d*3.565,1.566,-.165],[d*3.565,1.566,.165],.047,8)
  for(const s of sides)rod(gold,[d*3.565,1.566,s*.148],[d*3.565,1.566,s*.198],.051,8)
  // A polished gong at the left of the grip. Its pull follows the jamb.
  const z=d*.949
  rod(black,[x,1.374,z],[x,1.607,z],.081,8)
  rod(bronze,[x,1.549,z],[d*3.964,1.549,z],.122,12)
  rod(gold,[d*3.964,1.549,z],[d*4.038,1.549,z],.117,12,.052)
  rod(walnut,[d*3.846,1.571,d*1.082],[d*3.846,3.126,d*1.082],.017,5)
  box(walnut,d*3.952,3.112,0,.139,.233,2.356)
  box(cream,d*4.025,3.101,0,.047,.155,2.404)
  box(gold,d*4.054,3.04,0,.031,.023,2.382)
  // Half-sun transom closes the arc beneath the overhang.
  box(wine,d*3.959,3.242,0,.104,.119,2.376)
  for(let i=0;i<16;i++){
   const p=(j,r)=>[d*4.017,3.179+r*.217*sin(j*PI/16),-d*r*1.187*cos(j*PI/16)]
   face(i%2?gold:bronze,[p(0,0),p(i,1),p(i+1,1)])
  }
 }
}

function monitor({box,face}){
 // Sweep the clerestory and the long eaves separately. The short upper
 // barrel leaves room for the front and rear destination boards.
 function arch(length,rise,base,width,depth,c,lip){
  const half=length/2
  function at(i,x,h){
   const f=i/8
   return [x,base+rise*(1-f*f)+h,width*f]
  }
  for(let i=-8;i<8;i++){
   const j=i+1
   face(c,[at(i,-half,depth),at(j,-half,depth),at(j,half,depth),at(i,half,depth)])
   face(walnut,[at(i,-half,0),at(i,half,0),at(j,half,0),at(j,-half,0)])
   for(const d of sides){
    const x=half*d
    const end=[at(i,x,0),at(i,x,depth),at(j,x,depth),at(j,x,0)]
    face(lip,d===1?end:end.reverse())
   }
  }
  for(const d of sides)box(lip,0,base+depth/2,d*(width-.012),length,depth,.024)
 }
 arch(car.length,.144,car.ceiling,car.width/2,.095,slate,cream)
 for(const d of sides){
  box(wine,0,3.238,d*1.244,8.392,.103,.124)
  box(gold,0,3.254,d*1.297,8.42,.032,.025)
  box(black,0,3.552,d*.65,7.238,.251,.084)
  box(bronze,0,3.483,d*.694,7.264,.046,.069)
  for(let j=-6;j<=6;j++){
   const x=j*.548
   box(j%2?jade:glass,x,3.577,d*.701,.468,.129,.023)
   box(amber,x+.25,3.58,d*.714,.039,.174,.035)
   box(cream,x-.118,3.614,d*.719,.183,.017,.012)
  }
  box(wine,d*3.58,3.563,0,.1,.218,1.355)
  box(gold,0,3.671,d*.74,7.41,.039,.058)
 }
 arch(7.514,.169,3.657,.774,.084,jade,red)
}

export function coach(){
 const root=new T.Group(),b=enamels()
 root.name='Union Line 18'
 cabin(b)
 seating(b)
 trim(b)
 controls(b)
 monitor(b)
 root.add(b.finish())
 return root
}
