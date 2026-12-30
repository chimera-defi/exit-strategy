// The downhill end shows the stone basement. Upstairs, the same joinery
// goes around all three faces of the oriel, including the mitred returns.
const paint=[
 // body, panel, sash, cornice shadow, piping, front door
 [0x489c96,0x30717a,0xffefbf,0x183e53,0xffb64c,0xa93434],
 [0xe78870,0xb95045,0xffe6ae,0x5c3046,0x93d7c6,0x205065],
 [0x8c86bc,0x615788,0xffead5,0x362b4c,0xf5a653,0x972d4a],
 [0xe7b14a,0xbc6835,0xfff0cf,0x543044,0x86d2b0,0x236352],
 [0x74a7c7,0x456791,0xfff1cc,0x22334b,0xf68b65,0xd55938],
 [0xb1bd71,0x678768,0xffe1ad,0x2b484d,0xe37556,0x7d2632],
 [0xcb7090,0x8c445d,0xffebbe,0x532c49,0x81d0ce,0x185464]
]
const {sin,cos,atan2,hypot,PI}=Math
const slate=0x323949,copper=0x977154,bronze=0xdb9d45,glass=0x29445b
export function painted(b){
 const {w,base}=b,i=((b.i%21)+21)%21,L=w/2,levels=Math.min(3,Math.max(2,b.floors))
 const [body,panel,cream,ink,accent,door]=paint[i%paint.length]
 const variant=i%3,grade=b.ground(L)-b.ground(-L)
 const sign=Math.abs(grade)<.12?(i%2?1:-1):Math.sign(grade)
 const floor=Math.max(b.ground(L),b.ground(-L))+.78+.12*b.r()
 const pitch=3.23+.24*b.r(),top=floor+pitch*levels,depth=10.4+b.r()*2.2
 const cx=-w*.178,bay=w*.265,entry=w*.292,porch=w*.32
 const box=(x,y,z,a,h,d,m,yaw=0,roll=0)=>b.box(x*sign,y,z,a,h,d,m,yaw*sign,roll*sign)
 const win=(x,y,z,a,h,m,yaw=0,split=2)=>b.window(x*sign,y,z,a,h,m,yaw*sign,split)
 const flip=([x,y,z])=>[x*sign,y,z]
 const face=(v,m)=>b.face((sign===1?v:v.slice().reverse()).map(flip),m)
 const rod=(a,c,r,m,n)=>b.rod(flip(a),flip(c),r,m,n)
 const band=(y,h,d,m)=>box(0,y,d/2-.022,w-.018,h,d,m)
 // A full party wall behind a deeply recessed porch, solid stone below.
 const cut=entry-porch/2,far=entry+porch/2
 box(0,(floor+base)/2,-depth/2,w-.024,floor-base,depth,ink)
 box(0,(top+floor)/2,-(depth+1)/2,w-.024,top-floor,depth-1,body)
 box((cut-L)/2,floor+pitch/2,-.515,L+cut-.016,pitch,1.03,body)
 box((far+L)/2,floor+pitch/2,-.515,L-far-.016,pitch,1.03,panel)
 box(0,(top+floor+pitch)/2,-.511,w-.024,top-floor-pitch,1.022,body)
 const stone=b.pick([0x847379,0x73656a,0x71605c])
 const n=Math.ceil(w/.86)
 for(let j=0;j<n;j++)box((j+.5)*w/n-L,(base+floor)/2,.043,w/n-.018,floor-base-.008,.11,stone)
 band(floor-.107,.165,.21,panel)
 band(floor-.024,.064,.26,cream)
 for(const x of [cx-.81,cx+.81]){
  const h=floor-b.ground(sign*x)
  if(h>1.16)win(x,floor-.686,.098,1.16,.54,ink)
 }
 // Narrow weatherboard lines stop at the porch reveals.
 for(let k=0;k<levels;k++){
  const y=floor+k*pitch
  for(let j=1;j<12;j++){
   const h=y+j*pitch/12
   const x=k?L:cut
   face([[-L+.02,h,.018],[x-.01,h,.018],[x-.01,h+.019,.018],[-L+.02,h+.019,.018]],panel)
  }
  for(const x of [-L+.14,L-.14]){
   box(x,y+pitch/2,.055,.232,pitch,.102,cream)
   box(x,y+pitch/2,.114,.081,pitch,.024,panel)
  }
  if(k){
   band(y-.084,.198,.227,ink)
   band(y+.034,.064,.288,cream)
   const wide=variant===1
   const width=wide?porch*.78:porch*.387
   for(const x of wide?[entry]:[entry-porch*.208,entry+porch*.208]){
    win(x,y+1.623,.011,width,1.92,cream,0,wide?3:1)
   }
   box(entry,y+2.67,.121,porch*.9,.14,.26,ink)
   box(entry,y+2.766,.132,porch*.94,.06,.29,accent)
   box(entry,y+.509,.118,porch*.9,.11,.25,cream)
  }
 }
 // Chamfered bay from its shadowed, corbelled underside to the roof.
 const rise=variant===1?1.26:1.16,flat=bay*(variant===2?.51:.58)
 const line=(r,y)=>[[-bay-r,0],[-flat-r*.55,rise+r],[flat+r*.55,rise+r],[bay+r,0]].map(([x,z])=>[cx+x,y,z])
 const fold=(lo,hi,m)=>{
  for(let j=0;j<3;j++)face([lo[j],lo[j+1],hi[j+1],hi[j]],m)
 }
 const mould=(y,h,r,m)=>{
  const a=line(r,y),c=line(r,y+h)
  fold(a,c,m)
  fold(line(0,y),a,m)
  fold(c,line(0,y+h),m)
 }
 const foot=floor+.17
 face(line(.013,foot).reverse(),ink)
 fold(line(0,foot),line(0,top),panel)
 for(const s of [-1,1]){
  const x=cx+s*flat*.74
  const corbel=u=>[[u,foot-.58,.109],[u,foot-.147,1.01],[u,foot-.147,.109]]
  const a=corbel(x-.084),c=corbel(x+.084)
  face(a,panel)
  face(c.slice().reverse(),panel)
  face([a[0],c[0],c[1],a[1]],ink)
  box(x,foot-.095,.556,.172,.158,.993,ink)
 }
 for(let k=0;k<levels;k++){
  const y=floor+pitch*k
  mould(y+.163,.118,.10,ink)
  mould(y+.281,.058,.086,accent)
  mould(y+.785,.103,.119,cream)
  mould(y+2.804,.16,.085,ink)
  mould(y+2.964,.066,.132,cream)
  const edge=line(0,y)
  for(let j=0;j<3;j++){
   const [x0,,z0]=edge[j],[x1,,z1]=edge[j+1]
   const dx=x1-x0,dz=z1-z0,len=hypot(dx,dz),yaw=atan2(-dz,dx)
   const p=(u,v,r)=>[(x0+x1)/2+u*cos(yaw)+r*sin(yaw),y+v,(z0+z1)/2-u*sin(yaw)+r*cos(yaw)]
   const [x,cy,z]=p(0,1.838,.001)
   win(x,cy,z,len-.218,1.901,cream,yaw,j===1?2:1)
   for(const s of [-1,1]){
    box(...p(s*(len/2-.071),1.85,.042),.121,1.95,.104,cream,yaw)
    const u=s*(len/2-.071)
    face([p(u-.023,.987,.096),p(u+.023,.987,.096),p(u+.023,2.707,.096),p(u-.023,2.707,.096)],accent)
   }
   // Inset panels, each centred on a two-colour cut jewel.
   const span=len/2-.106
   box(...p(0,.554,.018),span*2,.342,.05,body,yaw)
   for(const s of [-1,1]){
    box(...p(s*(span-.044),.554,.057),.055,.34,.041,cream,yaw)
    face([p(s*.16,.554,.046),p(s*(span-.095),.554-s*.124,.046),p(s*(span-.095),.554+s*.124,.046)],accent)
   }
   const jewel=(a,h,r)=>[p(-a,.554,r),p(0,.554-h,r),p(a,.554,r),p(0,.554+h,r)]
   face(jewel(.242,.162,.055),ink)
   face(jewel(.158,.114,.062),cream)
   face(jewel(.092,.074,.069),accent)
  }
 }
 mould(top-.163,.126,.147,cream)
 mould(top-.037,.086,.18,ink)
 face(line(.18,top+.049),slate)
 // Entry with a glazed transom and paired fielded panels.
 box(entry,floor+.015,-.367,porch-.01,.095,1.31,stone)
 box(entry,floor+1.303,-.941,1.24,2.52,.144,cream)
 box(entry,floor+1.26,-.856,1.025,2.39,.086,door)
 box(entry,floor+2.663,-.94,1.25,.354,.17,ink)
 for(const s of [-1,1]){
  const x=entry+s*.229
  box(x,floor+1.664,-.8,.363,1.142,.042,glass)
  box(x,floor+.575,-.794,.369,.693,.056,ink)
  box(x,floor+.575,-.758,.307,.602,.031,door)
  box(x,floor+2.663,-.843,.395,.241,.031,accent)
 }
 box(entry+.379,floor+1.032,-.748,.079,.102,.136,bronze)
 const length=1.169,start=.284,half=.803
 const steps=Math.ceil((floor+.062-b.ground(sign*entry))/.186)
 const height=(floor+.062-b.ground(sign*entry))/steps
 for(let j=0;j<steps;j++){
  const y=Math.max(base+.014,floor+.062-height*(j+1))
  box(entry,(base+y)/2,start+length*(j+.5)/steps,half*2,y-base,length/steps+.002,stone)
  box(entry,y+.008,start+length*(j+.54)/steps,1.656,.041,length/steps+.028,cream)
 }
 for(const s of [-1,1]){
  const x=entry+s*(porch*.5-.158),z=.225
  // Square plinth, turned post, cushion capital.
  box(x,floor+.352,z,.224,.599,.237,ink)
  box(x,floor+.667,z,.278,.091,.264,cream)
  rod([x,floor+.699,z],[x,floor+pitch-.274,z],.086,cream,8)
  for(const [h,r] of [[.731,.123],[.848,.11],[pitch-.42,.108],[pitch-.321,.13]]){
   rod([x,floor+h,z],[x,floor+h+.069,z],r,accent,8)
  }
  box(x,floor+pitch-.238,z,.275,.117,.287,cream)
  const a=entry+s*.76
  const path=t=>[a,floor+.92-(floor-b.ground(sign*entry))*t,start+length*t]
  for(let j=0;j<=5;j++){
   const [u,h,v]=path(j/5)
   const end=j===0||j===5
   rod([u,Math.max(h-1,base+.058),v],[u,h+.044,v],end?.056:.029,ink)
   if(end)box(u,h+.063,v,.127,.102,.125,accent)
  }
  rod(path(0),path(1),.049,door,7)
  // Brackets meet the beam under the balcony.
  for(let j=0;j<4;j++){
   const d=.421-j*.102
   box(x-s*d,floor+pitch-.256-j*.044,z,.098,.119+j*.089,.134,j%2?panel:ink)
  }
 }
 box(entry,floor+pitch-.104,.165,porch+.089,.25,.494,ink)
 box(entry,floor+pitch+.026,.186,porch+.16,.076,.52,cream)
 // Painted frieze with corbel pairs in the shadow of the roof.
 band(top-.214,.352,.214,ink)
 band(top-.351,.063,.286,accent)
 band(top-.038,.14,.399,cream)
 for(let j=0;j<15;j++){
  const x=(j-7)*(w-.436)/14
  if(Math.abs(x-cx)<bay)continue
  box(x,top-.187,.209,.146,.221,.208,panel)
  box(x,top-.279,.188,.113,.126,.118,cream)
 }
 for(const s of [-1,1]){
  const front=s<0?-depth:.288
  face([[-L,top+.035,front],[L,top+.035,front],[L,top+1.24,-depth*.52],[-L,top+1.24,-depth*.52]].map(([x,y,z])=>[x*s,y,z]),slate)
  const side=[[s*L,top+.035,.288],[s*L,top+1.24,-depth*.52],[s*L,top+.035,-depth]]
  face(s<0?side:side.reverse(),panel)
 }
 box(-cx,top+1.13,-depth*.68,.558,1.72,.837,0x964f42)
 box(-cx,top+1.947,-depth*.68,.649,.144,.92,ink)
 const roof=top+.052
 const peak=variant===1?2.16:variant===2?2.74:2.24
 if(variant===1){
  // Faceted witch's cap with a bent copper lip and a gilt spire.
  const ledge=line(.177,roof),tip=[cx,roof+peak,.417]
  const lift=([x,y,z])=>[x*.795+cx*.205,y+.186,z*.795+.417*.205]
  for(let j=0;j<4;j++){
   const a=ledge[j],c=ledge[(j+1)%4]
   face([a,c,lift(c),lift(a)],copper)
   face([lift(a),lift(c),tip],j===1?ink:slate)
   rod(lift(a),tip,.029,copper)
  }
  rod(tip,[cx,tip[1]+.467,tip[2]],.036,bronze)
 }else{
  const w0=bay+.142,z=rise+.132
  const ridge=[cx,roof+peak,z]
  const end=(s,h=0)=>[cx+s*w0,roof+h,z]
  // Boxed soffit carries the broad gable beyond the angled cheeks.
  box(cx,roof-.049,z*.5,w0*2,.098,z+.036,ink)
  face([end(-1),end(1),ridge],body)
  const rear=([x,y])=>[x,y,-1.825]
  face([rear(end(1)),rear(end(-1)),rear(ridge)],panel)
  for(const s of [-1,1]){
   const [a,c]=s>0?[ridge,end(s)]:[end(s),ridge]
   face([a,c,rear(c),rear(a)],slate)
   const angle=-s*atan2(peak,w0)
   for(const [h,d,m] of [[0,.175,ink],[-.161,.105,cream],[-.28,.045,accent]]){
    box(cx+s*w0*.5,roof+peak*.5+h,z+.024,hypot(w0,peak),d,.096,m,0,angle)
   }
   for(let j=0;j<6;j++){
    const u=(j+.6)/7
    const x=cx+s*w0*u,y=roof+peak*(1-u)-.302
    face([[x-.096,y+.079,z+.013],[x,y-.171,z+.013],[x+.096,y+.079,z+.013]],cream)
   }
  }
  // Leaded-wheel attic light.
  const radius=.384
  const p=(j,r,d)=>[cx+r*cos(PI*j/8),roof+.72+r*sin(PI*j/8),z+d]
  for(let j=0;j<16;j++){
   face([p(0,0,.026),p(j,radius,.026),p(j+1,radius,.026)],j%2?ink:glass)
   face([p(j,radius,.026),p(j,radius+.082,.054),p(j+1,radius+.082,.054),p(j+1,radius,.026)],cream)
   if(!(j%2))rod(p(0,0,.04),p(j,radius,.04),.018,accent,4)
  }
 }
 return {height:top,depth,floor,pitch,levels,colors:paint[i%paint.length]}
}
