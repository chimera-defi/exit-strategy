import {RAMP,ground} from '../course.js'

// Road limits already include the room needed for the wheels. Sweep the
// centre against blocks, so a cross street has no wall across its entrance.
const blocks=[]
const far=Infinity
function gap(x0,x1,s0,s1) {
  blocks.push({x0,x1,s0,s1},{x0:-x1,x1:-x0,s0,s1})
}
blocks.push({x0:-far,x1:far,s0:-far,s1:12},{x0:-far,x1:far,s0:1065,s1:far})
gap(50.75,far,-far,far)
gap(11.65,far,-far,57)
gap(11.65,far,1031,far)
for(let i=0;i<=16;i++)gap(11.65,33.25,i?64*i+6.75:-far,i<16?64*(i+1)-6.75:far)

const eps=1e-10
function clip(h,x,s,dx,ds,x0,x1,s0,s1,inside=false) {
  // A parallel sweep along the open face is legal, even from its corner.
  const X=x+dx,S=s+ds
  if(Math.max(x,X)<=x0||Math.min(x,X)>=x1||Math.max(s,S)<=s0||Math.min(s,S)>=s1)return
  const side=dx>0?x0:x1,end=ds>0?s0:s1
  const tx=dx?(side-x)/dx:-far
  const ts=ds?(end-s)/ds:-far
  const time=Math.max(tx,ts)
  if((time< -eps&&!inside)||time>h.t+eps)return
  const leave=Math.min(dx?((dx>0?x1:x0)-x)/dx:far,ds?((ds>0?s1:s0)-s)/ds:far)
  if(leave<=Math.max(time,0)+eps)return
  if(inside)h.exit=Math.min(1,leave)
  if(time<h.t-eps)h.side=h.end=null
  h.t=Math.max(0,Math.min(time,h.t))
  if(tx>=ts-eps)h.side=side
  if(ts>=tx-eps)h.end=end
}

export function sweep(h,x,s,dx,ds,room=0) {
  h.t=1
  h.side=h.end=null
  for(const b of blocks)
    clip(h,x,s,dx,ds,b.x0+room,b.x1-room,b.s0+room,b.s1-room)
  return h.t
}

// Soften the silhouette of a block before the orbit ray crosses a corner.
// A single ray is discontinuous at a grazing angle. A nearby corner that
// nearly lines up with the arm starts to shorten it before that happens.
const room=.48,corners=[]
for(const b of blocks){
  for(const x of [b.x0+room,b.x1-room])for(const s of [b.s0+room,b.s1-room])
    if(Number.isFinite(x+s))corners.push({x,s})
}
const boom={}
export function wallRoom(a,q,c,reach) {
  let available=reach*sweep(boom,a.x,a.s,q*reach,-c*reach,room)
  for(const p of corners) {
    const ds=p.s-a.s
    if(Math.abs(ds)>=available)continue
    const dx=p.x-a.x,d2=dx*dx+ds*ds
    if(d2>=available*available)continue
    const along=q*dx-c*ds
    if(along<=0)continue
    const d=Math.sqrt(d2),miss=Math.abs(c*dx+q*ds)
    // Even at speed a corner 60 degrees off the arm is a different
    // direction. The same geometry should give the same clearance when
    // accelerating, braking or changing which way the chair is facing.
    const t=Math.atan2(miss,along)/(Math.PI/3)
    if(t>=1)continue
    // A close corner needs a gradual release. Increase it with the
    // squared distance to avoid tucking the lens behind a far facade.
    const release=t*(10+d2)/(10+d2*t)
    available=Math.min(available,d+Math.max(1.7*miss,(reach-d)*release))
  }
  return available
}

// A ramp is a wedge. Its skin is low enough to see over on one side
// and high enough to hide a whole rider on the other. Test both ends of
// the chord under the camera arm, including rays starting above a deck.
const board={}
function clearance(a,r,ds,d) {
  const s=a.s+ds
  const height=ground(s)+r.rise*(1+(s-r.s)/r.run)
  return (height+.15-(a.y+1.5))/Math.max(.001,d)
}

export function rampSlope(a,q,c,reach) {
  let m=-Infinity
  if(Math.abs(a.x)>9+reach)return m
  for(const r of RAMP) {
    if(a.s>r.s+reach||a.s<r.s-r.run-reach)continue
    board.t=1
    board.exit=null
    clip(board,a.x,a.s,q*reach,-c*reach,r.x-r.w/2,r.x+r.w/2,r.s-r.run,r.s,true)
    if(board.exit===null)continue
    const u=reach*board.t,v=reach*board.exit
    m=Math.max(m,clearance(a,r,-c*u,u),clearance(a,r,-c*v,v))
  }
  return m
}

const wheel=.36
const hit={}
export function slide(a,dt) {
  let impact=0
  // After first contact the rest of the tick can still travel along the
  // other axis. A second hit uses up the last free direction.
  for(let i=0;i<2&&dt>0;i++){
    const {x,s,vx,vs}=a,dx=vx*dt,ds=vs*dt
    sweep(hit,x,s,dx,ds)
    // An uphill rider meets the tall plank at the back. The low end can
    // be rolled across from either side. An airborne rider can clear it.
    if(Math.abs(x)<10)for(const r of RAMP) {
      if(s>r.s+1||s<r.s-r.run-1)continue
      const step=a.y-ground(s)+.24
      if(step>=r.rise)continue
      const from=r.s-r.run+r.run*step/r.rise
      clip(hit,x,s,dx,ds,r.x-r.w/2-wheel,r.x+r.w/2+wheel,from,r.s+wheel)
    }
    a.x=hit.side??(x+dx*hit.t)
    a.s=hit.end??(s+ds*hit.t)
    if(hit.side!=null){impact=Math.max(impact,Math.abs(vx));a.vx=0}
    if(hit.end!=null){impact=Math.max(impact,Math.abs(vs));a.vs=0}
    dt*=1-hit.t
  }
  return impact
}
