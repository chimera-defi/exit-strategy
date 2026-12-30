import {TAU,canopy,sides,post,brass,steel,coal,paper,disc} from './kit.js'

const {cos,sin,PI}=Math
const sugo=0xba2016,oven=0x452236,rind=0xb65519
const cheese=0xffc72b,cream=0xffebad,basil=0x188850,pepper=0xff3527

// This wood-fired oven turns every slice on the same brass pivot.
export function pizza(b,a){
 b.box(0,1.187,-.286,1.735,.56,.58,oven)
 disc(b,0,1.448,-.289,.512,.592,sugo,16,PI)
 b.box(0,1.454,.048,1.298,.122,.138,rind)
 b.rod([0,1.447,-.138],[0,1.447,.302],.102,steel,9)
 for(const f of sides){
  post(b,f*1.057,-.483,1.754,steel)
  canopy(b,f*.853,1.703,.644,1.304,5,basil,paper,-f*.426)
  for(let j=0;j<3;j++){
   const x=f*(.627+.156*j)
   b.box(x,1.409,-.044,.149,.702,.524,j===1?paper:sugo)
   b.box(x,1.389,.246,.156,.421,.047,coal)
   b.box(x,1.284,.277,.108,.166,.021,j===1?cream:pepper)
   for(let h=0;h<2;h++)b.box(x,1.007+.084*h,.273,.156,.08,.048,(j+h)%2?oven:paper)
  }
  b.box(f*.812,1.081,.394,.57,.069,.368,brass)
  for(let j=0;j<2;j++)b.cap(f*(.699+j*.227),1.109,.466,.079,.263,j?basil:paper,8,.057)
 }
 for(let i=0;i<6;i++){
  const angle=i*TAU/6,del=i===0?.406:.48
  const lift=i===0?.039:0
  const at=(d,u,z)=>[d*cos(angle+u)+lift*cos(angle),d*sin(angle+u)+lift*sin(angle),z]
  const p=at(.029,0,.082)
  for(let j=0;j<4;j++){
   const l=del*(j/2-1),r=l+.5*del
   a.face([p,at(.437,l,.082),at(.437,r,.082)],i%2?cheese:cream)
   a.face([at(.029,0,-.042),at(.475,r,-.042),at(.475,l,-.042)],rind)
   a.face([at(.437,l,.082),at(.486,l,.107),at(.486,r,.107),at(.437,r,.082)],0xf18514)
   a.face([at(.475,l,-.042),at(.475,r,-.042),at(.486,r,.107),at(.486,l,.107)],rind)
  }
  for(const s of sides){
   const q=[at(.029,0,-.042),at(.475,s*del,-.042),at(.486,s*del,.107),at(.437,s*del,.082)]
   a.face(s>0?[p,q[3],q[0]]:[q[0],q[3],p],cheese)
   a.face(s>0?q:q.reverse(),cheese)
  }
  for(const [r,u] of [[.218,-.042],[.35,.185],[.352,-.227]]){
   const [x,y,z]=at(r,u,.096)
   disc(a,x,y,z,.063,.022,sugo,9)
   disc(a,x-.005,y+.009,z+.012,.052,.016,pepper,8)
  }
  const [x,y]=at(.275,.265,0)
  a.box(x,y,.111,.028,.084,.027,basil,0,angle+.738)
 }
 disc(a,0,0,.075,.082,.135,steel,10)
 disc(a,0,0,.151,.047,.055,brass,8)
 return (m,t)=>{
  m.position.set(0,1.447,.347)
  m.rotation.z=t*1.21+.047*sin(t*4.84)
 }
}
