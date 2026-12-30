import {TAU,canopy,fold,disc,globe,gold,steel} from './kit.js'

const pine=0x1f6b45, pineDark=0x175238, cream=0xf4e6b8
const terra=0xc85a32, terraLight=0xe07a48, soil=0x54351f
const stem=0x2f8f3a, leafDark=0x23752c, leafLight=0x59b84a
const petalGold=0xffc41f, petalHot=0xffe04a, petalAmber=0xf08a16

const {cos,sin}=Math

function leafPts(B,T,W,z,sign){
 const dx=T[0]-B[0],dy=T[1]-B[1],len=Math.hypot(dx,dy)||1
 const ex=dx/len,ey=dy/len,nx=-ey,ny=ex
 const ts=[.04,.24,.48,.72,.94], ws=[.28,.95,1,.74,.18]
 const pts=[]
 for(let i=0;i<ts.length;i++)pts.push([B[0]+dx*ts[i]+nx*W*ws[i],B[1]+dy*ts[i]+ny*W*ws[i],z])
 pts.push([T[0],T[1],z])
 for(let i=ts.length-1;i>=0;i--)pts.push([B[0]+dx*ts[i]-nx*W*ws[i],B[1]+dy*ts[i]-ny*W*ws[i],z])
 return sign<0?pts.reverse():pts
}

function leaf(node,B,T,W,color,rib,z){
 fold(node,leafPts(B,T,W,z-.022,1),color,-.016)
 fold(node,leafPts(B,T,W,z+.022,-1),color,.016)
 node.rod([B[0],B[1],z+.03],[B[0]+(T[0]-B[0])*.82,B[1]+(T[1]-B[1])*.82,z+.03],.011,rib,5)
}

function petalPts(cx,cy,a,rIn,rOut,W,z,sign){
 const ux=cos(a),uy=sin(a),vx=-uy,vy=ux,span=rOut-rIn
 const ds=[.02,.20,.44,.68,.90], ws=[.45,.95,1,.78,.34]
 const pts=[]
 for(let i=0;i<ds.length;i++){
  const r=rIn+span*ds[i],w=W*ws[i]
  pts.push([cx+ux*r+vx*w,cy+uy*r+vy*w,z])
 }
 pts.push([cx+ux*rOut,cy+uy*rOut,z])
 for(let i=ds.length-1;i>=0;i--){
  const r=rIn+span*ds[i],w=W*ws[i]
  pts.push([cx+ux*r-vx*w,cy+uy*r-vy*w,z])
 }
 return sign<0?pts.reverse():pts
}

function petalRing(node,cx,cy,n,rIn,rOut,W,z0,thick,cols,phase){
 for(let i=0;i<n;i++){
  const a=phase+i*TAU/n
  const color=cols[i%cols.length]
  fold(node,petalPts(cx,cy,a,rIn,rOut,W,z0-thick*.5,1),color,-.026)
  fold(node,petalPts(cx,cy,a,rIn,rOut,W,z0+thick*.5,-1),color,.026)
 }
}

