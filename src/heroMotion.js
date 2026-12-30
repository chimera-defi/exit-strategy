const clamp=v=>Math.max(0,Math.min(1,v))
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)}

// Secondary motion for the founder only: turn lean, landing squash, tail
// follow-through, ears pinned by boost, and a look-then-cheer on a hire.
export function heroMotion(root,update){
 const tail=root.getObjectByName('Question mark')
 const head=root.getObjectByName('Mask')
 const ears=[]
 if(head)for(const child of head.children)
  if(child.isGroup&&Math.abs(Math.abs(child.position.x)-.191)<.03&&Math.abs(child.position.y-.183)<.03)ears.push(child)
 let impact=0,lean=0,tailZ=0,tailX=0,prevAir=0,wasAir=false,cheerT=0
 function wrapped(p){
  const dt=p.dt||0,air=p.air||0,steer=p.steer||0,boost=p.boost||0
  if(air>.24)wasAir=true
  else if(wasAir&&air<.1){impact=Math.max(impact,.62+prevAir*.38);wasAir=false}
  prevAir=air
  if(dt>0)impact*=Math.exp(-dt*7.2)
  if(cheerT>0){
   cheerT=Math.max(0,cheerT-dt)
   const phase=1-clamp(cheerT/1.55)
   if(phase<.4)p.look=Math.max(p.look||0,1)
   else p.victory=Math.max(p.victory||0,smooth((phase-.4)/.22)*smooth((1-phase)/.2))
  }
  if(p.look)p.look=Math.min(1,p.look*1.18)
  update(p)
  const damp=dt>0?1-Math.exp(-dt*11):1
  lean+=(steer-lean)*damp
  root.rotation.z-=lean*.15
  if(impact>.001){
   const wide=1+impact*.085
   root.scale.x*=wide;root.scale.z*=wide;root.scale.y*=1-impact*.2
  }
  for(const ear of ears)ear.rotation.x+=boost*.46+boost*boost*.16
  const td=dt>0?1-Math.exp(-dt*4.4):1
  tailZ+=(-steer*.3-boost*.14-tailZ)*td
  tailX+=(boost*.085-tailX)*td
  if(tail){
   tail.rotation.z+=tailZ*.7
   tail.rotation.x+=tailX+.045*boost*Math.sin((p.time||0)*8.6+1.1)
  }
 }
 wrapped.cheer=()=>{cheerT=1.55}
 return wrapped
}
