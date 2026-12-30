import * as T from 'three'
import {PEOPLE,CREW,SHIFT,END,clamp} from './course.js'
import {LIVERY,COMPANY} from './takeover.js'
import {cameraRig} from './racers.js'
import {effects} from './fx.js'
import {faceSign,V} from './art.js'
import {createRival} from './rival/index.js'
import {$,show as text} from './ui.js'

const set=(key,tag)=>document.body.classList.toggle(key,tag)
const split=()=>innerWidth>innerHeight*1.28

function status(g){
 if(g.outcome==='swim')return 'In the bay'
 if(g.outcome==='late')return 'Missed the boat'
 if(g.outcome==='landed')return 'On deck'
 return ''
}
function words(e){
 if(!e)return ''
 switch(e.kind){
  case 'hire':return PEOPLE[e.index]+' joined!'
  case 'steal':return 'Poached '+PEOPLE[e.index]+'!'
  case 'lost':return PEOPLE[e.index]+' defected!'
  case 'taken':return 'They got '+PEOPLE[e.index]
  case 'pivot':return '360° pivot!'
  case 'swing':return 'Slingshot!'
  case 'smash':return e.whip?'Power play!':'Car flip!'
  case 'launch':return e.final?'Ship it!':'Up round!'
  case 'hit':return e.part==='tram'?'Ding ding!':'Direct hit!'
  default:return ''
 }
}
function tips(g,foe){
 if(g.outcome)return status(g)
 if(g.lead.s>END)return 'Aim for the deck'
 if(g.lead.s>1000)return 'Boost for the ferry'
 if(g.lead.s>912)return 'Save a burst for the ramp'
 if(g.time<3.52)return 'Boost into a rival to poach a hire'
 if(g.defense>0)return 'Protected  ·  '+g.defense.toFixed(1)+'s'
 const target=CREW.findIndex(([,s],i)=>!(g.claims&1<<i)&&s>g.lead.s)
 const tail=foe.line.at(-1),d=tail?.s-g.lead.s
 if(foe.phase==='run'&&d<21&&foe.lead.s-g.lead.s>-2)return 'Boost into their team!'
 if(target>=0){
  const [x,s]=CREW[target]
  if(s-g.lead.s<98)return (x<-1?'←  ':'')+'Pick up '+PEOPLE[target+1]+'  ·  '+Math.round(s-g.lead.s)+' m'+(x>1?'  →':'')
 }
 return ''
}
function ribbon(i){
 const root=$(i?'sideB':'sideA')
 root.style.setProperty('--color',LIVERY[i])
 const create=(cls,tag='div')=>{
  const n=document.createElement(tag);n.className=cls;root.append(n);return n
 }
 const banner=create('duoCount'),line=create('lead'),recent=create('deal'),next=create('duoGoal')
 const throttle=create('duoFuel')
 const charge=document.createElement('i');throttle.append(charge)
 let last=null
 function update(m){
  const g=m.seats[i],other=m.seats[1-i]
  const lead=Math.round(g.lead.s-other.lead.s)
  text(banner,COMPANY[i]+'   '+g.line.length)
  text(line,g.outcome?status(g):m.clock>.7?(lead>0?'+':'')+lead+' m':'')
  text(next,tips(g,other))
  charge.style.transform='scaleX('+clamp(g.fuel*.01)+')'
  charge.style.background=g.fuel>22?'var(--mint)':'var(--hot)'
  text(recent,last&&m.clock-last.t<1.17?words(last):'')
  recent.classList.toggle('loss',last?.kind==='lost')
 }
 function flash(e){
  if(e&&last&&e.t-last.t<.86&&['steal','lost','hire'].includes(last.kind)&&!['steal','lost'].includes(e.kind))return
  if(!e||words(e))last=e
 }
 return {update,flash}
}
export function arena(env,riders){
 const {scene,renderer,camera}=env
 const eyes=[cameraRig(camera),cameraRig(camera)]
 const bars=[ribbon(0),ribbon(1)]
 const layer=new T.Group()
 layer.visible=false;scene.add(layer)
 let jets,opponent
 const flags=LIVERY.map((c,i)=>{
  const tag=faceSign(COMPANY[i].toUpperCase(),c,'#071a2a',2.08,.54)
  tag.visible=false
  const halo=new T.Mesh(new T.TorusGeometry(.92,.053,6,36),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.81,toneMapped:false}))
  halo.visible=false;halo.rotation.x=Math.PI/2
  layer.add(tag,halo)
  return {tag,halo}
 })
 function activate(m,playback){
  set('versus',!!m);set('paired',!!m?.local)
  set('screening',!!playback)
  layer.visible=!!m
  bars.forEach(b=>b.flash(null))
  if(m&&!opponent){
   opponent=riders.addRival(createRival({seed:82}))
   jets=effects(layer,opponent)
  }
 }
 function update(m,countdown,playback){
  for(const b of bars)b.update(m)
  text($('countdown'),countdown>0?String(Math.ceil(countdown)):m.clock<.55?'Go!':'')
  text($('matchTime'),(playback?'▶  ':'')+Math.max(0,SHIFT-m.clock).toFixed(1))
  $('matchTime').classList.toggle('low',m.clock>SHIFT-10)
 }
 function outcome(m){
  const w=m.winner,draw=w<0
  text($('champ'),draw?'No deal.':COMPANY[w]+' wins!')
  const [a,b]=m.seats
  const both=[a,b].every(g=>g.outcome==='landed')
  const criteria=draw?(both?'A dead heat. Neither side will sign.':'Nobody made the ferry.'):!both?'The last chair on the ferry takes the deal.':
   a.line.length===b.line.length?(a.tick===b.tick?'Valuation broke the tie.':'Same headcount. First on deck wins.'):'The bigger team took the deal.'
  text($('decision'),criteria+'  '+(m.moves?m.moves+(m.moves===1?' steal.':' steals.'):'No steals.'))
  const tied=both&&a.line.length===b.line.length&&a.tick===b.tick
  text($('scores'),m.seats.map(g=>g.name+'  '+g.line.length+'  /  '+(tied?'$'+g.score.toLocaleString('en-US'):g.outcome==='landed'?g.time.toFixed(2)+'s':status(g))).join('      •      '))
 }
 function cameraTags(m,pov,ready){
  for(const [i,g] of m.seats.entries()){
   const f=flags[i],a=g.lead
   const gap=a.s-m.seats[pov].lead.s
   f.tag.visible=i!==pov&&!ready&&!g.outcome&&gap>=-3.1&&gap<82
   if(f.tag.visible){
    f.tag.position.set(a.x,a.y+2.67+.015*Math.max(0,gap),-a.s)
    f.tag.scale.setScalar(clamp(1+.025*gap,.82,2.4))
    f.tag.quaternion.copy(camera.quaternion)
   }
   f.halo.visible=g.defense>0&&!g.outcome
   f.halo.position.set(a.x,a.y+.56+.22*Math.sin(g.time*8),-a.s)
   f.halo.material.opacity=.86*clamp(g.defense*3.1)
  }
 }
 function draw(m,time,dt,intro,ending,cam,reduce,selection,result,far){
  const [a,b]=m.seats
  const elapsed=g=>g.outcome?Math.max(0,m.clock-g.time)+ending:0
  const w=innerWidth,h=innerHeight
  const together=!m.local||result||selection
  const vertical=split()
  set('vertical',vertical)
  const width=together?w:vertical?Math.floor(w*.5):w
  const height=together?h:vertical?h:Math.floor(h*.5)
  jets(b,time,elapsed(b),reduce)
  const active=m.phase==='end'?+(m.winner===1):a.outcome?1:0
  const views=together?[active]:[0,1]
  function view(i){
   const g=m.seats[i]
   const x=!together&&vertical&&i?width:0,y=!together&&!vertical&&!i?height:0
   const vw=width+(!together&&vertical&&i?w%2:0),vh=height+(!together&&!vertical&&!i?h%2:0)
   camera.aspect=vw/vh
   if(selection){
    const phone=w<=h
    const radius=phone?6.24:4.47
    const aspect=camera.aspect
    const center=phone?0:-1.64
    camera.position.set(center,4.61,radius)
    camera.lookAt(center,phone?4.38-.63/aspect:4.38,0)
    camera.fov=Math.atan((phone?2.45:4.1)/(radius*aspect))*360/Math.PI
    camera.updateProjectionMatrix()
   }else eyes[i](g,time,dt,intro,elapsed(g),reduce?0:g.lead.hit*.54,0,cam)
   cameraTags(m,i,selection)
   if(!together){
    renderer.setViewport(x,y,vw,vh);renderer.setScissor(x,y,vw,vh)
   }
   env.paint(g,time,g.lead.s,together?far:Math.min(far,168),together?0:i)
  }
  if(!together)renderer.setScissorTest(true)
  try{for(const i of views)view(i)}
  finally{
   if(!together){
    renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);renderer.setScissor(0,0,w,h)
    camera.aspect=w/h;camera.updateProjectionMatrix()
   }
  }
 }
 function film(m,t,end,reduce){
  for(const f of flags)f.tag.visible=f.halo.visible=false
  const b=m.seats[1]
  jets(b,t,end+(b.outcome?m.clock-b.time:0),reduce)
 }
 return {draw,update,activate,outcome,film,flash:(team,e)=>bars[team].flash(e)}
}
