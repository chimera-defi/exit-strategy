const {abs,min,max,sin,cos,PI,floor}=Math
const broad=[0x72a04c,0x569353,0x26866c,0x41875b,0x9faf56,0x439567,0x87a846]
const bloom=[0xf68b99,0xffc686,0xe26648,0xfdd25a,0xe99380]
const redwood=[0x2a7663,0x255e5c,0x32755b,0x427e54]
const choose=(rng,a)=>a[floor(rng()*a.length)]
const turn=2*PI

// Crown shapes vary with the slope. A low layer of flowering cherries
// alternates with broad cypress canopies and tall, narrow conifers.
export function crown(b,rng,x,y,s,r,style){
 const tall=style===2,bush=style===0
 const c=choose(rng,bush?bloom:tall?redwood:broad)
 const z=r*(tall?.53:bush?.89:.96)
 const width=z*(.72+rng()*.49),h=y+r*(tall?2.45:bush?1.19:1.75)
 const phase=rng()*turn
 const n=bush?5:6,band=[],cap=[]
 const wind=.24*r
 const head=[x+wind,h,s-.44*wind,1.144],base=[x,y+.14*r,s,.426]
 for(let j=0;j<n;j++){
  const t=phase+j*turn/n,k=.93+rng()*.22
  const dx=z*cos(t)*k,dz=width*sin(t)*k
  const shine=.834+.129*sin(t)-.202*cos(t)
  band.push([x+dx,y+r*(tall?.43:.61)+rng()*.2*r,s+dz,shine])
  cap.push([x+dx*.703+wind,y+(h-y)*(.78+rng()*.13),s+dz*.703,shine*1.193])
 }
 for(let j=0;j<n;j++){
  const k=(j+1)%n,u=band[j],v=band[k]
  b.plane([v,u,base],c)
  if(tall)b.plane([u,v,head],c)
  else{
   b.plane([u,v,cap[k],cap[j]],c)
   b.plane([cap[j],cap[k],head],c)
  }
 }
 b.block(x,y-.82,s,.45,r*.69+.83,.44,0x774832)
}

function deck(b,t,x,s,water,east){
 const timber=east?0xd3452b:0x835131
 const gold=east?0xffce65:0xc2b681
 const z=1.53
 function point(i,v,rise){
  const u=(i-11)/11,k=1-u*u
  const h=t.level(x+26*u,s+v)+(water-t.level(x,s)+3.27)*k
  return [x+26*u,h+rise+.047,s+v]
 }
 for(let i=0;i<22;i++){
  const j=i+1
  b.plane([point(i,-z,0),point(j,-z,0),point(j,z,0),point(i,z,0)],i%2?0xffdd97:0xe9b567)
  for(const f of [-1,1]){
   const a=f<0?i:j,d=f<0?j:i,v=f*z
   const band=(l,r,c)=>b.plane([point(a,v,l),point(d,v,l),point(d,v,r),point(a,v,r)],c)
   band(-.594,0,timber)
   band(.912,1.12,timber)
   const pad=.15
   b.plane([point(i,v-pad,1.12),point(j,v-pad,1.12),point(j,v+pad,1.12),point(i,v+pad,1.12)],gold)
   const [px,h,pz]=point(i,v,0)
   if(i%2===1){
    const y=i===3||i===7||i===15||i===19?water-1.11:h-.23
    b.block(px,y,pz,.329,h-y+1.41,.331,timber)
    b.block(px,h+1.4,pz,.46,.24,.46,gold)
   }
  }
 }
}

function skiff(b,x,h,s,angle,c){
 const p=(u,v,y)=>[x+u*cos(angle)-v*sin(angle),h+y,s+v*cos(angle)+u*sin(angle)]
 for(const f of [-1,1]){
  b.plane([p(.71*f,-f,.29),p(.71*f,f,.29),p(.32*f,f,.46),p(.32*f,-f,.46)],0xffedc4)
 }
 b.plane([p(-.62,-1,.265),p(.62,-1,.265),p(.62,1,.265),p(-.62,1,.265)],c)
 b.plane([p(-.62,1,.265),p(.62,1,.265),p(0,2.38,.47)],c)
 b.plane([p(.62,-1,.265),p(-.62,-1,.265),p(0,-2.16,.47)],c)
 b.plane([p(-.54,-.22,.47),p(.54,-.22,.47),p(.54,.22,.47),p(-.54,.22,.47)],0xdeb370)
}

