import * as T from 'three'
import {prop,coal,paper,red} from '../art.js'

const orange=0xff681c,gold=0xffcb43,blue=0x165278,ice=0x99ecff
const {PI,sin,cos}=Math
const bend=9*PI,half=62+bend
// Distance along the water, with a circular return at either end.
// Local +Z points through the bow. Heading is tangent to the wake.
function track(d,p){
 d=(d%(2*half)+2*half)%(2*half)
 const s=d>=half?-1:1
 if(s<0)d-=half
 const angle=Math.max(0,d-62)/9
 p.x=-101+s*9*cos(angle)
 p.z=-60+s*(Math.min(62,d)-31+9*sin(angle))
 p.dx=-s*sin(angle)
 p.dz=s*cos(angle)
}

function launch(){
 const b=prop('Pilot launch')
 const stations=[[-5.65,1.98,0],[-4.5,2.24,0],[1.84,2.24,0],[4.15,1.675,.25],[6.62,.056,.714]]
 const p=(j,s,y)=>[stations[j][1]*s,y+stations[j][2],stations[j][0]]
 for(const [lo,hi,c] of [[-.67,.54,blue],[.54,1.4,orange],[1.4,1.61,coal]]){
  for(const s of [-1,1]){
   for(let j=0;j<4;j++){
    const wall=[p(j,s,lo),p(j+1,s,lo),p(j+1,s,hi),p(j,s,hi)]
    b.face(s>0?wall.reverse():wall,c)
    if(lo===1.4&&j>=2){
     b.rod(p(j,s,2.27),p(j+1,s,2.27),.062,paper,4)
     b.rod(p(j,s,hi),p(j,s,2.27),.063,paper,4)
    }
   }
   const end=s>0?4:0
   b.face([p(end,-s,lo),p(end,s,lo),p(end,s,hi),p(end,-s,hi)],c)
  }
 }
 for(let j=0;j<4;j++)b.face([p(j+1,-1,1.61),p(j+1,1,1.61),p(j,1,1.61),p(j,-1,1.61)],gold)
 b.box(0,2.123,-.047,3.588,1.051,4.768,paper)
 b.box(0,3.156,-.268,3.442,1.141,4.102,blue)
 for(const x of [-1.687,0,1.687])b.box(x,3.16,1.759,.147,1.18,.182,paper)
 b.box(0,3.77,-.32,3.895,.322,4.624,paper)
 b.box(0,3.958,-.32,2.776,.106,3.327,orange)
 b.cap(0,3.979,-1,.106,2.297,coal)
 b.cap(0,6.268,-1,.275,.409,gold)
 b.box(0,5.464,-1,2.038,.276,.322,paper)
 for(const s of [-1,1]){
  b.box(.876*s,1.107,-5.653,1.244,1.986,.752,coal)
  b.box(.876*s,1.926,-5.669,1.274,.261,.792,paper)
  for(const z of [-4,-2,0,2])b.rod([2.112*s,1.579,z],[2.566*s,.491,z],.234,coal,7)
  b.box(1.594*s,4.036,1.341,.364,.26,.367,s<0?red:0x15df99)
  b.box(1.729*s,3.152,-.139,.106,1.169,.168,paper)
 }
 return b.finish()
}

// Bend the ribbons along the previous 22 metres of the launch's path.
// Each small crest narrows and breaks into salt flecks as it recedes.
function foam(){
 const b=prop('Prop wash')
 function streak(x,d,width,splay,len,y,c){
  const u=x+splay
  b.face([[x-width,y,-d],[x+width,y,-d],[u+width*.48,y,-d-len],[u-width*.48,y,-d-len]],c)
 }
 for(const s of [-1,1]){
  for(let i=0;i<13;i++){
   const x=s*(2.001+.188*i)
   streak(x,i*1.592-.444,.419-i*.021,.331*s,1.917,.139,ice)
   streak(x+.227*s,i*1.616-.113,.213-i*.011,.337*s,1.193+.421*sin(i*7),.192,paper)
   if(i<10)streak(x+.877*s,i*1.6+.417,.124,.195*s,.724,.201,ice)
  }
  for(let i=0;i<10;i++){
   const d=5.614+i*1.516
   streak(s*(.868+.07*i),d,.844-.047*i,.256*s,1.664,.128,0x4abbd7)
   streak(s*(.843+.52*sin(i*9)),d,.473-.03*i,-.41*s,1.181,.175,paper)
  }
 }
 const wash=b.finish(),geometry=wash.children[0].geometry
 geometry.boundingSphere=new T.Sphere(new T.Vector3(-101,0,-60),49)
 const position=geometry.attributes.position
 position.setUsage(T.DynamicDrawUsage)
 const rest=position.array.slice(),sample={}
 return {wash,update(d){
  for(let i=0;i<rest.length;i+=3){
   const lag=rest[i+2],x=rest[i]+.101*sin(1.22*lag+d)
   track(d+lag,sample)
   position.setXYZ(i/3,sample.x+x*sample.dz,rest[i+1]+.016*sin(d+.53*lag),sample.z-x*sample.dx)
  }
  position.needsUpdate=true
 }}
}

export function pilot(root){
 const boat=launch(),{wash,update}=foam(),p={}
 root.add(boat,wash)
 return time=>{
  const d=time*half/14
  track(d,p)
  boat.position.set(p.x,.079*sin(time*3.1),p.z)
  boat.rotation.set(.033*sin(2.35*time)-.031,Math.atan2(p.dx,p.dz),-.127*p.dx*p.dx+.027*cos(2*time),'YXZ')
  update(d)
 }
}
