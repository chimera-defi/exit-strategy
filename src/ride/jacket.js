import * as T from 'three'
import {group,mat,patch,tube,rod,oval,tuft} from './kit.js'

const {sin,cos,PI}=Math
const TAU=2*PI
const canvas=0xfff0cc, midnight=0x17203d, leather=0x303451, rubber=0xffecd4
const warm=0xffb226
const blend=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t)
const pin=(p,at,name)=>{const a=group(p,at,undefined,name);a.userData.joint=true;return a}

// Each section is y, x radius, z radius, longitudinal offset and cloth dye.
function sew(p,n,sections,m=0xffffff) {
  if(sections.length>2) {
    const cap=([y,x,z,d,c])=>[y,.00003,.00003,d,c]
    sections=[cap(sections[0]),...sections,cap(sections.at(-1))]
  }
  return patch(p,n,sections.length-1,(u,v)=>{
    const [y,x,z=x,d=0,c=0xffffff]=sections[Math.round(v*(sections.length-1))]
    return [x*sin(TAU*u),y,d+z*cos(TAU*u),c]
  },m)
}

function makeTie(chest,spec) {
  const tie=pin(chest,[0,.47,-.222],'Paper plane')
  const blade=[[-.337,.001,.006,-.007],[-.289,.056,.012,-.003],
    [-.16,.045,.016,0],[-.038,.029,.01,0],[0,.015,.013,.012]]
  sew(tie,spec.heavy?14:7,blade,spec.heavy ? midnight : spec.secondary)
  if(spec.heavy) {
    for(let i=0;i<2;i++) patch(tie,12,1,(u,v)=>{
      const x=u*2-1
      return [.052*x,-.278+.026*x+.011*v+.02*i,-.005-.014*Math.sqrt(1-x*x)]
    },i?0x7d99af:warm,true)
    sew(tie,12,[[-.041,.021,.015,-.002],[-.031,.033,.026,-.002],
      [.006,.049,.028,.001],[.016,.031,.023,.005],[.016,.001,.001,0]],leather)
  } else oval(tie,[0,-.015,0],[.039,.046,.023],leather,undefined,8,5)
  oval(chest,[0,.466,-.197],[.049,.037,.039],midnight,[.05,0,0],spec.heavy?14:8,spec.heavy?8:4)
  return tie
}

export function makeJacket(chest,spec) {
  const {vest,edge,secondary,heavy}=spec
  const shade=blend(vest,0x43182c,.63),lit=blend(vest,edge,.24)
  const rows=[[-.056,.095,.102,0,shade],[-.021,.18,.154,0,shade]]
  // Four quilted channels. Deep folds and a highlight at the top of each.
  for(let i=0;i<4;i++){
    const y=.126*i-.012
    const a=[.202,.22,.215,.226][i],b=[.173,.188,.18,.171][i]
    rows.push([y,a,b,0,shade],[y+.048,a+.028,b+.021,0,vest])
    if(heavy) rows.push([y+.083,a+.026,b+.019,0,lit],[y+.114,a+.012,b+.011,0,vest])
  }
  rows.push([.495,.216,.166,0,shade],[.537,.18,.158,.001,vest],[.551,.099,.12,.001,edge])
  sew(chest,heavy?38:14,rows,mat(0xffffff,.69))
  sew(chest,heavy?34:16,[[.445,.219,.18,0,secondary],[.474,.237,.199,0,edge],
    [.504,.241,.205,0,edge],[.553,.222,.201,.008,edge],
    [.57,.202,.198,.006,canvas],[.587,.151,.166,.003,canvas],[.599,.125,.129,.001,canvas]])
  if(heavy){
    sew(chest,36,[[.492,.241,.207],[.501,.243,.208]],warm)
    sew(chest,36,[[.512,.24,.207],[.518,.239,.207]],canvas)
  }
  // Vee of the shirt and folded points either side of the dark tie.
  for(const s of [-1,1]) {
    const y=.434
    patch(chest,heavy?9:4,heavy?7:3,(u,v)=>{
      const x=.151*u,top=.546+.015*u
      const floor=y-.083*sin(PI*u)+.042*u
      return [s*x,floor+(top-floor)*v,-.238+.049*u*u+.014*v-.006*sin(PI*v),canvas]
    },0xffffff,s>0)
    if(heavy) {
      tube(chest,[[s*.032,.002,-.179],[s*.036,.171,-.209],[s*.033,.289,-.197],
        [s*.04,.386,-.187],[s*.089,.436,-.173]],.007,secondary,6,12)
      tube(chest,[[s*.175,.063,-.137],[s*.16,.131,-.167],[s*.138,.199,-.165]],.009,
        mat(secondary,.78),6,9)
      rod(chest,[s*.14,.16,-.181],[s*.136,.204,-.168],.007,.008,mat(edge,.35),8)
    }
  }
  return makeTie(chest,spec)
}