function pond(b,t,rng,east){
 const {x,s,level}=t,water=level(x,s)-.916
 const n=40
 const rim=[],cut=[],shore=[],edge=[],bank=[],lake=[]
 for(let i=0;i<n;i++){
  const u=turn*i/n
  const a=cos(u),d=sin(u),w=26/max(abs(a),abs(d))
  const radius=15.61+1.63*sin(3*u)+1.08*cos(4*u)+.682*sin(5*u)
  function ray(l,h,k=1){return [x+l*a,h,s+l*d,k]}
  edge.push(ray(w,level(x+w*a,s+w*d)))
  bank.push(ray(radius+3.1,water+1.09+rng()*.35))
  shore.push(ray(radius+.32,water+.458+rng()*.147,.915))
  cut.push(ray(radius,water))
  rim.push(ray(radius-.605,water))
  lake.push(ray(radius-2.289,water))
 }
 for(let i=0;i<n;i++){
  const j=(i+1)%n
  const band=(inner,outer,c)=>b.plane([inner[i],outer[i],outer[j],inner[j]],c)
  band(bank,edge,0x88af69)
  band(shore,bank,east?0xded093:0xe5bc7b)
  band(cut,shore,i%3===0?0x947b5c:0xae916d)
  band(rim,cut,0x9ee3c9)
  band(lake,rim,0x53bdb7)
  b.plane([[x,water,s],lake[i],lake[j]],0x278c9d)
 }
 deck(b,t,x,s,water,east)
 for(const f of [-1,1]){
  skiff(b,x+f*6.376,water,s-f*8.15,.66+f*1.39,f>0?0xc93b2f:0xf8b32e)
  const u=x+f*11,v=s+f*7
  b.plane([[u-1,water+.02,v-.043],[u+2,water+.02,v-.043],[u+2,water+.02,v+.077],[u-1,water+.02,v+.077]],0xacedd8)
 }
 for(let i=0;i<21;i++){
  const u=rng()*18-9,v=(rng()*.7+.38)*(10-abs(u)*.44)*(i%2?-1:1)
  b.slab(x+u,water+.024+i*.001,s+v,.5+rng()*1.7,.063+rng()*.151,0x9ddadb)
 }
 for(const i of [3,6,9,13,16,23,26,29,33,36]){
  const [u,h,v]=bank[i]
  crown(b,rng,u,h-.31,v,2.4+rng()*1.387,i%3===0?0:1)
 }
}

// Square streets at the edge become paths inside the park. Their end
// vertices use the same surface samples as the adjacent city blocks.
export function garden(b,t,rng,feature){
 const {x,s,a,p,level}=t,east=x>0
 const cx=east?170:-170,cz=east?480:224
 const i=(x-cx)/64,j=(s-cz)/64
 const lake=abs(x)===106&&j===0
 const bed=i===0&&j!==0?29:i===0?21:j===0?23:j<0?30:31
 const X=[a,a+6,a+58,a+64],S=[p,p+6,p+58,p+64]
 const point=(u,v)=>[X[u],level(X[u],S[v]),S[v]]
 for(let u=0;u<3;u++)for(let v=0;v<3;v++){
  const central=u===1&&v===1
  if(central&&lake)continue
  const rim=(u-1===i&&i!==0)||(v-1===j&&j!==0)
  const tile=central?bed:rim?(u===1?26:v===1?25:27):0
  const color=central?0xfff9ea:rim?0xf9eee2:u===1||v===1?0x90ad58:0x84a45d
  b.plane([point(u,v),point(u+1,v),point(u+1,v+1),point(u,v+1)],color,tile)
 }
 if(lake)pond(b,t,rng,east)
 if(feature)return
 // A clear sightline across each pond and a route for the garden railway.
 for(let k=0;k<23;k++){
  const u=(rng()-.5)*48,d=(rng()-.5)*48
  const X=x+u,S=s+d,rad=max(abs(X-cx),abs(S-cz))
  if(rad<48||lake||abs(u)<3||abs(d)<2.9||u*u+d*d<234)continue
  if(bed===23&&max(abs(u),abs(d))<22.5)continue
  const kind=k%5===1?0:k%3?2:1
  crown(b,rng,X,t.level(X,S)-.07,S,2.435+rng()*2.75,kind)
 }
}
