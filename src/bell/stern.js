import {group,pivot,mat,oval,rod,tube,patch,navy,indigo,lagoon,teal,coral,blush,oxblood,cream,brass,gold,butter} from './kit.js'

const {PI,sin,cos,exp}=Math
const paint=c=>mat(c,.31,.16)
const gilt=mat(gold,.27,.54),bronze=mat(brass,.37,.45),light=paint(butter)
const blue=paint(navy),red=paint(coral),dark=paint(indigo)

// Turn a fairing on the X axis. A single profile carries the enamel,
// rolled edges and shadow lines through to the distant mesh.
function turn(p,profile,aspect=1,n=20){
 patch(p,n,profile.length-1,(u,v)=>{
  const [x,r,c]=profile[Math.round(v*(profile.length-1))]
  return [x,r*cos(2*PI*u),aspect*r*sin(2*PI*u),c]
 },paint(0xffffff))
}

// The short lobe bends back quickly. The long one ends in the little
// double point of a shark's upper caudal fin. Rows give height, leading
// and trailing edges, and half thickness at the rib.
const upper=[
 [-.51,-.34,3.54,.99],[.65,-.42,3.35,1.04],[1.68,-.08,3.94,.97],
 [2.77,.68,4.92,.88],[3.92,1.65,5.86,.76],[5.01,2.77,6.83,.64],
 [6.04,3.96,7.92,.55],[7,5.21,9.24,.47],[7.72,6.27,10.43,.39],
 [8.14,6.96,9.79,.32],[8.69,7.87,10.09,.28],[9.36,9.06,10.64,.22],
 [10,10.31,11.38,.14],[10.61,11.73,11.76,.015]
]
const lower=[
 [-.55,-.48,3.3,1.01],[.62,-.43,3.62,.99],[1.66,-.16,4.2,.89],
 [2.63,.43,4.76,.8],[3.43,1.04,5.2,.71],[4.23,1.82,5.64,.62],
 [5.04,2.71,6.11,.53],[5.91,3.8,6.61,.42],[6.71,4.99,7.2,.35],
 [7.54,6.41,7.88,.24],[8.32,7.83,8.71,.14],[9.05,9.43,9.46,.015]
]
function lobe(p,dir,rows){
 const last=rows.length-1
 function skin(i,a,k=1){
  const [y,left,right,r]=rows[i],w=(right-left)/2
  return [left+w*(1+k*cos(a)),dir*y,k*r*sin(a)]
 }
 // Two sides of the very same lenticular section. Leave the leading
 // edge deep blue and wrap a signal band all the way around each tip.
 patch(p,24,last,(u,v)=>{
  const i=Math.round(v*last),a=u*2*PI,f=cos(a)
  const c=i===last-3?gold:i===last-2?cream:i>last-2?navy:
   f<-.58?navy:f<-.45?gold:f>.93?oxblood:i<2?oxblood:i<4?coral:blush
  return [...skin(i,a),c]
 },paint(0xffffff),dir>0)
 for(const side of [-1,1]){
  const rail=rows.slice(1,-2).map((_,i)=>skin(i+1,side*2.11,1.014))
  tube(p,rail,.063,gilt,5,rail.length+4)
  // Scimitar inlay and a line of domed brass fasteners.
  const line=rows.slice(2,-3).map((_,i)=>skin(i+2,side*(.68+.107*i),1.01))
  tube(p,line,.042,light,5,line.length+2)
  for(const i of [2,4,6]){
   oval(p,skin(i,side*2.37,1.06),[.105,.105,.094],gilt,null,7,5)
  }
 }
}
function rudder(p){
 turn(p,[[26.71,1.53,indigo],[26.73,2.26,navy],[27.16,2.18,navy],[27.22,2.21,gold],[27.55,2.12,gold],
  [27.64,2,indigo],[28.51,1.72,lagoon],[28.63,1.74,teal],[28.85,1.66,teal],
  [28.95,1.59,navy],[29.46,1.51,navy],[29.55,1.58,brass],[29.84,1.58,gold],
  [29.99,1.4,indigo],[30.01,.1,indigo]],.89)
 oval(p,[30.28,0,0],[1.65,1.51,1.39],blue,null,18,10)
 const fin=pivot(p,[30.28,0,0],'Stern · crescent')
 lobe(fin,1,upper)
 lobe(fin,-1,lower)
 // The hinge carries a compass rose, visible on either cheek.
 for(const s of [-1,1]){
  const axle=(from,to,r,m)=>rod(fin,[.76,0,s*from],[.76,0,s*to],r,r,m,20)
  axle(.55,1.32,.96,bronze)
  axle(1.32,1.41,.84,gilt)
  axle(1.41,1.47,.69,dark)
  for(let i=0;i<4;i++){
   const a=i*PI/2
   rod(fin,[.76,0,s*1.48],[.76+.59*cos(a),.59*sin(a),s*1.48],.17,.012,light,5)
  }
  oval(fin,[.76,0,s*1.51],[.23,.23,.13],gilt,null,10,6)
 }
 return fin
}