function paw(p,s,spec) {
  const {heavy,ink}=spec, grey=blend(ink,spec.fur,.27)
  const grip=group(p,[s*.342,.976,-.221],undefined,s<0?'Victory':'Grip')
  const wave=heavy&&s<0, fingers=[]
  grip.userData.joint=wave
  oval(grip,[0,0,0],[.082,.06,.076],grey,[.16,0,0],heavy?14:7,heavy?10:4)
  for(let i=0;i<4;i++){
    const slot=i-1.5, d=.004*Math.abs(slot)
    const knuckle=group(grip,[s*slot*.033,-.006,-.047+d])
    if(wave&&i<2){
      knuckle.userData.joint=true
      fingers.push(knuckle)
    }
    oval(knuckle,[0,-.021,-.007],[.021,.045-d,.024],ink,[-.29,0,s*.035*slot],heavy?11:6,heavy?7:4)
    if(heavy){
      oval(knuckle,[0,-.058+d,-.003],[.01,.014,.011],0x98675d,[.29,0,0],8,5)
      oval(knuckle,[0,-.027,-.029],[.014,.018,.006],0x553239,[.15,0,0],8,5)
    }
  }
  oval(grip,[-s*.064,-.013,-.009],[.025,.04,.039],ink,[.42,0,-s*.2],heavy?14:7,heavy?9:4)
  if(!wave) return null
  return (wrist,up,time)=>{
    // Two fingers and a little wrist flick when she spots the chasing camera.
    grip.rotation.set(-2.87*up,-.27*up,up*(.32+.17*sin(time*10)),'ZYX')
    grip.position.copy(wrist)
    grip.position.y+=-.016+.052*up
    grip.position.z+=-.026+.032*up
    for(let i=0;i<2;i++){
      const finger=fingers[i]
      finger.rotation.z=(i===0?.34:-.32)*up
      finger.rotation.x=-.19*up
      finger.scale.y=1+up*(i===0?1.39:1.55)
    }
  }
}

function sleeve(p,chest,s,spec) {
  const {heavy,secondary,edge,fur}=spec
  const upper=pin(p,[0,0,0],'Shoulder'), lower=pin(p,[0,0,0],'Forearm')
  const n=heavy?18:8
  const shadow=blend(secondary,0x1f273e,.42), light=blend(secondary,canvas,.085)
  sew(upper,n,[[-.081,.018,.018,0,shadow],[-.054,.084,.084,0,spec.vest],
    [.008,.112,.112,0,spec.vest],[.039,.111,.111,0,edge],
    [.053,.106,.106,0,secondary],[.132,.099,.099,0,light],
    [.168,.088,.088,0,shadow],[.197,.092,.092,0,secondary],[.244,.065,.065,0,shadow]])
  sew(lower,n,[[-.078,.025,.025,0,shadow],[-.046,.078,.078,0,secondary],
    [.03,.094,.094,0,light],[.071,.079,.079,0,secondary],
    [.095,.075,.075,0,shadow],[.112,.079,.079,0,edge],[.14,.073,.073,0,edge],
    [.141,.056,.056,0,fur],[.224,.052,.052,0,blend(fur,spec.ink,.38)],
    [.24,.039,.039,0,spec.ink]],mat(0xffffff,.75))
  if(heavy) {
    for(const side of [-1,1]){
      tuft(lower,[.038*side,.143,0],[.063*side,.211,-.014],.014,.019,fur)
    }
    sew(upper,18,[[.079,.106],[.091,.105]],edge)
    sew(upper,18,[[.101,.104],[.108,.104]],canvas)
    sew(lower,18,[[.048,.09],[.061,.086]],shadow)
    if(s<0) {
      sew(lower,18,[[.15,.059],[.155,.063],[.189,.063],[.192,.06]],midnight)
      rod(lower,[-.054,.17,0],[-.068,.17,0],.035,.035,mat(warm,.29,.71))
      rod(lower,[-.068,.17,0],[-.071,.17,0],.027,.027,midnight)
      rod(lower,[-.072,.152,0],[-.072,.173,.013],.003,.003,canvas,6)
    }
  }
  const action=paw(p,s,spec)
  const shoulder=new T.Vector3(s*.219,.418,.004)
  const wrist=new T.Vector3(s*.342,.992,-.195)
  const arm=new T.Vector3(), pole=new T.Vector3(), up=new T.Vector3(0,1,0)
  const a=.242,b=.237
  function pose({salute=0,time=0,steer=0}={}) {
    upper.position.copy(shoulder).applyMatrix4(chest.matrix)
    upper.position.x+=s*.025*Math.abs(steer)
    const lift=action?salute:0
    if(action) {
      const arc=sin(lift*PI)
      upper.position.x-=.03*lift
      upper.position.y+=.04*lift
      const x=upper.position.x-.353
      const y=upper.position.y+.216+.016*sin(time*10)
      const z=upper.position.z+.048
      wrist.set(-.342+(.342+x)*lift-.122*arc,.992+(y-.992)*lift+.046*arc,-.195+(.195+z)*lift)
      action(wrist,lift,time)
    }
    arm.subVectors(wrist,upper.position)
    const length=arm.length()
    arm.normalize()
    pole.set(s*(1.35+.46*Math.abs(steer)),-.25-1.11*lift,.45+.6*lift)
    pole.addScaledVector(arm,-arm.dot(pole)).normalize()
    const l=Math.min(length,a+b-.001)
    const x=(a*a-b*b+l*l)/(2*l)
    lower.position.copy(upper.position).addScaledVector(arm,x*length/l)
      .addScaledVector(pole,Math.sqrt(Math.max(0,a*a-x*x)))
    arm.subVectors(lower.position,upper.position)
    upper.scale.y=arm.length()/a
    upper.quaternion.setFromUnitVectors(up,arm.normalize())
    arm.subVectors(wrist,lower.position)
    lower.scale.y=arm.length()/b
    lower.quaternion.setFromUnitVectors(up,arm.normalize())
  }
  if(!heavy) {
    chest.updateMatrix()
    pose()
    upper.userData.joint=lower.userData.joint=false
  }
  return heavy?pose:null
}

