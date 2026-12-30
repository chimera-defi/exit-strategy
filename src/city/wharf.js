// Fishing sheds seen at speed. The low shutters are open: each counter
// occupies its own deep bay between the pier posts, behind a canvas shade.
const {PI,sin,cos,hypot,atan2,abs,max}=Math
const tau=2*PI,sides=[-1,1]
const rope=0xd4a15b,iron=0x203142,cream=0xffe6ac,glass=0x214760
const wood=0x975139,beam=0x633831,ice=0xb3ded8,orange=0xfc5628
// Clapboards, sun, shadow, trim, canvas, metal roof.
const sheds=[
 [0xbd4033,0xe56447,0x762933,0xffdb87,0x189b99,0x35485a],
 [0x235874,0x357687,0x173449,0x9bdcd6,0xf4af31,0xc35439],
 [0x2d958c,0x61b8a2,0x15525e,0xffd662,0xed5646,0x385968],
 [0xd68b33,0xf4b348,0xa54a2d,0xffefcf,0xd63131,0x277779]
]
function boards(b,x,y,w,h,z,c){
 const n=Math.ceil(h/.253)
 for(let j=0;j<n;j++){
  const y0=y+j*h/n,t=y0+h/n-.012,l=x-w/2,r=x+w/2
  const p=[[l,y0,z],[r,y0,z],[r,t,z-.019],[l,t,z-.019]]
  b.face(p,b.r()<.21?c[1]:c[0])
  b.face([p[3],p[2],[r,t+.012,z],[l,t+.012,z]],c[2])
  // Single worn streak along an exposed board edge.
  const a=x+(b.r()-.5)*w*.67
  b.face([[a-.15*w,y0+.018,z+.003],[a+.14*w,y0+.025,z+.003],[a,y0+.037,z+.003]],c[1])
 }
}

// The exposed rims are rolled metal. Give the reveal a dark interior.
function round(b,x,y,z,r,life,c){
 const n=life?20:24
 const at=(i,k,d)=>[x+r*k*cos(i*tau/n),y+r*k*sin(i*tau/n),z+d]
 for(let j=0;j<n;j++){
  const color=life?(j%5<2?cream:orange):c[3]
  const inner=life?.59:.81
  b.face([at(j,1,0),at(j+1,1,0),at(j+1,1,.083),at(j,1,.083)],c[2])
  b.face([at(j,1,.083),at(j+1,1,.083),at(j+1,inner,.103),at(j,inner,.103)],color)
  b.face([at(j,inner,.103),at(j+1,inner,.103),at(j+1,inner,0),at(j,inner,0)],iron)
  if(!life)b.face([[x,y,z+.016],at(j,inner,.016),at(j+1,inner,.016)],j<12?glass:iron)
 }
 if(!life){
  b.box(x,y,z+.053,r*1.65,.047,.05,cream)
  b.box(x,y,z+.056,.047,r*1.65,.046,cream)
 }
}

