// Four firms. A gold cinema facade, a blue curtain wall, an old loft, a bank.
// Every exposed return has the same architectural rhythm as the main street.
const {ceil,abs,min,max,PI,hypot,atan2}=Math
const schemes=[
 // stone, mullions, foot, metal, coping
 [0xe8cda3,0x81624e,0x25313c,0xe8a43e,0xffe6af],
 [0x395b72,0x203648,0x152c3e,0x6dcbd0,0xbbd8dc],
 [0xaf5442,0x663739,0x3e2734,0xe8a963,0xefbf96],
 [0xc1cfbf,0x46635d,0x173b40,0xcfa653,0x75bcb1]
]
const sides=[-1,1]
const floor=5.8,storey=3.54
const crown=(b,y,d,k,c)=>{
 const [stone,rib,base,metal,cap]=c
 const deck=(u,v,w,h,l,color)=>b.box(u,v,-d/2,w,h,l,color)
 deck(0,y+.045,b.w,.272,d,rib)
 deck(0,y+.277,b.w,.194,d,cap)
 if(k===2){
  // Riveted roof plant, the lift, and clear space for a redwood cistern.
  b.box(-b.w*.23,y+1.23,-2.62,3.54,1.77,3.43,stone)
  b.box(-b.w*.23,y+2.17,-2.62,3.86,.18,3.77,cap)
  for(const s of sides)b.box(-b.w*.23+s*.58,y+1.19,-.889,.89,1.18,.066,base)
  return
 }
 const layers=k===0?4:k===1?1:3
 let h=y+.347
 for(let j=0;j<layers;j++){
  const w=b.w*(.76-.166*j),l=d*(.81-.158*j),a=k===1?3.4:1.75-j*.134
  deck(0,h+a*.5,w,a,l,j%2?rib:base)
  for(let i=-5;i<=5;i++){
   const x=i*(w-.486)/10
   b.box(x,h+a/2,(-d+l)/2,.106,a,.241,i%2?rib:metal)
  }
  deck(0,h+a+.037,w+.15,.174,l+.132,cap)
  h+=a+.124
 }
 if(k!==1){
  for(const [a,q] of [[.33,.81],[.22,1.967],[.112,2.947],[.044,5.49]])
   b.rod([0,h,-d/2],[0,h+q,-d/2],a,metal,8)
 }
}