function leg(p,s,spec) {
  const {heavy,vest,edge,index}=spec,n=heavy?20:9
  const hip=group(p,[s*.128,.739,-.056],undefined,'Kick')
  hip.userData.joint=heavy
  if(!heavy) hip.rotation.set([0,.17,.065,-.1,.018,.12][index]+s*[0,.06,.147,.05,-.092,-.152][index],
    -s*[0,.119,.021,.15,.067,.242][index],s*.037)
  const thigh=group(hip,[0,0,0],[-Math.PI/2,0,s*.004])
  sew(thigh,n,[[-.111,.044],[-.051,.109],[.054,.129],[.219,.112],[.297,.113],[.368,.055]],midnight)
  const shin=group(hip,[0,.01,-.282],[-2.63,0,0])
  sew(shin,n,[[-.108,.016],[-.072,.081],[-.021,.106],[.029,.11],[.158,.085],[.235,.078],[.261,.07]],leather)
  sew(shin,n,[[.207,.083],[.242,.081]],midnight)
  sew(shin,n,[[.242,.076],[.329,.064]],canvas)
  const foot=group(hip,[s*.007,-.224,-.434],[.491,-s*.135,-s*.084])
  sew(foot,n,[[-.114,.045,.127,-.043,midnight],[-.108,.114,.18,-.045,midnight],
    [-.096,.123,.192,-.043,rubber],[-.046,.124,.19,-.043,rubber],
    [-.034,.119,.182,-.039,vest],[.006,.113,.18,-.039,vest],
    [.034,.107,.148,-.023,vest],[.078,.094,.1,.012,vest],
    [.092,.082,.086,.011,edge],[.09,.053,.056,.005,midnight]])
  if(heavy) {
    sew(foot,n,[[-.092,.124,.192,-.043,vest],[-.081,.125,.193,-.043,vest]])
    for(let i=-2;i<=2;i++){
      const len=.083-.006*i*i
      rod(foot,[-len,-.112,-.042+.058*i],[len,-.112,-.042+.058*i],.013,.013,leather,8)
    }
    for(let i=0;i<3;i++) {
      const z=-.15+.032*i,y=.052+.015*i
      tube(foot,[[-.073,y-.025,z],[0,y,z+.004],[.073,y-.025,z]],.008,canvas,6,7)
    }
    oval(foot,[s*.111,.007,-.034],[.009,.031,.045],canvas,[.33,0,0],12,7)
    for(const dir of [-1,1]) {
      tube(foot,[[dir*.092,-.014,-.154],[dir*.094,.014,-.113],
        [dir*.09,.046,-.057],[dir*.085,.054,-.02]],.006,edge,5,8)
    }
    tube(foot,[[s*.122,.015,-.054],[s*.124,-.006,-.025],
      [s*.121,.018,-.015]],.006,vest,5,6)
  }
  return hip
}

export function makeLimbs(p,chest,spec) {
  const arms=[],feet=[]
  for(const s of [-1,1]){
    const pose=sleeve(p,chest,s,spec)
    if(pose) arms.push(pose)
    feet.push(leg(p,s,spec))
  }
  return pose=>{
    const {time,steer,boost,air,hit,speed,victory,soggy}=pose
    if(!spec.heavy) return
    chest.updateMatrix()
    for(const reach of arms) reach(pose)
    for(let i=0;i<2;i++){
      const s=i*2-1
      feet[i].rotation.x=.04*s*sin(time*4)+.065*boost+air*(.4+s*.23)+hit*(.19-s*.14)+.13*s*steer
        +victory*(.26-.16*s+.06*sin(time*6.8+s))-.127*soggy
      feet[i].rotation.y=-s*(.077+.165*air+.072*victory+.02*sin(time*3+speed*.01+i))
    }
  }
}
