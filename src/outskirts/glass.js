import {prop,place,TAU} from '../art.js'

const {sin,cos,PI}=Math
const iron=0xfffaeb,stone=0xeed6aa,bronze=0xad633c,leaf=0x187852,hedge=0x095945
const gold=0xffb52b,ink=0x11364a,blue=0x126285,turquoise=0x18a391
const sides=[-1,1]

// Each pair of adjacent hoops is one course of curved panes, with a white
// glazing bar cut into the same surface. This keeps the roof crisp at altitude.
function pavilion(b,z,scale,n){
 const pt=(j,y,r)=>[r*sin(j*TAU/n)*scale,y*scale,z+r*cos(j*TAU/n)*scale]
 const lines=[
  [0,10.48,stone],[.89,10.48,iron],[1.24,10.16,ink],
  [5.87,10.16,iron],[6.26,10.54,stone],[6.52,10.54,turquoise],
  [8.68,8.35,iron],[8.93,8.26,blue],[11.52,8.26,iron],
  [11.89,8.63,ink],[12.21,8.63,iron],[12.44,8.43,0x087d87],
  [15.46,7.99,iron],[15.62,7.94,turquoise],
  [18.19,6.85,iron],[18.36,6.72,0x58c4c0],
  [20.29,4.92,iron],[20.47,4.73,0x269ea3],
  [21.72,2.38,iron],[22,2.38]
 ]
 for(let j=0;j<n;j++){
  for(let i=0;i<lines.length-1;i++){
   const [y,r,c]=lines[i],[h,w]=lines[i+1]
   const a=pt(j,y,r),d=pt(j+1,y,r),e=pt(j+1,h,w),f=pt(j,h,w)
   if(c===stone||c===iron||h-y<.43){
    b.face([a,d,e,f],c)
   }else{
    const t=i===2?.143:.072
    const l=a.map((v,k)=>v+(d[k]-v)*t)
    const u=f.map((v,k)=>v+(e[k]-v)*t)
    b.face([a,l,u,f],iron)
    b.face([l,d,e,u],j%4===0&&i>8?0x68ccd2:c,0,null,[1,.89,.76,.93][j%4])
   }
  }
  // Two-storey arcades and a copper sill below the great dome.
  const a=pt(j,.86,10.196),d=pt(j,6.48,10.196)
  b.rod(a,d,.226*scale,iron,5)
  if(j%2===0){
   b.rod(pt(j,11.98,8.588),pt(j,15.46,8.065),.114*scale,iron,4)
   b.rod(pt(j,15.46,8.065),pt(j,18.21,6.902),.114*scale,iron,4)
   b.rod(pt(j,18.21,6.902),pt(j,20.35,4.936),.114*scale,iron,4)
   b.rod(pt(j,20.35,4.936),pt(j,21.88,2.35),.114*scale,iron,4)
  }
 }
 b.cap(0,21.99*scale,z,2.45*scale,.38*scale,gold,n,2.14*scale)
 b.cap(0,22.37*scale,z,1.91*scale,1.69*scale,ink,n)
 for(let j=0;j<8;j++)b.rod(pt(j*n/8,22.25,1.929),pt(j*n/8,24.08,1.929),.131*scale,iron,4)
 b.cap(0,24.06*scale,z,2.39*scale,.25*scale,iron,n)
 b.cap(0,24.31*scale,z,2.29*scale,1.41*scale,blue,n,.69*scale)
 b.cap(0,25.72*scale,z,.72*scale,.93*scale,gold,8,.174*scale)
}

function portico(b,d){
 // Mirrored palm doors. The fanlight rays sit in front of the pediment.
 const x=d*12.47
 b.box(x,2.77,0,6.544,5.48,8.56,ink)
 b.box(x,5.496,0,7.05,.362,9.236,iron)
 for(const s of sides){
  b.box(x,2.715,s*4.264,6.41,4.27,.116,turquoise)
  for(let j=0;j<5;j++)b.box(d*(9.642+1.418*j),2.741,s*4.321,.174,5.438,.23,iron)
  b.box(d*15.794,2.187,s*1.011,.142,4.143,1.959,blue)
  b.box(d*15.931,2.182,s*.232,.171,.98,.131,gold)
  for(const z of [2.236,3.911]){
   b.cap(d*16.138,.108,s*z,.212,5.321,iron)
   b.cap(d*16.138,4.85,s*z,.392,.495,stone,8,.524)
   b.cap(d*16.138,.12,s*z,.384,.617,stone)
  }
  const a=[d*16.89,5.724,0],p=[d*16.89,5.724,s*4.695],q=[d*16.89,8.51,0]
  b.face(d*s>0?[a,q,p]:[a,p,q],ink)
  b.rod(q,p,.182,iron,5)
  const r=[d*8.01,8.51,0],u=[d*8.01,5.724,s*4.695]
  b.face(d*s>0?[q,r,u,p]:[q,p,u,r],blue)
  for(let j=0;j<6;j++){
   const at=d*(8.136+j*1.656)
   b.rod([at,8.54,0],[at,5.781,s*4.695],.104,iron,4)
  }
 }
 b.box(d*16.259,5.477,0,1.755,.549,9.74,iron)
 b.box(d*16.946,5.499,0,.49,.141,9.674,gold)
 for(let i=-4;i<=4;i++){
  const a=i*.347
  b.rod([17.043*d,5.81,0],[17.043*d,5.81+1.349*cos(a),1.349*sin(a)],.074,gold,4)
 }
 for(let i=0;i<3;i++)b.box(d*(17.474-i*.519),.084+.05*i,0,.535,.16+.1*i,8.785,stone)
}

