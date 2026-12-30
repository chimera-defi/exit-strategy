import * as T from 'three'
import {mount,point,sheet} from './paper.js'
import {makeWings,makeTail} from './wings.js'

// Top of Pip's right pressure handle, measured at both feet, in metres.
export const TERN_PERCH={x:.33,y:1.29835,z:.46,roll:.305}
const {sin,cos,abs}=Math
const unit=x=>Math.min(1,Math.max(0,x))
const ease=x=>unit(x)**2*(3-2*unit(x))

function breast(body,stock){
  const fold=sheet(body,'Ivory paper',stock)
  fold.shell([[-105,0,10,10],[-81,5,32,31],[-42,2,47,44],[1,-1,43,41],
    [53,-2,31,25],[88,1,16,12],[117,3,4,4]],12,(i,j)=>{
    if(i>2&&j<2)return ['gray','blue']
    if(j===0)return ['pearl','snow']
    if(j===1)return ['paper','rim']
    if(j<4)return ['white','paper']
    return j===4?['light','rim']:['pearl','gray']
  })
  // An unbroken red bridle with a small double knot below the chin.
  const cord=[]
  for(let i=0;i<16;i++){
    const t=i*Math.PI/8
    cord.push(point(41.8*sin(t),6+40.7*cos(t),-66+8*cos(t)))
  }
  for(const [i,p] of cord.entries())fold.rod(p,cord[(i+1)%16],2.65,2.65,['scarlet','red','cherry'],5)
  fold.rod(point(-5,-35,-74),point(5,-35,-74),4,4,'cherry',6)
  fold.finish()
}
function face(body,stock){
  const neck=mount(body,'Look',0,22,-80)
  const head=sheet(neck,'The ink cap',stock)
  head.shell([[-55,0,12,12],[-40,8,29,25],[-20,10,38,35],[0,10,40,39],
    [21,8,33,32],[34,3,20,19],[38,0,10,11]],16,(i,j)=>{
    if(j<3)return j===0&&i===2?['ink','cap']:['cap','ink']
    if(j===3)return i===0?['paper','ink']:['cap','dark']
    if(j===4)return i>1?['snow','pearl']:['rim','white']
    return j<7?['white','paper']:['paper','gray']
  })
  // Slender, four-sided bill. A bright upper edge sits above a dark seam.
  const beak=point(0,-8,-108),top=point(0,12,-49),chin=point(0,-10,-49)
  for(const s of [-1,1]){
    const corner=point(s*12,1,-48),low=point(s*10,-3,-49)
    head.face(beak,corner,top,s>0?'red':'scarlet')
    head.face(beak,low,corner,'seal')
    head.face(beak,low,chin,'cherry')
    const p=(u,v,d)=>point(s*(34+.45*u+.89*d),10+v,-29+.89*u-.45*d)
    // Umber iris, enamel pupil, tiny square of reflected daylight.
    head.rod(p(0,0,-5),p(0,0,1.9),9.5,8.9,'ink',14)
    head.rod(p(0,0,1.9),p(0,0,2.9),8.9,8.1,'coin',14)
    head.rod(p(-.55,.25,2.9),p(-.55,.25,3.8),7.6,7.2,'coal',14)
    head.rod(p(-2.8,3,3.8),p(-2.8,3,4.2),2.6,2.6,'white',7)
    head.rod(p(2.6,-2.8,3.8),p(2.6,-2.8,4.1),1.15,1.15,'blue',5)
    head.face(point(s*35,6,6),point(s*22,14,24),point(s*26,3,48),'ink')
  }
  head.finish()
  return neck
}
function chime(body,stock){
  const pivot=mount(body,'Swing',0,-35,-74)
  const bell=sheet(pivot,'Reed Inlet bell',stock)
  bell.rod(point(),point(0,-11,0),1.7,1.7,'scarlet',5)
  const sections=[[-9,2],[-11,5],[-14,8],[-22,10],[-23,13],[-26,13],[-27,11]]
  for(let i=1;i<sections.length;i++){
    const [y,r]=sections[i-1],[h,w]=sections[i]
    bell.rod(point(0,y,0),point(0,h,0),r,w,['coin','glint','coin','brass','copper','glint'][i-1],10)
  }
  bell.rod(point(0,-27,0),point(0,-31,0),4,3,'copper')
  bell.finish()
  return pivot
}
function feet(body,stock){
  const joint=mount(body,'Tuck',0,-34,5)
  const legs=sheet(joint,'Feet',stock)
  for(const s of [-1,1]){
    const a=point(s*18,-39,1),b=point(s*18,-65,-5)
    legs.rod(point(s*15,6,-6),a,4.6,3.1,'cherry',5)
    legs.rod(a,b,3.8,3.1,'scarlet',6)
    // The tarsus bends at the last crease. The pads stay on y=0.
    const bottom=point(s*18,-71,-5)
    legs.rod(b,bottom,4.1,3.5,'cherry',6)
    for(const [x,z] of [[-8,-16],[7,-14],[0,11]]){
      const tip=point(s*(18+x),-69,-5+z)
      legs.rod(b,tip,3,1.4,'scarlet',5)
    }
  }
  legs.finish()
  return joint
}

export function createTern(){
  const root=new T.Group()
  root.name='Kite'
  const scale=mount(root,'Paper tern')
  scale.scale.setScalar(.001)
  const body=mount(scale,'Keel',0,105,0)
  const stock=new T.MeshStandardMaterial({name:'Wash and ink',vertexColors:true,
    side:T.DoubleSide,roughness:.69,metalness:.035,emissive:0x0b1020})
  breast(body,stock)
  const head=face(body,stock),tail=makeTail(body,stock),wings=makeWings(body,stock)
  const bell=chime(body,stock),legs=feet(body,stock)
  function pose(t=0,{flap=.45,perch=0,bank=0,gold=false}={}){
    const p=ease(perch),fly=1-p,power=unit(flap)*fly
    const phase=t*2*Math.PI*3.1+.19*sin(4*t),wave=sin(phase)
    const lean=bank*fly
    body.position.y=105+fly*(2*sin(3*t)-6*wave*power)
    body.rotation.set(.053*power*cos(phase)+.145*sin(Math.PI*p),0,lean,'ZXY')
    const glance=ease((t%4.8-.65)/.14)-ease((t%4.8-1.42)/.13)
      -.69*(ease((t%4.8-3.24)/.12)-ease((t%4.8-3.82)/.12))
    head.rotation.set(.04*sin(4.2*t)+.06*abs(glance)-body.rotation.x*.72,
      glance*(.23+.82*p)-.19*lean,-.78*lean+.09*glance,'ZXY')
    legs.rotation.x=-1.42*(1-ease((perch-.09)/.68))
    bell.rotation.set(-.09-.68*fly-.26*power*sin(phase-1.11),0,
      -.62*lean+.13*sin(6.32*t+.6)*(fly+.16),'ZXY')
    wings(phase,power,ease((perch-.18)/.82),lean,!!gold)
    tail(sin(phase-.61)*power,p,lean,!!gold)
  }
  pose(0)
  function dispose(){
    root.traverse(o=>o.geometry?.dispose())
    stock.dispose()
  }
  return {root,pose,dispose}
}
