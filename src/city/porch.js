// The rear gallery and stair share the same high newel. The plate beneath
// the gallery belongs to the house. The landing door opens against the wall.
export function porch(b,deck,c){
 const [body,panel,cream,ink,accent,door]=c
 const left=-2.49,right=-.55,foot=b.w/2-.23
 const z=1.282,run=foot-right,ground=b.ground(foot)
 const drop=deck-ground
 // On a steep block allow a steeper flight, keeping a useful tread.
 const count=Math.min(Math.ceil(drop/.188),Math.floor(run/.18))
 const dx=run/count,dy=drop/(count+1)
 const line=x=>deck-(drop-dy)*(x-right)/run
 const angle=-Math.atan2(drop-dy,run)
 const length=Math.hypot(run,drop-dy)
 const rail=(x,y,u,h,v,r,color,n=4)=>b.rod([x,y,v],[u,h,v],r,color,n)
 // A solid sill scribed to the slope under the last tread.
 const l=foot-dx,r=foot-.004,h=ground+dy-.05
 const sill=v=>[[l,b.ground(l),v],[r,b.ground(r),v],[r,h,v],[l,h,v]]
 const a=sill(.218),e=sill(1.235)
 b.face(e,panel)
 b.face(a.slice().reverse(),panel)
 b.face([e[1],a[1],a[2],e[2]],ink)
 b.face([a[0],e[0],e[3],a[3]],ink)
 for(let j=0;j<count;j++){
  const x=right+dx*(j+.5),y=deck-(j+1)*dy
  const cut=x-dx/2-.011,nose=x+dx/2+.011
  const top=[[cut,y,1.272],[nose,y,1.272],[nose,y,.189],[cut,y,.189]]
  const low=top.map(([u,h,v])=>[u,h-.066,v])
  b.face(top,j%2?panel:door)
  b.face(low.slice().reverse(),ink)
  b.face([top[3],low[3],low[0],top[0]],panel)
  // Bright leading nose wraps across the end grain.
  const lip=[nose,y-.045,1.272],back=[nose,y-.045,.189]
  b.face([lip,back,top[2],top[1]],accent)
  b.face([low[1],low[2],back,lip],panel)
 }
 // Painted closed strings with plumb cuts at both ends.
 for(const v of [.181,z]){
  const side=w=>[[right,deck-.278,w],[foot,ground,w],[foot,ground+dy+.036,w],[right,deck+.036,w]]
  const back=side(v-.06),front=side(v+.06)
  b.face(front,panel)
  b.face(back.slice().reverse(),panel)
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   b.face([front[j],back[j],back[k],front[k]],j===2?cream:ink)
  }
 }
 const centre=(foot+right)/2
 b.box(centre,line(centre)-.014,z+.071,length,.054,.03,cream,0,angle)
 b.box(centre,line(centre)+.917,z,length,.094,.116,door,0,angle)
 rail(right,deck+.864,foot,ground+dy+.864,z,.031,accent)
 rail(right,deck+.893,foot,ground+dy+.893,.141,.04,cream,6)
 // Spindles and split lozenges cut in two shades of paint.
 function spindle(x,y,ornate){
  rail(x,y,x,y+.888,z,.031,cream)
  if(!ornate)return
  const p=[x,y+.251,z],q=[x,y+.702,z],m=[x,y+.483,z+.058]
  for(const s of [-1,1]){
   const wing=[x+s*.078,y+.483,z]
   b.face([p,s<0?m:wing,s<0?wing:m],s<0?accent:body)
   b.face([q,s<0?wing:m,s<0?m:wing],s<0?cream:accent)
  }
 }
 for(let i=1;i<count;i++){
  const x=right+dx*i
  spindle(x,line(x),i%2===1)
 }
 // Banded fascia, projecting crown and braced gallery.
 const mid=(left+right)/2
 b.box(mid,deck-.135,1.329,2.053,.168,.104,panel)
 b.box(mid,deck-.206,1.33,2.072,.043,.125,accent)
 for(const x of [left,right-.094]){
  b.box(x,deck-.248,.711,.123,.16,1.302,ink)
  b.box(x,deck-.909,.057,.174,.26,.114,ink)
  b.rod([x,deck-.94,.066],[x,deck-.281,1.151],.09,cream,4)
  b.rod([x,deck-.582,.541],[x,deck-.324,.554],.055,panel,4)
 }
 b.box(mid,deck+.916,z,right-left,.101,.15,door)
 b.box(mid,deck+.11,z,right-left,.116,.095,panel)
 for(let i=1;i<10;i++)spindle(left+i*(right-left)/10,deck+.033,true)
 b.box(left,deck+.908,.669,.124,.103,1.256,door)
 for(let i=1;i<6;i++)b.rod([left,deck,.201*i],[left,deck+.89,.201*i],.031,cream,4)
 for(const x of [left,right,foot]){
  const y=x===foot?ground+dy:deck
  b.box(x,y+.498,z,.146,1.022,.146,ink)
  b.box(x,y+.255,z,.176,.47,.183,body)
  b.box(x,y+.502,z,.19,.058,.191,cream)
  b.box(x,y+1.018,z,.218,.088,.211,cream)
  b.box(x,y+1.153,z,.157,.157,.157,accent,0,Math.PI/4)
 }
}
