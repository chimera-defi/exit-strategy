import * as T from 'three'
import {group,mesh,mat,rod,tube,disc,torus,patch} from './kit.js'

const pi = Math.PI, tau = pi * 2
const power = (x,k) => Math.sign(x) * Math.pow(Math.abs(x), k)

// Each section is [height, half width, half depth, depth offset].
// Join the last longitude directly to the first to keep polished edges seamless.
function form(parent, at, sections, color, n, k=1, rotation, lid=true) {
  const points=[], indices=[]
  for (const [y,x,z=x,d=0] of sections) {
    const base=points.length/3
    for(let i=0;i<n;i++) {
      const a=i*tau/n
      points.push(x*power(Math.sin(a),k),y,d+z*power(Math.cos(a),k))
      const j=base+i, next=base+(i+1)%n
      if(base) indices.push(j-n,next-n,j,j,next-n,next)
    }
  }
  if(lid) {
    const end=points.length/3-n
    for(let i=1;i<n-1;i++) indices.push(0,i+1,i,end,end+i,end+i+1)
  }
  const geo=new T.BufferGeometry()
  geo.userData.ring=n
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return mesh(parent,geo,color,at,rotation)
}

export function makeChair(parent,spec) {
  const rich=spec.hero
  const chair=group(parent,[0,0,0],[0,0,0],'Runway')
  const chrome=mat(0xc7d7e1,.25,.86), steel=mat(0x54627b,.25,.86)
  const brass=mat(0xffb537,.25,.86), leather=mat(0x253049)
  const welt=mat(0x55627c), ink=mat(0x101524), rubber=mat(0x191b25)
  const red=mat(0xf62217,.35), oxblood=mat(0x960e19,.35)
  const gold=mat(0xffc124,.35), ivory=mat(0xfff3d9,.35)
  const wheels=[], nozzles=[]
  const n=rich?36:16
  const trim=(pos,profile,m,count=n)=>form(chair,pos,profile,m,count,1,undefined,false)
  const pad=(pos,profile,m,count=n)=>form(chair,pos,profile,m,count,.52)

  // Double-tyre swivel casters. A broken ring on each hub reveals the roll.
  for(let i=0;i<5;i++){
    const angle=(i+.5)*tau/5
    const arm=group(chair,[0,0,0],[0,angle,0])
    form(arm,[0,.246,0],rich?
      [[.042,.065,.037],[.18,.052,.034,.002],[.36,.039,.028,.05],
       [.424,.038,.03,.067],[.451,.032,.024,.073],[.461,.02,.018,.074]]:
      [[.042,.065,.037],[.21,.05,.034,.007],[.45,.034,.028,.07]],
      chrome,rich?14:8,.66,[pi/2,0,0])
    const x=.42*Math.sin(angle),z=.42*Math.cos(angle)
    rod(chair,[x,.09,z],[x,.184,z],.046,.028,steel,rich?12:6)
    if(rich){
      // Stationary shroud over the rolling pair, with a bright turned lip.
      patch(chair,8,12,(u,v)=>{
        const w=u*2-1, a=(v-.5)*1.95
        const r=.098-.012*w**6
        return [x+.064*w,.084+r*Math.cos(a),z+r*Math.sin(a)]
      },steel,true)
      for(const side of [-1,1]){
        patch(chair,1,12,(u,v)=>{
          const a=(v-.5)*1.95, r=.092+.005*u
          return [x+side*(.061-.007*u),.084+r*Math.cos(a),z+r*Math.sin(a)]
        },chrome,side<0)
      }
    }
    const wheel=group(chair,[x,.084,z])
    if(rich){ wheel.userData.joint=true; wheels.push(wheel) }
    const axis=[0,0,-pi/2]
    form(wheel,[0,0,0],rich?
      [[-.06,.04],[-.06,.07],[-.051,.084],[-.015,.084],[-.009,.078],
       [-.009,.059],[.009,.059],[.009,.078],[.015,.084],[.051,.084],[.06,.07],[.06,.04]]:
      [[-.055,.07],[-.043,.084],[.043,.084],[.055,.07]],rubber,rich?24:12,1,axis)
    for(const s of [-1,1]){
      const side=[0,s*pi/2,0]
      disc(chair,[x+s*.061,.084,z],.046,chrome,side,rich?20:8)
      if(rich){
        disc(wheel,[s*.062,0,0],.032,ink,side,16)
        for(const j of [0,1,2]){
          const a=j*tau/3
          disc(wheel,[s*.063,.021*Math.cos(a),.021*Math.sin(a)],.008,0xffbb33,side,8)
        }
        rod(chair,[x+s*.063,.084,z],[x+s*.068,.084,z],.011,.009,steel,8)
      }
    }
  }
  form(chair,[0,0,0],[[.179,.073],[.19,.084],[.277,.084],[.289,.063],[.38,.062]],steel,n)
  trim([0,0,0],[[.296,.064],[.31,.064]],chrome)
  form(chair,[0,0,0],[[.37,.043],[.458,.043],[.465,.12],[.506,.14]],chrome,n)
  pad([0,0,0],[[.48,.21,.18],[.5,.303,.25],[.542,.337,.29]],ink)
  pad([0,0,-.015],[[.533,.31,.272],[.551,.34,.305],[.61,.344,.308],
    [.652,.323,.288],[.67,.268,.24]],leather)
  pad([0,0,.298],[[.565,.23,.044],[.635,.299,.061],[.934,.314,.065,.009],
    [1.207,.333,.068,.018],[1.274,.307,.056,.02],[1.3,.238,.036,.02]],leather)
  if(rich){
    tube(chair,[[.048,.43,0],[.166,.429,.016],[.283,.47,.02],[.371,.47,.02]],.011,chrome,8,12)
    pad([.343,.47,.02],[[-.018,.034,.02],[0,.057,.032],[.019,.044,.022]],ink,16)
    pad([0,0,-.015],[[.569,.344,.309],[.575,.346,.31],[.581,.344,.309]],welt,36)
    // Follow the actual low-poly perimeter, spacing thread by length.
    const rim=Array.from({length:n},(_,i)=>{
      const a=i*tau/n
      return new T.Vector3(.346*power(Math.sin(a),.52),.597,.31*power(Math.cos(a),.52)-.015)
    })
    for(let i=0;i<n;i++){
      const a=rim[i], b=rim[(i+1)%n], steps=Math.max(1,Math.round(a.distanceTo(b)/.033))
      for(let j=0;j<steps;j++){
        patch(chair,1,1,(u,v)=>{
          const p=a.clone().lerp(b,(j+.16+.68*u)/steps)
          return [p.x,p.y+.004*v,p.z]
        },0xb49b74)
      }
    }
    for(let j=0;j<3;j++){
      const y=.75+j*.171
      pad([0,y,.252+j*.005],[[0,.217,.024],[.021,.265,.043],[.091,.275,.065],
        [.151,.263,.046],[.171,.214,.026]],leather)
    }
    for(const s of [-1,1]){
      tube(chair,[[s*.289,.682,.318],[s*.318,1,.331],[s*.322,1.229,.338],
        [s*.263,1.286,.338],[s*.13,1.295,.338],[0,1.295,.338]],.006,welt,6,16)
      tube(chair,[[s*.11,.508,.199],[s*.12,.646,.343],[s*.133,.924,.383],
        [s*.142,1.199,.391]],.02,chrome,10,16)
      tube(chair,[[s*.321,.527,-.104],[s*.334,.536,-.035],[s*.332,.538,.108]],
        .007,steel,6,9)
      for(const y of [.812,1.174]){
        const x=s*(y>.9?.141:.127), z=y>.9?.406:.38
        rod(chair,[x,y,z-.02],[x,y,z+.01],.026,.023,steel,12)
        rod(chair,[x,y,z+.01],[x,y,z+.014],.014,.012,brass,6)
      }
    }
    for(let j=0;j<2;j++){
      const y=1.169-j*.061
      tube(chair,[[-.083,y-.037,.386],[-.021,y-.009,.388],[0,y,.388],
        [.021,y-.009,.388],[.083,y-.037,.386]],.011,j?steel:brass,8,12)
    }
    for(let j=0;j<4;j++){
      const y=.798+.067*j
      pad([0,y,.363+j*.004],[[-.032,.094,.009],[-.02,.113,.021],
        [.009,.116,.026],[.032,.099,.009]],leather,20)
    }
  }

  for(const s of [-1,1]){
    const ax=s*.342
    tube(chair,[[ax,.914,-.203],[ax,.839,-.191],[ax,.548,-.116],
      [ax,.522,.076],[ax,.594,.138],[ax,.914,.136]],.024,chrome,rich?12:8,rich?24:12)
    pad([ax,0,-.04],[[.868,.033,.171],[.884,.056,.215],[.919,.057,.22],
      [.945,.043,.202]],ink,rich?28:16)
    if(rich){
      pad([ax,0,-.04],[[.88,.053,.209],[.886,.058,.218],[.891,.057,.216]],steel)
      for(const z of [-.192,.134]){
        rod(chair,[ax,.836,z],[ax,.876,z],.029,.032,steel,12)
      }
    }

    // Pressure vessel and twin saddle clamps anchored into the back.
    const bottle=group(chair,[s*.247,0,.46])
    const shell=(profile,m,count=n)=>form(bottle,[0,0,0],profile,m,count)
    shell(rich?[[.57,.065],[.577,.091],[.59,.102],[.61,.108],[1.087,.108],
      [1.112,.105],[1.134,.096],[1.156,.079],[1.172,.051],[1.179,.036],[1.2,.036]]:
      [[.57,.08],[.602,.108],[1.096,.108],[1.15,.087],[1.187,.036]],red)
    for(const y of [.666,1.021]){
      rod(bottle,[0,y,-.15],[0,y,-.092],.05,.05,steel,8)
      form(bottle,[0,y,0],rich?[[-.021,.107],[-.018,.114],[.018,.114],[.021,.107]]:
        [[-.02,.113],[.02,.113]],ink,n,1,undefined,false)
      if(rich){
        form(bottle,[0,y,0],[[-.009,.115],[.009,.115]],steel,n,1,undefined,false)
        rod(bottle,[s*.065,y,.089],[s*.074,y,.104],.016,.016,brass,6)
      }
    }
    shell([[1.176,.041],[1.189,.048],[1.235,.048],[1.248,.035]],brass,rich?16:8)
    rod(bottle,[-s*.052,1.237,0],[s*.119,1.295,0],.018,.014,ink,8)
    rod(bottle,[0,1.238,0],[s*.121,1.245,0],.016,.013,ink,8)
    tube(bottle,[[s*.042,1.21,0],[s*.131,1.175,0],[s*.15,1.04,.018],
      [s*.136,.84,.042],[s*.092,.692,.055]],.014,rubber,rich?8:5,rich?16:7)
    if(rich){
      shell([[.579,.089],[.592,.106],[.61,.11],[.618,.107]],oxblood)
      rod(bottle,[s*.088,.671,.052],[s*.109,.727,.052],.022,.02,steel,12)
      rod(bottle,[s*.115,1.19,.005],[s*.084,1.208,0],.022,.023,brass,10)
      torus(bottle,[-s*.052,1.228,.048],.028,.006,gold,[0,-s*.2,0],6,16)
      rod(bottle,[0,1.227,0],[-s*.036,1.232,.045],.006,.006,gold,6)
      rod(bottle,[0,1.211,.035],[0,1.228,.077],.036,.036,steel,12)
      disc(bottle,[0,1.229,.078],.03,ivory,[-.39,0,0],16)
      rod(bottle,[0,1.23,.081],[s*.014,1.244,.075],.004,.002,ink,5)
    }
    // Wrap the decal around the can. Its bolt is deliberately legible at speed.
    const wrap=(u,y,r)=>[r*Math.sin(u),y,r*Math.cos(u)]
    patch(bottle,rich?16:8,1,(u,v)=>wrap((u-.5)*1.48,.736+.215*v,.11),ivory)
    if(rich){
      // Paired oblique stripes peek around the outer side in the opening shot.
      for(const y of [.786,.849]){
        patch(bottle,9,1,(u,v)=>wrap(s*(1.22+u*1.04),y+.066*u+.031*v,.11),
          y>.8?ivory:gold,s<0)
      }
    }
    // Subdivide both ways so the diagonal bolt never cuts into the curved label.
    for(const [a,b,l,h,y,t] of [[-.434,.085,.033,.49,.854,.926],
      [-.519,.418,-.434,.51,.832,.854],[-.407,-.377,-.119,.418,.756,.832]]){
      patch(bottle,rich?6:4,rich?5:3,(u,v)=>wrap((a*(1-u)+b*u)*(1-v)+(l*(1-u)+h*u)*v,
        y+(t-y)*v,rich?.112:.114),red)
    }
    // Recessed charcoal bore and rolled metal bell. Socket local +Z follows exhaust.
    const jet=group(bottle,[0,1.153,.027],[.21,0,0])
    const bell=(profile,m,cap=false)=>form(jet,[0,0,0],profile,m,rich?20:10,1,[pi/2,0,0],cap)
    bell([[0,.046],[.104,.043],[.184,.079],[.209,.079],[.209,.065],[.141,.041]],rubber)
    bell([[.178,.077],[.185,.083],[.204,.083],[.209,.078]],gold)
    disc(jet,[0,0,.144],.045,ink,undefined,rich?20:10)
    if(rich){
      bell([[.063,.043],[.067,.054],[.09,.054],[.094,.043]],chrome)
      bell([[.108,.047],[.112,.053],[.121,.056],[.124,.052]],steel)
      bell([[.206,.08],[.21,.078],[.21,.069],[.206,.065]],brass)
    }
    const end=group(jet,[0,0,.21])
    end.userData.joint=true
    nozzles.push(end)
  }
  return {nozzles,update({speed=0,dt=0}){
    for(const wheel of wheels) wheel.rotation.x=(wheel.rotation.x-speed*dt/.084)%tau
  }}
}