function elevation(b,out,d,stories,k,c){
 const [stone,rib,base,metal,cap]=c
 const w=out?d:b.w,L=w/2,yaw=out*PI/2
 const px=(u,v)=>out?out*(b.w/2+v):u
 const pz=(u,v)=>out?-d/2-u*out:v
 const foot=u=>b.ground(px(u,0))
 const box=(u,y,v,a,h,z,color,roll=0)=>b.box(px(u,v),y,pz(u,v),a,h,z,color,yaw,roll)
 const pane=(u,y,v,a,h,cell,layer=1,tint)=>b.pane(px(u,v),y,pz(u,v),a,h,yaw,cell,layer,tint)
 const top=floor+storey*stories
 const axis=foot(0),H=floor-1.144,plaque=k+8
 // The doors meet the pavement at their centre. The plinth takes up the slope.
 box(0,(floor+b.base)/2,.044,w,floor-b.base,.131,base)
 const radius=w*.175
 const glazing=(x,a,y,z,m)=>{
  pane(x,(y+z)/2,.167,a,z-y,m,4)
  for(const s of sides)box(x+s*(a-.091)/2,(y+z)/2,.218,.088,z-y,.191,metal)
  box(x,z-.501,.236,a,.081,.224,rib)
  box(x,y,.173,a,.131,.246,metal)
 }
 if(!out){
  glazing(0,3.267,axis+.096,3.925,32+k)
  for(const s of sides){
   box(s*.037,1.982,.236,.071,3.83,.16,metal)
   box(s*.172,1.231,.354,.058,.806,.071,cap)
  }
  // An individual blade over each entrance and a pair of pendant lamps.
  box(0,3.74,.841,5.912,.173,1.362,base)
  box(0,3.843,1.488,6.01,.161,.136,metal)
  for(let j=-5;j<=5;j++)box(j*.554,3.638,.839,.113,.048,1.18,cap)
  box(0,4.632,.314,5.607,1.562,.325,metal)
  pane(0,4.632,.485,5.47,1.437,plaque,2)
  for(const s of sides){
   const x=s*2.39
   box(x,2.345,.381,.209,2.05,.282,metal)
   box(x,2.375,.564,.174,1.615,.143,0xffeda9)
   box(x,3.347,.422,.4,.136,.535,base)
  }
 }else{
  const sill=axis+.524
  glazing(0,2*radius,sill,H,32+k)
  box(0,H+.357,.255,w-.212,.993,.269,rib)
  pane(0,H+.36,.401,3.428,.958,plaque,2)
 }
 for(const s of sides){
  const first=out?radius+.11:2.86,end=L-.57
  const x=s*(first+end)/2,a=end-first
  const y=max(foot(s*first),foot(s*end))+.439
  glazing(x,a,y,H,plaque+((s<0)!==!!out?16:0))
  for(const v of [-1,0,1])box(x+a*v*.24,(H+y)/2,.219,.079,H-y,.118,rib)
  box(x,y-.185,.231,a+.033,.224,.377,cap)
  box(x,H+.068,.255,a,.202,.328,metal)
  const h=floor-b.base
  box(s*(L-.252),b.base+h/2,.247,.562,h,.664,stone)
  box(s*(L-.252),b.base+h/2,.589,.122,h,.093,metal)
 }
 box(0,floor-.13,.314,w,.286,.792,cap)
 box(0,floor+.112,.156,w,.198,.452,base)
 // Different bay rhythms. Recessed spandrels keep the tops and bottoms in shade.
 const n=2*ceil((w-.892)/(k===1?4.7:6.42))+1,col=(w-.82)/n
 const aperture=col*(k===1?.96:k===2?.767:.693)
 const h=k===1?3.29:k===2?2.447:2.819
 for(let level=0;level<stories;level++){
  const y=floor+level*storey
  const sub=y+storey*.51
  for(let j=0;j<n;j++){
   const x=(j-(n-1)/2)*col
   const t=(level*11+j+3*b.i)%16
   pane(x,sub,.027,aperture,h,k===1?12+t%4:t,1,k===1?0xccf7ff:0xffffff)
   box(x,sub+h/2-.078,.114,aperture,.147,.194,base)
   box(x,sub-h*.5,.135,aperture+.131,.146,.308,k===1?rib:cap)
   if(k!==1)box(x,sub+h*.263,.103,aperture,.076,.124,rib)
   if(k===2||k===3)box(x,sub,.063,.078,h,.094,base)
  }
  box(0,y+.057,.083,w,.156,.209,rib)
  if(k===2)box(0,sub+h/2+.102,.129,w,.186,.334,cap)
 }
 for(let j=0;j<=n;j++){
  const x=(j-n/2)*col,z=k===1?.292:k===2?.103:.354
  const u=j===0||j===n
  const a=u?.419:k===1?.112:k===2?.187:.347
  const rise=(k===0||k===3)?1.05-.798*abs(x/L):.122
  const H=top-floor+rise
  box(x,floor+H/2,z*.5,a,H,z+.104,k===1?cap:stone)
  if(k!==2)box(x,floor+H/2,z+.059,a*.44,H,.142,k===1?rib:metal)
  if(k===0||k===3){
   box(x,top+rise-.041,z*.71,a+.066,.173,z+.308,cap)
   box(x,floor+.447,z*.53,a+.211,.872,z+.206,rib)
  }
 }
 if(k===1){
  for(let j=0;j<stories;j+=3){
   const w2=w-.871,h=storey*min(3,stories-j)-.121
   box(0,floor+storey*j+h/2,.416,hypot(w2,h),.177,.209,cap,atan2(h,w2)*(j%2?-1:1))
  }
 }
 box(0,top-.21,.264,w,.267,.596,base)
 box(0,top+.051,.288,w,.239,.658,cap)
}

export function financial(b,i,count){
 const k=b.i%4,c=schemes[k],d=11.2+b.r()*1.8
 const stories=k===2?min(5,b.floors-1):b.floors-1
 const height=floor+stories*storey
 b.box(0,(height+b.base)/2,-d/2,b.w,height-b.base,d,c[0],0,0,k===2?5:0)
 elevation(b,0,d,stories,k,c)
 if(i===0)elevation(b,b.side,d,stories,k,c)
 if(i===count-1)elevation(b,-b.side,d,stories,k,c)
 crown(b,height,d,k,c)
 return {height,depth:d}
}
