import * as T from 'three'
import {group,mat,patch,tube,rod,disc,torus,oval,box} from '../ride/kit.js'
import {PI,abs,sin,cos,tau,smooth,plume,joint,gold,gilt,pearl,frost,ink} from './shape.js'

const navy=mat(0x151f38,.75), vermilion=mat(0xc42028,.65)
const ankle=mat(0xffaf1c,.58), fold=mat(0xe98a13,.65)
const dial=mat(0x0b2433,.23,.36)
const deep=new T.Color(0x0e1831), cool=new T.Color(0x344c73)
const coat=mat(0xffffff,.75)

function puff(t) {
  const ch=Math.min(1,t/.98)*4
  const soft=sin(PI*(ch%1))**.61
  const flat=sin(PI*t)**.63
  return [.181+.082*flat+.017*soft,.157+.082*flat+.019*soft,
    .015-.029*t,soft]
}
export function waistcoat(body){
  // Dark down vest over a stiff collar and a narrow claret tie.
  const dye=new T.Color()
  patch(body,40,52,(u,v)=>{
    const [x,z,c,soft]=puff(v)
    dye.copy(deep).lerp(cool,soft*(.61+.28*v))
    return [x*sin(tau*u),.6*v,c+z*cos(tau*u),dye]
  },coat)
  oval(body,[0,.022,.004],[.214,.111,.197],navy)
  oval(body,[0,.556,-.01],[.212,.077,.182],navy)
  oval(body,[0,.631,-.014],[.186,.168,.184],mat(frost,.78),undefined,28,16)
  for(const s of [-1,1]) {
    const points=[]
    for(let i=0;i<32;i++){
      const t=i/31,[x,z,c]=puff(t)
      const width=.013+.137*smooth((t-.495)*2)
      const front=xx=>c-z*Math.sqrt(Math.max(0,1-(xx/x)**2))
      points.push([s*width,t*.6,front(width)-.003])
    }
    tube(body,points,.009,ink,6,38)
    patch(body,9,26,(u,v)=>{
      const [x,z,c]=puff(v)
      const w=u*(.016+.137*smooth((v-.495)*2))
      return [s*w,.6*v,c-z*Math.sqrt(1-(w/x)**2)-.004]
    },mat(0xd0e4f6,.74),s>0)
    // Gold teeth rise from the waist to the lower point of the V.
    for(let i=0;i<12;i++){
      const t=.019+i*.039,[,z,c]=puff(t)
      rod(body,[s*.004,.6*t,c-z-.008],[s*.012,.6*t,c-z-.008],.004,.004,gold,5)
    }
    // Starched collar folds lit from opposite sides.
    patch(body,8,7,(u,v)=>{
      const w=.026+.147*u+.037*v*(1-u)
      const height=.617-.025*u-v*(.163-.108*u)
      return [s*w,height,-.208+.066*u-.064*v+.072*u*u]
    },pearl,s<0)
    // Dark piping at the hem of the vest.
    tube(body,Array.from({length:15},(_,j)=>{
      const a=s*PI*j/14
      return [.203*sin(a),.009,.014+.18*cos(a)]
    }),.009,ink,6,16)
  }
  const knot=joint([0,.563,-.244],'Dividend',body)
  oval(knot,[0,-.017,0],[.052,.049,.037],vermilion)
  patch(knot,14,13,(u,v)=>{
    const y=-.288+.274*v
    const width=Math.min(.043-.019*v,.24*v+.002)
    return [width*sin(tau*u),y,.013*cos(tau*u)-.035*(1-v)]
  },vermilion)
  for(let i=0;i<3;i++){
    const y=-.104-.052*i,z=-.032-.0065*i
    rod(knot,[-.021,y-.011,z],[.021,y+.011,z+.0028],.004,.004,gilt,7)
  }
  // Bank pin with a small upward price graph.
  const pin=group(body,[-.139,.399,-.228],[-.04,.45,-.08])
  box(pin,[0,0,0],[.124,.068,.017],.009,gold)
  box(pin,[0,0,-.008],[.109,.054,.009],.004,dial,undefined,1)
  tube(pin,[[-.04,.012,-.015],[-.007,-.009,-.015],[.011,.004,-.015],[.045,-.018,-.015]],.004,gilt,6,9)
  return knot
}

function watch(wing,s){
  // The bevel on the bezel catches a moving line of light as the wing turns.
  const wrist=group(wing,[s*.145,.01,-.017],[.28,-s*.33,-s*.09])
  for(let i=0;i<18;i++){
    const t=i*tau/18
    box(wrist,[0,.098*cos(t),.086*sin(t)],[.079,.024,.036],.005,
      i%3===0?gilt:gold,[t,0,0],1)
  }
  const face=group(wrist,[s*.001,.028,-.096],[.25,-s*.125,.15])
  const part=(z,r,m)=>disc(face,[0,0,z],r,m,[0,PI,0],30)
  rod(face,[0,0,0],[0,0,-.025],.068,.071,gold,28)
  part(-.026,.061,dial)
  torus(face,[0,0,-.026],.064,.008,gold,undefined,6,30)
  torus(face,[0,0,-.03],.056,.002,gilt,undefined,5,24)
  for(let i=0;i<12;i++){
    const t=i*tau/12
    rod(face,[sin(t)*.04,cos(t)*.04,-.029],[sin(t)*.05,cos(t)*.05,-.029],
      i%3?.0019:.003,.0019,gilt,5)
  }
  rod(face,[0,0,-.032],[-.03,.024,-.032],.003,.002,gilt,6)
  rod(face,[0,0,-.033],[.022,.013,-.033],.004,.002,gilt,6)
  rod(face,[0,0,-.035],[.007,-.047,-.035],.002,.0016,0xff3d23,6)
  oval(face,[0,0,-.038],[.007,.007,.004],gilt,undefined,8,5)
}

