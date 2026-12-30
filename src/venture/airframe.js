import * as T from 'three'
import {group,mat,tube,rod,patch,torus,box,oval} from '../ride/kit.js'
import {joint,plume,tau,PI,sin,cos,gold,gilt} from '../rival/shape.js'

const lack=mat(0x101324,.235,.41),rubber=mat(0x111222,.65)
const hot=mat(0xffc72d,.32,.49),bright=mat(0xffea94,.23,.55)
const steel=mat(0x465575,.3,.76)
const red=mat(0x991338,.57,.17)
const windowSky=new T.Color(0x4b8398),windowBase=new T.Color(0x101929),sky=new T.Color()
const fault=0x202c46,deep=0x101323,night=0x0a0c1c

function dollar(parent,size){
 const p=group(parent)
 p.scale.setScalar(size)
 rod(p,[0,0,-.139],[0,0,-.061],1,.989,hot,28)
 rod(p,[0,0,-.178],[0,0,-.121],.887,.895,lack,24)
 torus(p,[0,0,-.161],.928,.058,gilt,undefined,6,26)
 tube(p,[[-.359,.361,-.26],[-.116,.526,-.26],[.264,.454,-.26],[.346,.273,-.26],
   [.292,.124,-.26],[-.238,-.078,-.26],[-.351,-.274,-.26],[-.243,-.467,-.26],
   [.098,-.526,-.26],[.376,-.331,-.26]],.113,hot,7,23)
 rod(p,[0,-.742,-.226],[0,.738,-.226],.068,.068,gilt,8)
 return p
}

// Belly and engine cowling share one continuous hull. Its upper lip drops
// below the shoulders forward of the mast, leaving the cockpit open.
function hull(p){
 const sections=[
 // aft, half breadth, keel, widest point, deck
  [-1.654,.016,-.594,-.571,-.56],[-1.632,.239,-.659,-.551,-.471],
  [-1.571,.474,-.741,-.485,-.399],[-1.415,.73,-.84,-.405,-.29],
  [-1.171,.924,-.926,-.342,-.147],[-.915,1.043,-.978,-.281,-.07],
  [-.479,1.118,-.995,-.22,.016],[-.177,1.131,-.984,-.174,.121],
  [.04,1.126,-.94,-.141,.272],[.26,1.096,-.908,-.102,.546],
  [.513,1.027,-.825,-.056,.674],[.762,.963,-.713,.013,.674],
  [1,.871,-.592,.045,.597],[1.221,.699,-.435,.118,.537],
  [1.451,.471,-.234,.163,.434],[1.605,.244,.011,.203,.365],
  [1.667,.007,.209,.246,.268]
 ]
 function skin(a,row,mul=1){
   const [z,w,b,y,t]=row,c=cos(a),x=w*sin(a)*mul
   const power=Math.sign(c)*Math.abs(c)**.81
   const height=y+power*(c>=0?t-y:y-b)*mul
   return [x,height,z,c>.2?fault:c<-.6?night:deep]
 }
 patch(p,44,sections.length-1,(u,v)=>skin(u*tau,sections[Math.round(v*(sections.length-1))]),
   mat(0xffffff,.268,.46),true)
 for(const s of [-1,1]){
   const line=(a,r,m)=>tube(p,sections.map(row=>skin(s*a,row,1.009).slice(0,3)),r,m,8,36)
   line(1.401,.037,gold)
   line(1.564,.014,bright)
   line(2.31,.013,steel)
   // Faux air scoops beneath the coin and a flush, circular exhaust.
   const vent=group(p,[s*.973,.004,.605],[0,-s*1.842,.025])
   oval(vent,[0,.025,0],[.396,.386,.134],rubber,undefined,18,12)
   const badge=dollar(vent,.288)
   badge.position.set(0,.026,-.125)
   for(let j=0;j<3;j++)
     box(p,[s*(1.106-.012*j),-.282,.061+j*.094],[.044,.258,.049],.019,steel,[.34,0,0],1)
   const outlet=group(p,[s*.559,.151,1.061],[0,s*.619,.03])
   rod(outlet,[0,0,-.377],[0,0,.187],.27,.203,rubber,16)
   rod(outlet,[0,0,.073],[0,0,.201],.202,.202,steel,18)
   torus(outlet,[0,0,.206],.182,.026,gold,undefined,7,20)
   rod(outlet,[0,0,.19],[0,0,.214],.152,.152,night,16)
   torus(outlet,[0,0,.216],.126,.013,steel,undefined,6,14)
 }
 oval(p,[0,-.563,-1.656],[.048,.04,.043],gilt,undefined,12,8)
 // Wine leather and brushed brass under the pilot.
 box(p,[0,.262,-.001],[1.414,1.043,.394],.186,red,[.132,0,0],3)
 for(const s of [-1,1]){
   oval(p,[s*.623,.419,-.13],[.201,.41,.186],red,[.04,0,.18*s],16,11)
   tube(p,[[s*.786,.061,-.113],[s*.826,.42,-.104],[s*.72,.737,-.121],[s*.554,.802,-.07]],.018,gilt,6,12)
 }
 // Low wraparound deflector. Reflected sky turns toward the rolled edge.
 const point=(u,t)=>{
   const a=(u-.5)*1.598,c=cos(a),s=sin(a)
   const y=-.087-.344*c*c+t*(.203+.104*c)
   return [s*(1.098-.047*t),y,-.368-c*(1.211+.03*sin(PI*t)-.154*t),
     sky.copy(windowBase).lerp(windowSky,t*t)]
 }
 patch(p,38,7,point,mat(0xffffff,.18,.38),true)
 for(const t of [0,1])
   tube(p,Array.from({length:28},(_,i)=>point(i/27,t).slice(0,3)),t?.025:.041,t?gilt:gold,8,32)
 for(const side of [0,1]){
   tube(p,[point(side,0),point(side,1)],.029,gold,7,2)
 }
}