function palm(b,x,z,h){
 const top=h+.47
 b.cap(x,.076,z,.722,.499,stone,8,.665)
 b.cap(x,.575,z,.354,h-.102,bronze,6,.189)
 for(let j=0;j<9;j++){
  const a=TAU*j/9+.418*h,s=sin(a),c=cos(a)
  const vertex=(r,y,w=0)=>[x+r*s+w*c,top+y,z+r*c-w*s]
  const high=j%2===0,len=high?2.283:2.96
  const o=vertex(0,0),m=vertex(len*.472,high?1.31:.472)
  const tip=vertex(len,high?.777:-.927)
  for(const d of sides){
   const e=vertex(len*.494,high?.942:.138,d*.485)
   const leafColor=d>0?(high?0x80b54a:0x299865):(high?0x46a05c:leaf)
   b.face(d>0?[o,m,e]:[o,e,m],leafColor)
   b.face(d>0?[m,tip,e]:[m,e,tip],leafColor)
  }
 }
}

function rosette(b,x,z,turn,c1,c2){
 // Double planted parterre with eight radial beds and a central pool.
 const p=(a,r,y)=>[x+r*sin(a),y,z+r*cos(a)]
 const disk=(r,y,c)=>{
  for(let j=0;j<24;j++)b.face([[x,y,z],p(j*TAU/24,r,y),p((j+1)*TAU/24,r,y)],c)
 }
 disk(10.21,.084,stone)
 disk(9.632,.109,hedge)
 disk(9.126,.133,0x7ab54c)
 for(let i=0;i<8;i++){
  const a=turn+i*TAU/8,alt=i%2
  const v=(u,w,y)=>[x+sin(a)*u+cos(a)*w,y,z+cos(a)*u-sin(a)*w]
  const petal=(scale,y,c)=>{
   const points=[[2.132,0],[4.778,-1.653],[7.229,-2.163],[8.89,0],[7.229,2.163],[4.778,1.653]]
   const at=j=>v(5.4+(points[j][0]-5.4)*scale,points[j][1]*scale,y)
   const middle=v(5.4,0,y+.275)
   for(let j=0;j<6;j++)b.face([middle,at(j),at((j+1)%6)],c)
  }
  petal(1,.145,hedge)
  petal(.887,.284,alt?c1:c2)
  petal(.524,.463,alt?gold:0xffe6aa)
 }
 b.cap(x,.17,z,2.196,.412,iron,16)
 disk(1.954,.596,0x12a6c8)
 b.cap(x,.61,z,.643,.823,stone,8,.29)
 b.cap(x,1.433,z,1.015,.337,iron,12,1.246)
 b.cap(x,1.77,z,.364,.783,gold,8,.09)
}

function vane(root,b){
 // A gilded hummingbird hovers over the lantern.
 b.cap(0,26.542,0,.127,2.186,bronze)
 const bird=prop('The gilded pollinator')
 bird.rod([-1.112,-.594,0],[.568,.201,0],.326,gold,7)
 bird.cap(.579,.004,0,.434,.591,gold,8,.286)
 bird.rod([.714,.329,0],[2.637,.63,0],.071,bronze,5)
 for(const s of sides){
  const tip=[-1.692,2.066,1.771*s]
  const wing=[[.31,.08,0],tip,[-1.126,.519,1.183*s],[-.743,-.261,0]]
  bird.face(wing,gold)
  bird.face(wing.slice().reverse(),gold)
  bird.rod(wing[0],tip,.098,0xffd555,5)
  bird.rod([-.852,-.397,0],[-2.562,-.761,.598*s],.132,gold,5)
 }
 const m=place(root,bird.finish(),0,28.462,0)
 return time=>{m.rotation.y=time*.543+.26*sin(time*1.23)}
}

export function glasshouse(root,b){
 b.box(0,-.074,0,59.86,.206,49.895,0x539254)
 b.box(0,.053,0,59.962,.043,6.654,stone)
 b.box(0,.05,0,6.68,.04,49.94,stone)
 b.cap(0,.023,0,11.925,.156,stone,24)
 pavilion(b,0,1,20)
 for(const d of sides){
  b.box(0,2.312,11.174*d,7.949,4.522,5.541,ink)
  b.box(0,4.524,11.174*d,8.212,.215,5.641,iron)
  pavilion(b,16.807*d,.624,12)
  portico(b,d)
  for(const s of sides){
   const other=d===s
   rosette(b,d*18.661,s*13.873,other?0:PI/8,other?0xee3a62:0xd43780,other?0xff8222:0xff5030)
   palm(b,d*26.78,s*5.158,other?7.31:8.61)
   palm(b,d*26.057,s*21.66,other?9.5:7.74)
   palm(b,d*9.462,s*20.694,other?5.1:6.5)
  }
 }
 return vane(root,b)
}