export function wing(body,s) {
  const shoulder=joint([s*.208,.485,-.014],s<0?'Bid':'Ask',body)
  const blue=0xb7c9df, slate=0x657593
  oval(shoulder,[s*.09,.01,.004],[.184,.13,.122],mat(frost,.78))
  oval(shoulder,[s*.147,.021,.026],[.16,.116,.108],mat(blue,.78))
  for(let i=0;i<3;i++){
    plume(shoulder,[s*.033,.064-.041*i,.033],[s*(.25-i*.008),-.011-.036*i,.104],
      [0,.003,.035],[0,1,0],.053,.032,frost,blue)
  }
  if(s<0)watch(shoulder,s)
  const wrist=joint([s*.202,-.003,.006],'Aileron',shoulder)
  oval(wrist,[s*.105,.014,.006],[.159,.094,.08],mat(blue,.78))
  const fan=joint([s*.093,.013,.012],'Primaries',wrist)
  // Wide outer primaries, two rows of coverts and the pale terminal mirrors.
  for(let i=0;i<6;i++){
    const v=i/5,extent=.345+.084*sin(v*PI)-.134*v
    const start=[s*.014,.067-.13*v,.021]
    const end=[s*extent,.173-.463*v,.028+.066*v]
    plume(fan,start,end,[.055*s,-.028,.018],[0,1,0],.071,.041,ink,i===5?slate:pearl)
  }
  for(const dir of [-1,1])for(let i=0;i<6;i++){
    const v=i/5, extent=.178+.093*sin(v*PI)-.074*v
    plume(fan,[s*.002,.047-.102*v,dir*.009],[s*extent,.093-.321*v,dir*.051+.053*v],
      [s*.019,.004,dir*.007],[0,1,0],.055,.03,blue,i<3?slate:frost)
  }
  return ({time,steer,boost,air,look,hit,victory,soggy})=>{
    const blink=sin(7*time+s*.35)
    const lift=smooth(Math.max(air*.85,look*(s<0?.93:.22),victory,hit*.67))
    const skid=.239*steer*s
    shoulder.rotation.set(.052*blink,.18*s-.19*s*lift,
      s*(-.39+lift*(.907+.186*blink)+skid-.101*soggy),'ZXY')
    wrist.rotation.set(.17*s+.38*s*boost,s*(1.14-.95*lift+.094*blink),
      s*(.049-.11*boost+lift*(.26+.154*sin(time*7-.81))-.17*soggy),'ZYX')
    fan.scale.set(1-.364*(1-lift),.45+.55*lift,1)
    fan.rotation.z=s*(-.097+lift*.178*sin(7*time-1.42))
  }
}

export function webbedFoot(root,s) {
  const knee=joint([s*.119,.77,-.229],'Heel',root)
  const bone=group(knee,[0,0,0],[.01,-s*.135,s*.065])
  oval(bone,[0,-.007,.008],[.105,.098,.101],mat(frost,.78))
  rod(bone,[0,-.014,-.023],[0,-.249,-.147],.041,.033,ankle)
  for(let j=0;j<4;j++) {
    const y=.125+j*.028
    torus(bone,[0,-y,-.023-.528*(y-.014)],.038-j*.001,.0035,fold,[-1.085,0,0],5,14)
  }
  const foot=group(bone,[0,-.252,-.149],[.141,-s*.166,0])
  oval(foot,[0,.002,0],[.054,.045,.066],ankle)
  for(let i=-1;i<=1;i++) {
    const toe=[.108*i,.014,-.231+abs(i)*.041]
    tube(foot,[[0,0,0],[i*.047,-.012,-.098],toe],.023,ankle,9,13)
    oval(foot,toe,[.024,.024,.029],ankle,undefined,10,7)
    if(i===1)break
    for(const dir of [-1,1])patch(foot,12,8,(u,v)=>{
      const w=i+u
      const length=.234-.041*abs(w)-.028*sin(PI*u)
      return [.11*w*v, .015*v-.02*sin(PI*v)+dir*.009,-length*v]
    },dir===1?ankle:fold,dir===-1)
  }
  return ({time,air,steer,hit,boost,victory,soggy})=>{
    knee.rotation.x=.014-.142*s+.118*steer*s+.058*sin(time*4+s)
      +.29*air+.13*hit+.12*boost+victory*(.35+.198*sin(time*6+s))-.098*soggy
    knee.rotation.y=-s*(.028+.16*air+.086*victory)
  }
}