function fish(b,x,y,z,a,d,m){
 // Cut silver flanks, a darker back, a forked tail and one glint.
 const v=(u,h,depth=0)=>[x+d*(u*cos(a)-h*sin(a)),y+u*sin(a)+h*cos(a),z+depth]
 const face=(q,col)=>b.face(d>0?q:q.reverse(),col)
 const nose=v(.259,.003),top=v(.046,.109),low=v(.026,-.086)
 const fin=v(-.177,.006),ridge=v(.08,.013,.081)
 face([fin,ridge,top],glass)
 face([top,ridge,nose],m)
 face([low,nose,ridge],cream)
 face([fin,low,ridge],m)
 const notch=v(-.25,0),base=v(-.126,0)
 face([v(-.29,.102),notch,base],m)
 face([notch,v(-.29,-.079),base],m)
 face([v(.16,.018,.052),v(.192,.027,.052),v(.174,.05,.052)],iron)
}
function counter(b,x,w,y,roof,c,k){
 const {box,rod}=b
 // Tiled back, louvres and pendant work light inside the opening.
 box(x,(roof+y)/2,-.949,w-.02,roof-y,.11,iron)
 b.window(x,y+(roof-y)*.39,-.886,w-.33,(roof-y)*.61,c[2],0,4,12+k+(x>0?16:0))
 for(let j=0;j<3;j++)box(x,roof-.086-j*.121,-.037,w,.105,.174,j===2?c[3]:c[0])
 rod([x,roof,-.36],[x,roof-.526,-.36],.021,iron,4)
 box(x,roof-.549,-.36,.452,.093,.37,c[4])
 box(x,roof-.63,-.36,.292,.081,.224,0xffd271)
 box(x,(y+b.base)/2,-.226,w,y-b.base,1.39,c[2])
 boards(b,x,b.base,w,y-b.base,.504,c)
 box(x,y,.144,w+.046,.136,1.044,wood)
 box(x,y+.075,.135,w+.088,.046,1.116,cream)
 for(const s of sides){
  const u=x+s*w*.245,slot=w*.45
  box(u,y+.174,.214,slot,.149,.793,beam)
  box(u,y+.235,.192,slot-.067,.062,.64,ice)
  box(u,y+.211,.611,slot,.158,.046,rope)
  box(u,y+.333,-.153,slot,.231,.055,wood)
  for(const d of sides)box(u+d*slot*.491,y+.258,.207,.04,.192,.761,wood)
  for(let j=0;j<3;j++)fish(b,u+(j-1)*slot*.313,y+.337,.39+.041*(j%2),.18+.14*b.r(),s,
   (j+k)%3?0x77bcbf:0xfa7350)
 }
 // Scalloped ticking, deep enough to read its underside on the approach.
 const shade=roof-.169,front=shade-.39,n=11
 for(let j=0;j<n;j++){
  const l=x-w/2+j*w/n,r=l+w/n,m=j%2?cream:c[4]
  b.face([[l,front,1.301],[r,front,1.301],[r,shade,.015],[l,shade,.015]],m)
  b.face([[l,shade-.026,.015],[r,shade-.026,.015],[r,front-.026,1.301],[l,front-.026,1.301]],j%2?0xd4ac84:c[2])
  for(let k=0;k<4;k++){
   const a=k/4,d=(k+1)/4
   const hem=t=>[l+t*w/n,front-.124-.112*sin(PI*t),1.324]
   b.face([hem(a),hem(d),[l+d*w/n,front,1.301],[l+a*w/n,front,1.301]],m)
  }
 }
 for(const s of sides){
  const a=x+s*(w/2-.039)
  rod([a,shade-.92,.047],[a,front-.01,1.295],.023,iron)
 }
}

function gallery(b,y,c,cell){
 const {w,box,rod}=b,r=w*.5-.416
 box(0,y-.065,.634,w-.5,.136,1.34,wood)
 box(0,y-.144,1.279,w-.386,.23,.112,c[2])
 box(0,y-.219,1.337,w-.336,.049,.048,cream)
 for(let j=0;j<=8;j++){
  const x=r*(j*.25-1)
  box(x,y+.462,1.218,.072,1.098,.089,iron)
  if(j%2===0)box(x,y-.182,.648,.118,.128,1.23,beam)
 }
 for(const h of [.46,.952]){
  const m=h>.8?c[3]:iron
  box(0,y+h,1.217,r*2+.16,.062,.088,m)
  for(const s of sides)box(s*r,y+h,.639,.061,.061,1.101,m)
 }
 for(const s of sides){
  const u=r*.71*s
  round(b,u,y+.506,1.298,.408,true,c)
  // Sagging ropes between the posts, with painted net floats.
  const a=s*r*.25
  const p=t=>[a*(t+1),y+.86-.206*sin(t*PI),1.241]
  for(let j=0;j<4;j++)rod(p(j/4),p((j+1)/4),.017,rope,4)
  for(let j=1;j<=3;j++){
   const [x,h,z]=p(j/4)
   rod([x,h-.078,z],[x,h+.07,z],.05,j===2?c[4]:cream,6)
  }
 }
 // The fascia sits under the walk, with a second sign square to traffic.
 const sign=y-.735
 box(0,sign,1.403,3.83,1.195,.142,c[2])
 box(0,sign,1.491,3.693,1.105,.046,c[3])
 b.pane(0,sign,1.52,3.551,1.035,0,cell,2)
 const x=b.side*(r+.077),h=y-.578
 box(x,h+.394,.758,.082,.084,1.475,iron)
 box(x,h,.833,.14,.488,1.41,c[2])
 for(const z of [.377,1.284])box(x,h+.287,z,.057,.21,.061,rope)
 for(const d of sides)b.pane(x+d*.076,h,.833,1.351,.394,d*PI/2,cell,2)
}

