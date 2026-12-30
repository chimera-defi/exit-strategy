// The corner house as seen up the cross street. u runs back from the
// front corner, v measures projection beyond the outside of the lot.
export function gable(b,out,lot){
 const {height:top,depth,floor,pitch,levels,colors}=lot
 const [body,panel,cream,ink,accent,door]=colors
 const {PI,sin,cos,hypot,atan2}=Math
 const edge=b.w/2,street=b.ground(out*edge),slate=0x323949
 const point=([u,y,v])=>[out*(edge+v),y,-u]
 const face=(p,c)=>b.face((out===1?p:p.slice().reverse()).map(point),c)
 const box=(u,y,v,w,h,d,c,turn=0,roll=0)=>b.box(...point([u,y,v]),w,h,d,c,out*(PI/2+turn),out*roll)
 const rod=(a,z,r,c,n=5)=>b.rod(point(a),point(z),r,c,n)
 const sash=(u,y,v,w,h,angle=0)=>b.window(...point([u,y,v]),w,h,cream,out*(PI/2+angle))
 const strip=(l,r,y,h,v,c)=>face([[l,y,v],[r,y,v],[r,y+h,v],[l,y+h,v]],c)
 // Rusticated base, corner pilasters and a run of shadowed clapboards.
 const stone=(floor-street)/Math.ceil((floor-street)/.39)
 for(let y=floor-stone;y>street-.05;y-=stone)strip(.04,depth-.04,y,stone-.027,.004,0x897877)
 for(const x of [.15,depth-.15]){
  box(x,(top+floor)/2,.023,.24,top-floor,.116,cream)
  box(x,(top+floor)/2,.089,.092,top-floor-.08,.043,panel)
 }
 for(let k=0;k<levels;k++){
  const y=floor+k*pitch
  for(let j=1;j<14;j++)strip(.265,depth-.265,y+j*pitch/14,.023,.002,panel)
  box(depth/2,y-.09,.05,depth-.06,.172,.151,ink)
  box(depth/2,y-.014,.082,depth-.024,.068,.181,cream)
 }
 // Flared three-light oriel. Profile rings carry the colours around
 // the corners without overlapping soffits or protruding square ends.
 const axis=2.15
 const ring=(y,s)=>[[-1.69,-.042],[-.756,.92],[.756,.92],[1.69,-.042]].map(([a,v])=>[axis+a*s,y,v*s])
 const loft=(a,z,c)=>{
  for(let j=0;j<3;j++)face([a[j],a[j+1],z[j+1],z[j]],c)
  if(z[0][1]>top)face([a[3],a[0],z[0],z[3]],slate)
  return z
 }
 // The return projects along the hill. Trace the pavement at the
 // actual corners of the bay while keeping the upper courses level.
 const grade=v=>b.ground(out*(edge+v))
 let last=ring(street,.93).map(([u,,v])=>[u,grade(v),v])
 const course=(y,s,c)=>{last=loft(last,ring(y,s),c)}
 course(floor-.31,.93,ink)
 course(floor-.19,1.08,panel)
 course(floor-.09,1.08,cream)
 course(floor,1,ink)
 for(let k=0;k<levels;k++){
  const y=floor+k*pitch
  course(y+.68,1,panel)
  course(y+.75,1.058,cream)
  course(y+.814,1,accent)
  course(y+pitch-.36,1,body)
  course(y+pitch-.23,1.082,ink)
  course(y+pitch-.12,1.082,cream)
  course(y+pitch,1,panel)
  for(let j=0;j<3;j++){
   const [u,,v]=last[j],[x,,z]=last[j+1]
   const a=atan2(v-z,x-u),w=hypot(v-z,x-u)
   const p=(s,h,d)=>[(u+x)/2+s*cos(a)+d*sin(a),y+h,(v+z)/2-s*sin(a)+d*cos(a)]
   sash(...p(0,pitch/2+.24,0),w-.262,pitch-1.364,a)
   box(...p(0,.39,.025),w-.21,.446,.068,ink,a)
   for(const side of [-1,1]){
    const h=side*(w/2-.062)
    box(...p(h,pitch/2+.22,.039),.072,pitch-1.13,.089,cream,a)
    face([p(side*.102,.39,.071),p(side*(w*.5-.16),.39-side*.16,.071),p(side*(w*.5-.16),.39+side*.16,.071)],body)
   }
   for(const [r,d,c] of [[.25,.075,cream],[.135,.083,accent]])
    face([p(-r,.39,d),p(0,.39-r*.78,d),p(r,.39,d),p(0,.39+r*.78,d)],c)
  }
 }
 // Slipped slate bonnet, raised copper seams and a crest.
 course(top+.065,1.16,ink)
 course(top+.14,1.16,accent)
 const lip=last
 course(top+.34,.86,slate)
 const hip=last
 course(top+1.41,.4,slate)
 for(let j=0;j<4;j++){
  rod(lip[j],hip[j],.029,0x997555)
  rod(hip[j],last[j],.029,0x997555)
 }
 course(top+1.5,.46,cream)
 face(last,slate)
 for(let j=-1;j<=1;j++){
  const u=axis+j*.28
  rod([u,top+1.48,.21],[u,top+(j?1.83:2.09),.21],.046,ink)
  box(u,top+(j?1.84:2.1),.21,.134,.134,.134,accent,0,PI/4)
 }
 // Veranda with deep shadow, dropped arches and pierced gingerbread.
 const start=4.22,end=depth-2.56,span=(end-start)/2,mid=start+span
 const deck=(y,h,d,c)=>box(mid,y,d*.5-.024,span*2+.32+.06*d,h,d,c)
 const skirt=1.016,base=Math.min(grade(-.024),grade(skirt-.024))
 deck((floor+base)/2-.035,floor-base-.07,skirt,panel)
 for(let j=0;j<2;j++){
  const x=start+(j+.5)*span
  box(x,(floor+street)/2,.98,span-.26,floor-street-.34,.088,ink)
  for(let i=-2;i<=2;i++)box(x+i*span*.15,(floor+street)/2,1.027,.073,floor-street-.3,.06,body)
 }
 for(let k=0;k<levels;k++){
  const y=floor+k*pitch
  sash(depth-1.37,y+pitch*.54,.008,1.31,1.91)
  box(depth-1.37,y+pitch*.54+1.083,.062,1.62,.128,.189,ink)
  for(let j=0;j<2;j++){
   const x=start+(j+.5)*span
   sash(x,y+1.408,.007,1.27,2.38)
  }
  if(k===2)break
  deck(y-.078,.194,1.208,cream)
  deck(y+pitch-.19,.28,1.129,ink)
  deck(y+pitch-.269,.07,1.181,accent)
  for(let j=0;j<3;j++){
   const x=start+j*span
   box(x,y+.427,.944,.201,.85,.225,panel)
   box(x,y+.87,.944,.272,.109,.283,cream)
   rod([x,y+.914,.944],[x,y+pitch-.49,.944],.09,cream,8)
   box(x,y+pitch-.469,.944,.253,.291,.27,body)
   box(x,y+pitch-.355,.944,.304,.084,.331,cream)
  }
  for(let j=0;j<2;j++){
   const x=start+(j+.5)*span,r=span/2-.068
   box(x,y+.885,.94,span-.177,.108,.16,door)
   box(x,y+.154,.936,span-.178,.1,.132,ink)
   for(let m=-3;m<=3;m++){
    const u=x+m*r/4
    rod([u,y+.185,.94],[u,y+.837,.94],.036,cream,4)
    for(const s of [-1,1]){
     const a=[u-.103,y+.501,.938],z=[u+.103,y+.501,.938]
     const tip=[u,y+.501+s*.23,.938],boss=[u,y+.501,1.01]
     face([a,s>0?boss:tip,s>0?tip:boss],cream)
     face([z,s>0?tip:boss,s>0?boss:tip],accent)
    }
   }
   const arch=(m,h,v)=>[x-r*cos(m*PI/10),y+pitch-1.022+.571*sin(m*PI/10)+h,v]
   for(let m=0;m<10;m++){
    const head=i=>[arch(i,0,1.042)[0],y+pitch-.311,1.042]
    face([arch(m,.066,1.042),arch(m+1,.066,1.042),head(m+1),head(m)],panel)
    face([arch(m,0,1.042),arch(m+1,0,1.042),arch(m+1,.066,1.042),arch(m,.066,1.042)],cream)
    face([arch(m,0,.892),arch(m+1,0,.892),arch(m+1,0,1.042),arch(m,0,1.042)],ink)
   }
  }
  for(const x of [start,end]){
   box(x,y+.855,.453,.125,.11,.907,door)
   for(let j=1;j<=4;j++)rod([x,y,.179*j],[x,y+.829,.179*j],.032,cream,4)
  }
 }
 deck(floor+pitch*2-.037,.094,1.226,cream)
 // Raking fascia and a small sunburst around the attic vent.
 const peak=depth*.52
 for(const x of [.123,depth-.123]){
  const h=1.2,l=peak-x
  box((x+peak)/2,top+.645,.079,hypot(l,h),.146,.21,cream,0,Math.atan(h/l))
 }
 const fan=(j,r,d)=>[peak+r*cos(j*PI/12),top+.09+r*sin(j*PI/12),d]
 for(let j=0;j<12;j++){
  face([fan(j,0,.025),fan(j,.804,.025),fan(j+1,.804,.025)],j%2?accent:body)
  face([fan(j,.813,.066),fan(j,1,.066),fan(j+1,1,.066),fan(j+1,.813,.066)],cream)
 }
}