function skids(p){
 for(const s of [-1,1]){
   const x=s*1.037
   const a=[x,-1.233,-1.418],b=[x,-1.233,1.43]
   tube(p,[[x,-.974,-1.652],[x,-1.125,-1.609],a,[x,-1.233,-.84],[x,-1.233,.933],b],.065,lack,10,26)
   tube(p,[[x,-1.116,-1.608],[x,-.991,-1.651],[x,-.922,-1.648]],.071,gold,10,5)
   rod(p,[x,-1.233,1.191],b,.071,.071,gold,10)
   oval(p,b,[.069,.069,.055],rubber,undefined,10,7)
   for(const z of [-.923,.78]){
     const shoe=[x,-1.201,z]
     tube(p,[[s*.563,-.526,z*.81],[s*.843,-.795,z*.92],shoe],.064,steel,10,6)
     rod(p,[x,-1.231,z-.128],[x,-1.231,z+.128],.092,.092,gold,10)
     rod(p,[s*.803,-.803,z*.92],[x,-1.236,z],.05,.053,gold,8)
     rod(p,[s*.705,-.46,z*.41],shoe,.042,.042,steel,7)
   }
   rod(p,[x,-1.233,-.751],[x,-1.233,.615],.067,.067,rubber,12)
 }
}

function tail(p){
 const a=[0,.194,1.09],b=[0,.488,3.638]
 rod(p,a,b,.327,.107,lack,20)
 const band=(k,sec,m)=>{
  const at=t=>[0,.194+.294*t,1.09+2.548*t]
  const radius=t=>.334-.214*t
  rod(p,at(k),at(k+sec),radius(k),radius(k+sec),m,20)
 }
 band(.196,.025,gold);band(.4,.108,hot);band(.533,.019,bright);band(.774,.073,hot)
 for(const s of [-1,1]){
   tube(p,[[s*.312,.201,1.345],[s*.25,.321,2.351],[s*.111,.478,3.587]],.017,gilt,6,9)
   plume(p,[0,.425,3.078],[s*.967,.514,3.395],[.021*s,.008,.001],[0,0,1],.148,.051,deep,fault,10)
   box(p,[s*.901,.511,3.327],[.06,.105,.27],.027,hot,undefined,1)
 }
 plume(p,[0,.988,3.89],[0,1.517,4.478],[0,.128,-.06],[0,0,1],.328,.09,deep,fault,12)
 tube(p,[[0,.959,3.724],[0,1.162,3.854],[0,1.443,4.199],[0,1.51,4.47]],.039,gold,7,14)
 plume(p,[0,.134,4.024],[0,-.377,4.337],[0,.039,.025],[0,0,1],.242,.076,fault,deep,10)
 const duct=group(p,[0,.562,4.053],[0,PI/2,0])
 torus(duct,[0,0,0],.49,.101,lack,undefined,10,38)
 for(const s of [-1,1]){
  torus(duct,[0,0,s*.083],.499,.024,hot,undefined,7,36)
  rod(duct,[0,0,0],[0,0,.151*s],.078,.064,gold,12)
  for(const a of [0,2.0944,4.1888])
   rod(duct,[0,0,.082*s],[.414*cos(a),.414*sin(a),.053*s],.019,.032,steel,7)
 }
 const beacon=oval(p,[0,1.5,4.431],[.079,.077,.11],
   new T.MeshBasicMaterial({color:new T.Color(4,.02,.018)}),undefined,10,7)
 beacon.castShadow=false
 return duct
}

function lampBall(p){
 const fork=joint([0,-.87,-1.244],'Light cradle',p)
 for(const s of [-1,1]){
   rod(p,[s*.211,-.64,-1.139],[s*.225,-.87,-1.244],.041,.034,gold,7)
   rod(fork,[s*.18,0,0],[s*.26,0,0],.087,.079,steel,12)
 }
 oval(fork,[0,0,0],[.211,.222,.223],rubber,undefined,18,14)
 rod(fork,[0,0,-.051],[0,0,-.234],.19,.259,steel,24)
 torus(fork,[0,0,-.209],.24,.037,gold,undefined,8,24)
 const lamp=joint([0,0,-.275],'Searchlight',fork)
 const bulb=oval(fork,[0,0,-.231],[.219,.219,.044],
   new T.MeshBasicMaterial({color:new T.Color(3.71,2.62,.766)}),undefined,20,10)
 bulb.castShadow=false
 return {lamp,fork}
}

export function airframe(p) {
 hull(p)
 skids(p)
 const duct=tail(p)
 return {duct,...lampBall(p)}
}
