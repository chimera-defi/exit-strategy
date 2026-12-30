// A ring of loggias above deep, stepped retaining walls. Local u follows
// each frontage, v projects outwards. Negative y is below the garden.
const themes={
 // masonry, trim, reveal, glass, cap, hedge, flowers
 garden:[0xc79568,0xffefc6,0x483e40,0x155367,0x167776,0x197954,0xff6457],
 mill:[0xba6046,0xffdda7,0x482c3a,0x20445a,0x254556,0x457b3c,0xffb529],
 radio:[0x657785,0xcacdd0,0x182b40,0x245775,0xd6462b,0x345d53,0xff9525]
}
const {min,max,sin,cos,PI}=Math

// True soffits run back from the voussoirs to a dark window plane.
function loggia(face,x,w,top,h,v,c,radio){
 const [,trim,shadow,glass,cap]=c
 const bot=top-h+.124*h
 const r=w*.322,arch=min(h*.294,r),spring=top-.205*h-arch
 const aft=v+.048,front=v+.39
 const point=(a,s,d)=>[x+r*s*cos(a),spring+arch*s*sin(a),d]
 const sectors=radio?2:6
 for(let i=0;i<sectors;i++){
  const a=PI*i/sectors,b=PI*(i+1)/sectors
  face([point(a,1,front),point(a,1.211,front),point(b,1.211,front),point(b,1,front)],trim)
  face([point(a,1.211,front),point(a,1.211,v),point(b,1.211,v),point(b,1.211,front)],c[0])
  face([point(a,1,aft),point(a,1,front),point(b,1,front),point(b,1,aft)],shadow)
  face([[x,spring,aft],point(a,1,aft),point(b,1,aft)],i%2?cap:glass)
 }
 const rect=(l,r,b,t,d,color)=>face([[l,b,d],[r,b,d],[r,t,d],[l,t,d]],color)
 rect(x-r,x+r,bot,spring,aft,glass)
 rect(x-.121,x+.121,bot,spring,aft+.08,shadow)
 rect(x-r,x+r,spring-.189,spring+.028,aft+.08,shadow)
 for(const side of [-1,1]){
  const u=x+side*r,a=[u,bot,front],b=[u,spring,front]
  const inside=[a,b,[u,spring,aft],[u,bot,aft]]
  face(side>0?inside:inside.reverse(),shadow)
  const k=x+side*1.211*r
  const outside=[[k,bot,front],[k,spring,front],[k,spring,v],[k,bot,v]]
  face(side<0?outside:outside.reverse(),c[0])
  rect(min(u,k),max(u,k),bot,spring,front,trim)
 }
 rect(x-1.216*r,x+1.216*r,bot-.217,bot+.037,front,trim)
}

function cascade(face,x,w,v,i,c,h){
 // Layered leaves fall in front of the projecting pier.
 const drop=min(3.9,h*.622)*(.761+.21*cos(i*2.9))
 for(let j=-1;j<=1;j++){
  const u=x+j*w*.217,y=-drop*(j===0?1:.625+.18*sin(i+j))
  const t=v+.12-.017*j
  face([[u,y,t+.12],[u+w*.268,-.374,t],[u-w*.268,-.374,t]],j?c[5]:0x429452)
 }
 face([[x-w*.44,-.451,v+.164],[x+w*.44,-.451,v+.164],
  [x+w*.33,-.14,v+.18],[x-w*.31,-.14,v+.18]],c[6])
}

export function terrace(b,w,d,drop,kind){
 const c=themes[kind],[wall,trim,shade,glass,cap,leaf]=c
 const levels=max(1,Math.ceil(drop/11.9)),h=drop/levels
 const scale=min(1,(32-max(w,d)/2)/1.82)
 for(let side=0;side<4;side++){
  const half=(side%2?d:w)*.5,depth=(side%2?w:d)*.5
  const n=half>28?7:5
  const p=(u,y,v)=>{
   const z=depth+v*scale
   return side===0?[u,y,z]:side===1?[z,y,-u]:side===2?[-u,y,-z]:[-z,y,u]
  }
  const face=(points,color)=>b.face(points.map(a=>p(...a)),color)
  // Extend the mitred corners by the same amount on both meeting walls.
  const band=(y,v,t,r,color)=>{
   const a=half+v*scale,k=half+r*scale
   face([[-a,y,v],[a,y,v],[k,t,r],[-k,t,r]],color)
  }
  const bay=(2*half-1.19)/n
  const first=-bay*n/2
  for(let j=0;j<levels;j++){
   const top=-j*h,bot=top-h,v=.101+j*.841/max(1,levels-1)
   band(bot,v,top,v,j%2?0x857569:wall)
   band(top-h*.093,v+.419,top-h*.032,v+.419,trim)
   band(top-h*.032,v+.419,top,v+.419,j?leaf:cap)
   band(top,v+.419,top,j?v-.841/(levels-1):0,j?leaf:trim)
   band(bot,v+.278,bot+h*.088,v+.191,shade)
   band(bot+h*.088,v+.191,bot+h*.11,v,trim)
   for(let i=0;i<n;i++){
    const x=first+(i+.5)*bay
    if(j===0&&h>2.56)loggia(face,x,bay,top,h,v,c,kind==='radio')
    else{
     const a=bay*.247,mid=top-h*.459
     face([[x-a,mid-h*.211,v+.067],[x+a,mid-h*.211,v+.067],
      [x+a,mid+h*.211,v+.067],[x-a,mid+h*.211,v+.067]],shade)
     for(const s of [-1,1]){
      const y=mid+s*h*.094
      face([[x-a,y,v+.143],[x+a,y,v+.143],[x+a,y+h*.06,v+.143],[x-a,y+h*.06,v+.143]],glass)
     }
    }
   }
  }
  // Battered stone piers cast alternating bands of light around each side.
  for(let i=0;i<=n;i++){
   const u=first+bay*i,foot=1.589,lip=.667
   const a=[u-.741,-drop,foot],q=[u+.741,-drop,foot]
   const r=[u+.492,-.105,lip],s=[u-.492,-.105,lip]
   face([a,q,r,s],trim)
   face([a,s,[u-.492,-.105,0],[u-.741,-drop,0]],shade)
   face([q,[u+.741,-drop,0],[u+.492,-.105,0],r],wall)
   face([s,r,[u+.492,-.105,0],[u-.492,-.105,0]],cap)
   if(drop>1.28) cascade(face,u,1.62,lip,side*n+i,c,h)
  }
  // A pair of lit gateposts flanks an open approach on every axis.
  for(const s of [-1,1]){
   const u=s*bay*.5
   const [x,,z]=p(u,0,.298)
   b.box(x,.309,z,.637,.817,.637,cap)
   b.box(x,.923,z,.469,.472,.469,0xffcd6c)
   b.cap(x,1.159,z,.472,.388,shade,4,.098)
   const end=s*(half-.258),L=Math.abs(end-u)
   const [x0,,z0]=p((end+u)/2,0,.284)
   const span=(y,a,l,k,color)=>b.box(x0,y,z0,side%2?k:l,a,side%2?l:k,color)
   span(.117,.292,L,.429,trim)
   span(.311,.253,L,.378,leaf)
  }
 }
}
