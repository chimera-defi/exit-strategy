import {clamp} from './course.js'

// The asphalt pattern has tracks, grit, lighter ridges and a darker curb.
// Factor the waves by row and column so building the 2 MP texture needs
// thousands of trigonometric evaluations instead of millions.
export function grain(data,w,h,rnd){
 const {sin,cos,abs}=Math
 const cols=[]
 for(let i=0;i<w;i++){
  const x=i/w*19.4-9.7,t=abs(x)*2.65
  cols.push([cos(t),sin(t),cos(x*1.67),sin(x*1.67),cos(x*2.56),sin(x*2.56),
   sin(x),cos(x),27*clamp((abs(x)-8.25)/1.45)])
 }
 let k=0
 for(let row=0;row<h;row++){
  const y=row/32,p=.25*sin(y*.46),q=.5*sin(y*.8)
  const a=cos(p),b=sin(p),c=sin(y*.93),d=cos(y*.93)
  const e=cos(q),f=sin(q),g=cos(y*.57),j=sin(y*.57)
  for(let i=0;i<w;i++){
   const m=cols[i],track=a*m[0]-b*m[1],t=track*track,t4=t*t
   const grit=(rnd()-.5)*34,u=rnd(),u3=u*u*u,u6=u3*u3
   const value=80+grit+u6*u6*u*27+2*(c*m[2]+d*m[3])
    +6*(e*m[4]-f*m[5])*(g*m[6]+j*m[7])-t4*t4*t*12-m[8]
   data[k++]=value;data[k++]=value+6;data[k++]=value+10;data[k++]=255
  }
 }
}