function roofline(b,y,depth,c,kind){
 const {w,box,rod,face}=b,half=w*.5,h=kind===1?2.36:kind===3?1.83:2.026
 const n=kind%2?2:12
 // Bowstring trusses over the cold stores and gabled packing sheds.
 const section=(j,z,e=0)=>{
  const t=2*j/n-1
  return [t*half,y+h*(n===2?1-abs(t):1-t*t)+e,z]
 }
 for(let j=0;j<n;j++){
  const p=section(j,.01),q=section(j+1,.01)
  face([p,q,section(j+1,-depth),section(j,-depth)],c[5])
  face([q,p,section(j,.59),section(j+1,.59)],c[5])
  face([section(j,0,-.179),section(j+1,0,-.179),section(j+1,.59,-.179),section(j,.59,-.179)],c[2])
  face([section(j,.59,-.179),section(j+1,.59,-.179),section(j+1,.59),section(j,.59)],c[3])
  const a=[p[0],y,0],d=[q[0],y,0]
  const panel=[a,d]
  if(j+1<n)panel.push(section(j+1,0))
  if(j>0)panel.push(section(j,0))
  face(panel,c[0])
  face(panel.map(([x,v])=>[x,v,-depth]).reverse(),c[2])
 }
 box(0,y-.065,.12,w-.029,.195,.38,c[2])
 box(0,y-.206,.136,w-.071,.062,.418,c[3])
 for(const s of sides){
  for(let i=1;i<=4;i++){
   const u=i*.167,x=s*half*u,dy=h*(n===2?1-u:1-u*u)
   box(x,y+dy*.453,.025,.076,dy*.906,.089,c[2])
  }
 }
 round(b,0,y+.804,.058,.526,false,c)
 if(kind%2===0){
  // Raised ventilation monitor and clerestory.
  box(0,y+h+.162,-depth*.38,2.4,.527,depth*.72,c[2])
  box(0,y+h+.452,-depth*.38,2.71,.135,depth*.74,c[5])
  for(let i=-2;i<=2;i++)box(.42*i,y+h+.202,-depth*.02,.346,.215,.043,c[3])
 }else{
  const x=b.side*half*.51,a=y+h*.49
  box(x,a+.346,-1.157,.517,1.122,.609,iron)
  box(x,a+.839,-1.157,.692,.155,.718,c[5])
 }
 // Ribbed Fresnel lamp on a narrow post above the eave.
 const x=b.side*half*.835,k=y+h*(n===2?.165:.303)
 rod([x,k-.08,-.51],[x,k+1.174,-.51],.069,iron,7)
 for(const [a,d,r,m] of [[.913,.995,.246,c[2]],[.995,1.354,.174,0xffae35],[1.354,1.44,.218,c[2]]])
  rod([x,k+a,-.51],[x,k+d,-.51],r,m,9)
 box(x,k+1.47,-.51,.274,.097,.274,c[5])
}

export function wharf(b){
 const {box,base,w,floors}=b,L=w/2,kind=((b.i%4)+4)%4,c=sheds[kind]
 const deck=4.18+max(0,b.ground(-L)-.521,b.ground(L)-.521)
 const depth=10.4+b.r()*3.32,level=2.918+b.r()*.242
 const height=deck+level*(floors-1)
 // Keep solid, flush end walls all the way to the eave for the murals.
 box(0,(base+deck)/2,-(depth+1)/2,w,deck-base,depth-1,c[2])
 box(0,(deck+height)/2,-depth/2,w,height-deck,depth,c[2])
 const inner=1.42,outer=L-.691,width=outer-inner
 const pier=(x,a)=>box(x,(base+deck)/2,-.5,a,deck-base,1,c[0])
 pier(0,inner*2)
 for(const s of sides){
  pier(s*(outer+L)/2,L-outer)
  const x=s*(outer+inner)/2
  const high=max(b.ground(x-width/2),b.ground(x+width/2))
  counter(b,x,width,high+.774,deck-.46,c,kind)
  for(const a of [s*(inner-.089),s*(outer+.1)]){
   box(a,(base+deck)/2,.072,.191,deck-base,.188,c[2])
   box(a,(base+deck)/2,.178,.085,deck-base,.038,c[3])
  }
  const foot=s*(outer+.5)
  box(foot,(base+deck)/2,.023,.379,deck-base,.068,c[1])
  b.rod([foot,deck-1.026,.061],[foot,deck-.172,1.188],.055,iron,4)
 }
 box(0,1.592,.054,2.452,3.22,.142,c[2])
 b.window(0,1.636,.124,2.22,2.946,c[3],0,2,32+kind)
 box(0,.394,.233,2.163,.42,.103,c[0])
 for(const s of sides)box(s*.128,1.241,.258,.049,.55,.084,rope)
 for(let j=0;j<floors-1;j++){
  const y=deck+level*j
  boards(b,0,y,w-.037,level,.029,c)
  const count=j?1:2
  for(let k=-count;k<=count;k++){
   const x=k*w*(j?.31:.192)
   const door=k===0&&j===0
   b.window(x,y+(door?1.164:1.518),.036,w*(door?.132:j?.256:.15),door?2.246:1.621,cream,0,door?2:3)
   box(x,y+2.42,.122,w*(j?.276:.167),.108,.303,c[2])
  }
  if(j)box(0,y,.057,w-.021,.154,.192,c[2])
 }
 gallery(b,deck,c,12+kind)
 roofline(b,height,depth,c,kind)
 return {height,depth}
}
