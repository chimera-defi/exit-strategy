// The race runs at an angle to the storefronts. End walls are visible first.
const steel=0x253342,copper=0xbd6340,stone=0xffe6b7,gilt=0xffb242
const {min,max,cos,sin,PI}=Math
const sides=[-1,1]

function panel(b,out,{height,depth},cell){
 const L=b.w/2,e=out*L,yaw=out*PI/2
 const wood=b.style==='painted',bottom=b.ground(e)+.32
 const start=wood?1.32:.46
 const size=min(10,depth-start-.46,height-bottom-.38)
 const z=-start-size/2,y=bottom+size/2
 const trim=wood?0x4c494d:0x23414b
 const bar=(h,k,w,a,d,c)=>b.box(e+out*(d*.5-.034),h,k,d,a,w,c)
 // A horizontal stone course steps up with each shop, taking up the hill rise.
 bar(bottom-.04,-depth/2,depth-.024,.18,.11,trim)
 if(size>2){
  b.pane(e+out*.013,y,z,size,size,yaw,cell,3)
  for(const s of sides){
   bar(y,z+s*(size*.5+.068),.118,size+.25,.091,stone)
   bar(y+s*(size*.5+.066),z,size,.116,.094,stone)
  }
  bar(bottom+size+.156,z,size+.5,.078,.164,trim)
 }
 const pipe=-depth+.187
 b.rod([e+out*.082,bottom-.29,pipe],[e+out*.082,height,pipe],.074,trim,7)
 for(let y=bottom+.22;y<height;y+=2.9)bar(y,pipe,.216,.125,.192,copper)
 // Cool north light above a wraparound billboard.
 const n=b.style==='financial'?5:3
 const w=(depth-1.6)/n
 for(let k=0,h=height-1.64;h-1.3>bottom+size+.14;h-=3.26,k++){
  for(let j=0;j<n;j++){
   const a=-.8-w*(j+.5)
   b.pane(e+out*.025,h,a,w*.74,2.1,yaw,(b.i+j+k)%16)
   for(const s of sides)bar(h,a+s*w*.37,.1,2.17,.142,trim)
   bar(h-.08,a,w*.74,.056,.104,trim)
   bar(h+1.062,a,w*.82,.113,.176,stone)
   bar(h-1.079,a,w*.86,.156,.245,stone)
  }
  bar(h+1.42,-depth/2,depth,.16,.173,trim)
 }
}

function escape(b){
 const {w,box,rod,floors}=b
 const west=b.i%2?1:-1
 const x=west*min(1.34,w*.14),l=min(2.62,w*.296)
 const y0=4.57,dy=3.26
 const point=(u,y,v)=>[x+u,y,v]
 for(let j=0;j<floors-1;j++){
  const y=y0+dy*j,d=j%2?-1:1
  // Cast brackets, grating and folded lip. Rails stand away from sash windows.
  for(let k=-2;k<=2;k++){
   const u=k*(l-.09)/2
   box(x+u,y,.657,.087,.133,1.176,steel)
   rod(point(u,y-.632,.07),point(u,y-.087,1.137),.036,steel,4)
  }
  for(const side of sides){
   box(x,y,.649+side*.571,l*2,.174,.086,steel)
   box(x+side*(l-.038),y+1.058,.64,.071,.074,1.183,steel)
   for(let k=0;k<6;k++)box(x+side*(l-.038),y+.536,.144+.171*k,.038,1.058,.038,steel)
  }
  for(let k=0;k<8;k++)box(x,y+.04,.167+.14*k,l*2,.045,.089,steel)
  for(const h of [.346,1.058])box(x,y+h,1.211,l*2,.058,.068,steel)
  for(let k=-11;k<=11;k++)box(x+k*(l-.04)/11,y+.544,1.213,k%5?.038:.063,1.05,.038,steel)
  const u=min(l-.28,1.679)
  if(j===floors-2){
   for(const s of sides)box(x+d*u+s*.282,y+1.912,.422,.061,3.83,.075,steel)
   for(let k=0;k<12;k++)box(x+d*u,y+.266+k*.308,.422,.588,.043,.071,steel)
  }else{
   const t=d*u
   for(const z of [.379,.965]){
    rod(point(-t,y+.048,z),point(t,y+dy+.04,z),.066,steel,4)
    rod(point(-t,y+.854,z),point(t,y+dy+.846,z),.033,steel,6)
    for(let k=0;k<=4;k++)box(x-t+t*k/2,y+dy*k/4+.448,z,.045,.84,.045,steel)
   }
   for(let k=0;k<12;k++)box(x-t+(k+.5)*t/6,y+.159+k*dy/12,.674,.293,.051,.618,steel)
  }
 }
}

function cistern(b,h,d){
 const {box,rod,face}=b, z=-d+2.36
 const y=h+.54,deck=y+2.32,top=deck+3.12
 const r=1.493,n=16
 const hoop=0x553735,planks=[0xac613d,0xda8058,0xb36a44,0xbc7448,0x965036]
 for(const i of sides){
  for(const j of sides){
   const x=i*.91,a=z+j*.91
   box(x,y+1.144,a,.164,2.301,.166,steel)
   rod([x,y,a],[-x,deck,a],.056,steel,4)
   rod([x,y,a],[x,deck,z-j*.91],.056,steel,4)
  }
  box(i*.922,deck-.166,z,.277,.29,3.276,steel)
 }
 box(0,deck-.032,z,3.23,.093,3.27,steel)
 const p=(j,y,radius=r)=>[cos(j*2*PI/n)*radius,y,z+sin(j*2*PI/n)*radius]
 for(let j=0;j<n;j++){
  face([p(j,deck),p(j,top),p(j+1,top),p(j+1,deck)],planks[(j*3+b.i)%5])
  for(const h of [.14,.495,1.39,2.31,2.956]){
   const f=(j,k)=>p(j,deck+h+k,r+.022)
   face([f(j,0),f(j,.068),f(j+1,.068),f(j+1,0)],hoop)
  }
  const cap=j=>p(j,top,r+.184)
  face([cap(j),[0,top+.797,z],cap(j+1)],j%2?0x28514f:0x356365)
  if(j%2===0)rod(cap(j),[0,top+.8,z],.029,0x608681,4)
 }
 rod([0,top+.71,z],[0,top+1.03,z],.12,gilt,8)
 for(const i of sides)box(i*.247,y+2.894,z+r+.096,.049,5.67,.05,steel)
 for(let k=0;k<17;k++)box(0,y+.275+k*.33,z+r+.096,.52,.049,.043,steel)
 rod([0,y,z],[0,deck,z],.124,copper,8)
}

export function finishLot(b,lot,i,count,index,corner){
 const {height,depth}=lot
 if(b.style==='financial'){
  if(b.i%4===2)cistern(b,height,depth)
  return
 }
 const near=b.style==='painted'?2:b.style==='wharf'?(b.side>0?0:1):b.side>0?3:0
 if(i===0&&!corner)panel(b,b.side,lot,near)
 if(i===count-1)panel(b,-b.side,lot,(near+1+Math.abs(index)%3)%4)
 if(b.style==='mission'){
  if(i%3===0)escape(b)
  if(i===(b.side===1?0:Math.min(count-1,2)))cistern(b,height,depth)
 }
}