export function garden(b,act){
 // Pine counter with a chunky gold lip tucked onto the shared carriage.
 b.box(0,.934,0,2.28,.060,1.16,pine)
 b.box(0,.942,0,2.12,.018,.98,pineDark)
 for(const f of [-1,1]){
  b.box(0,.936,f*.596,2.34,.066,.050,gold)
  b.box(f*1.148,.936,0,.044,.066,1.24,gold)
 }
 b.box(0,.966,.40,.88,.052,.16,pineDark)
 b.box(0,.968,.482,.90,.030,.030,gold)

 // Keep the little seedling in shade and give the sunflower full sun.
 canopy(b,.515,1.769,1.276,.785,5,pine,cream,-.172)
 for(const [x,z,h] of [[-.06,-.28,1.866],[1.046,-.28,1.675]]){
  b.cap(x,.965,z,.040,h-.965,gold,6)
  b.cap(x,.965,z,.062,.075,steel,7)
 }

 // Sunflower pot: terracotta body, cream painterly stripes, heavy rim.
 b.cap(-.48,.97,-.02,.265,.075,terraLight,12,.29)
 b.cap(-.48,1.035,-.02,.29,.115,terra,12,.335)
 for(const a of [-1.05,-.52,0,.52,1.05]){
  const r=.312
  b.box(-.48+sin(a)*r,1.092,-.02+cos(a)*r,.060,.115,.030,cream,a)
 }
 b.cap(-.48,1.14,-.02,.365,.065,terraLight,12,.386)
 b.cap(-.48,1.20,-.02,.342,.040,soil,12)
 for(const [x,z] of [[-.57,0],[-.41,.04],[-.50,-.09]]){
  b.box(x,1.238,z,.035,.016,.035,0x3d2616,.4,0)
 }

 // Tiny companion: seed body cracking out of a soil mound with one sprout.
 b.cap(.57,.97,.10,.23,.085,soil,10,.155)
 b.cap(.57,.972,.10,.245,.025,terraLight,10,.235)
 globe(b,.57,1.15,.10,.14,.145,.125,0x6b4427,12,6)
 for(const [x,y] of [[.515,1.18],[.625,1.18]]){
  disc(b,x,y,.224,.034,.022,cream,10)
  disc(b,x+(x<.57?.008:-.008),y-.006,.243,.018,.016,0x24140c,8)
 }
 for(const x of [.495,.645])disc(b,x,1.135,.218,.026,.014,0xd9754d,8)
 b.rod([.548,1.118,.229],[.57,1.103,.236],.010,0x2c170d,5)
 b.rod([.57,1.103,.236],[.592,1.118,.229],.010,0x2c170d,5)
 b.cap(.57,1.285,.10,.030,.095,stem,7,.024)
 leaf(b,[.57,1.37,.10],[.415,1.47,.075],.078,leafDark,leafLight,.10)
 leaf(b,[.57,1.37,.10],[.765,1.45,.125],.068,leafLight,stem,.10)
 leaf(b,[.57,1.34,.10],[.575,1.49,.10],.050,stem,leafLight,.10)

 // Paper seed packets fanning up from the counter tray.
 const packets=[
  [.14,1.085,.405,-.06,0xf4e6b8,pine],
  [.31,1.095,.405,.05,0xe8cf9a,0xd66a2c],
  [.48,1.085,.405,-.04,0xf4e6b8,0x3a8f45],
  [.65,1.095,.405,.06,0xe8cf9a,pine]
 ]
 for(const [x,y,z,roll,paper,ink] of packets){
  b.box(x,y,z,.155,.235,.028,paper,0,roll)
  b.box(x,y+.020,z+.017,.115,.115,.008,ink,0,roll)
  b.box(x,y+.075,z+.018,.125,.022,.008,cream,0,roll)
  for(const [dx,dy] of [[-.034,-.055],[.028,-.048],[0,-.084]]){
   disc(b,x+dx,y+dy,z+.023,.012,.007,ink,6)
  }
  if(ink===pine)disc(b,x+.02,y-.005,z+.024,.028,.008,gold,10)
  else disc(b,x,y+.025,z+.024,.030,.008,gold,10)
 }

 // Live sunflower head and upper stem; pivot sits in the soil.
 act.cap(0,-.07,0,.047,.52,stem,8,.038)
 leaf(act,[-.02,.11,0],[-.43,.24,0],.115,leafDark,leafLight,0)
 leaf(act,[.03,.28,0],[.36,.40,0],.080,leafLight,stem,0)
 leaf(act,[-.02,.33,0],[-.26,.46,0],.058,stem,leafDark,0)

 const hy=.44
 petalRing(act,0,hy,14,.135,.292,.061,0,.048,[petalAmber,petalGold],-.12)
 petalRing(act,0,hy,12,.122,.238,.052,.030,.052,[petalGold,petalHot],.14)
 disc(act,0,hy,.060,.175,.065,0xffd23a,20)
 disc(act,0,hy,.105,.152,.050,0x6b3211,20)
 for(const x of [-.060,.060]){
  disc(act,x,hy+.052,.134,.044,.022,cream,12)
  disc(act,x+(x<0?.008:-.008),hy+.045,.149,.023,.016,0x24140c,8)
 }
 for(const x of [-.102,.102])disc(act,x,hy-.025,.136,.030,.014,0xd9754d,8)
 const smile=[[-.084,.405],[-.055,.372],[0,.356],[.055,.372],[.084,.405]]
 for(let i=0;i<smile.length-1;i++){
  act.rod([smile[i][0],smile[i][1],.148],[smile[i+1][0],smile[i+1][1],.148],.010,0x2c170d,5)
 }

 return function(model,t){
  const s=Math.sin
  model.position.set(-.48+.012*s(t*1.7),1.232+.010*s(t*2.6),-.02+.012*s(t*1.3))
  model.rotation.set(.024*s(t*2.1),.095*s(t*1.25),.054*s(t*1.55)+.016*s(t*2.9))
 }
}