function pod(p,s){
 const base=[24.74,-4.24,5.44*s]
 // Airfoil truss and crossed tension wires bed into both hull and pod.
 for(const dx of [-1.7,1.3]){
  const a=[23+dx,-1.67,1.41*s],b=[base[0]+dx,-4.04,5.33*s]
  rod(p,a,b,.42,.29,blue,9)
  rod(p,[a[0],-2,1.47*s],[b[0],-4.28,5.31*s],.105,.09,gilt,7)
  rod(p,a,[base[0]-dx,-4.18,5.28*s],.065,.065,bronze,6)
 }
 const pod=group(p,base,[0,-s*.235,0])
 turn(pod,[[-3.13,.01,gold],[-3.02,.37,brass],[-2.56,.84,coral],[-2.19,1,coral],
  [-2.08,1.04,cream],[-1.78,1.12,cream],[-1.7,1.14,navy],[-1.36,1.18,navy],
  [-1.25,1.21,gold],[-1.1,1.21,gold],[-1.05,1.17,lagoon],[.85,1.15,navy],
  [1.32,1.08,navy],[1.4,1.1,brass],[1.54,1.08,gold],[1.62,1,oxblood],
  [2.1,.76,coral],[2.25,.67,brass],[2.31,.43,indigo],[2.32,.02,indigo]])
 for(let j=0;j<4;j++){
  const x=-.77+j*.49
  oval(pod,[x,0,s*1.13],[.155,.55,.084],bronze,[0,0,-.31],9,6)
  oval(pod,[x+.026,.02,s*1.17],[.108,.45,.065],dark,[0,0,-.31],8,5)
 }
 rod(pod,[2.19,0,0],[3.08,0,0],.36,.3,gilt)
 const wheel=pivot(pod,[2.92,0,0],s>0?'Port · propeller':'Starboard · propeller')
 turn(wheel,[[-.39,.16,brass],[-.33,.57,brass],[0,.66,gold],[.14,.65,cream],
  [.29,.57,coral],[.76,.28,coral],[.87,.17,gold],[.91,.01,gold]],1,14)
 // Broad pitched sculls: taper, twist and sweep change along the blade.
 const profile=[[.26,.15,brass],[.63,.23,gold],[.77,.25,navy],[1.4,.36,lagoon],
  [2.08,.44,teal],[2.45,.42,navy],[2.51,.41,cream],[2.73,.36,cream],
  [2.78,.34,coral],[2.97,.23,coral],[3.06,.01,gold]]
 for(let j=0;j<3;j++){
  const blade=group(wheel,null,[j*2*PI/3,0,0])
  patch(blade,10,profile.length-1,(u,v)=>{
   const [r,w,c]=profile[Math.round(v*(profile.length-1))]
   const a=2*PI*u,b=s*(.25+.64*v),x=w*cos(a),z=w*.27*sin(a)
   return [x*cos(b)-z*sin(b),r,s*.53*v*v+x*sin(b)+z*cos(b),c]
  },paint(0xffffff),true)
 }
 return wheel
}

export function stern(parent,night){
 const p=group(parent,[0,23.3,0],null,'Stern')
 const tail=rudder(p),left=pod(p,1),right=pod(p,-1)
 return (time,ring=-1)=>{
  const t=Math.max(0,ring)
  const kick=sin(9*t)*exp(-1.65*t)
  tail.rotation.y=.074*sin(2.31*time)+.235*kick
  tail.rotation.z=.018*sin(3.12*time)+.067*kick
  // Integrate the extra revs so the shaft never steps back on recovery.
  const phase=time*8.6+10*(1-exp(-1.8*t))
  left.rotation.x=phase
  right.rotation.x=-phase+PI/3
 }
}
