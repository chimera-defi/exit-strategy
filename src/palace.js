import * as T from 'three'
import {group,bake,mat,oval,box,rod,tube} from './ride/kit.js'
import {faceSign,place} from './art.js'
import {clamp,generator} from './course.js'

const {cos,sin,PI}=Math
const ruby=0x9d1534,wine=0x470d25,brass=0xc87735,chocolate=0x381936,foam=0xffd787
const fur=[0x495263,0xd18e48,0x42355d,0xaf6942,0x8e7189,0x386484,0xd0a780]
function moviegoer(root,j,rng){
 const h=group(root)
 h.userData.joint=true
 const tint=fur[j%fur.length],kind=j%4
 const soft=mat(tint,.74)
 oval(h,[0,.02,0],[.417,.356,.282],soft,[0,0,.07],14,8)
 if(kind===3){
  oval(h,[0,.263,0],[.442,.05,.35],chocolate)
  oval(h,[0,.328,0],[.346,.157,.257],0x8c1f3a)
  oval(h,[.317,.341,.046],[.054,.051,.035],brass)
 }
 for(const i of [-1,1]){
  const ear=kind===1?.385+.11*rng():kind===3?.097:.145
  oval(h,[i*(kind===1?.163:.249),kind===3?.204:kind===1?.437:.25,0],[.109,ear,.111],soft,[.15,0,-i*(kind===1?.21:.73)],10,7)
  if(kind===2)oval(h,[i*.352,.012,0],[.123,.192,.197],0x32484b,[0,0,-i*.25],11,7)
 }
 if(kind===2)tube(h,[[-.359,.011,.029],[-.323,.243,.018],[0,.39,.02],[.323,.243,.017],[.36,.017,.031]],.028,0xdd891b)
 oval(h,[0,-.214,0],[.466,.116,.324],kind===0?0xcf501d:0x532c51)
 return h
}
function treats(o,rng){
 const boxOfCorn=group(o,[.486,.237,.273],[0,0,.155])
 boxOfCorn.userData.joint=true
 box(boxOfCorn,[0,0,0],[.424,.436,.254],.039,ruby)
 for(let i=-1;i<2;i++)box(boxOfCorn,[i*.123,0,.129],[.054,.427,.011],.004,foam)
 for(let i=0;i<18;i++){
  const x=rng()*.319-.16
  oval(boxOfCorn,[x,.211+rng()*.099,.18*rng()-.09],[.069,.069,.061],i%3?foam:0xfff0d7,undefined,6,4)
 }
 return boxOfCorn
}
function stalls(scene,count,dx,dir,depth,y,size){
 const row=group(scene,[0,y,depth])
 const rng=generator(count+950)
 const heads=[]
 for(let i=0;i<count;i++){
  const x=(i-(count-1)*.5)*dx
  const chair=group(row,[x,0,0])
  box(chair,[0,-.114,.213],[dx*.936,.98,.325],.14,wine)
  box(chair,[0,.23,.265],[dx*.923,.294,.311],.118,ruby)
  if(rng()<.21)continue
  const h=moviegoer(chair,i+dir,rng)
  h.position.y=.494
  h.scale.setScalar(size*(.88+.186*rng()))
  const popcorn=i%5===1?treats(chair,rng):null
  heads.push({h,popcorn,seed:rng()*11})
 }
 bake(row)
 row.traverse(o=>o.layers.set(1))
 return heads
}
function drape(root,sign){
 const curtain=new T.PlaneGeometry(1,10,48,9)
 const attr=curtain.attributes.position
 for(let i=0;i<attr.count;i++){
  const u=curtain.attributes.uv.getX(i),v=curtain.attributes.uv.getY(i)
  const edge=(1-u)*Math.sin(v*PI*1.35)
  attr.setXYZ(i,sign*(u+.19*edge),attr.getY(i),.18*cos(9.43*PI*u+edge)+.036*cos(57*u))
 }
 curtain.computeVertexNormals()
 const m=new T.Mesh(curtain,new T.MeshStandardMaterial({color:ruby,roughness:.71,side:T.DoubleSide}))
 m.position.z=2
 root.add(m)
 return m
}
function house(scene){
 const walls=group(scene)
 box(walls,[0,0,0],[40,11,.3],.1,0x17091e)
 for(let i=0;i<3;i++){
  const y=4.18+i*.314
  box(walls,[0,y,1],[40,.247,.25],.062,i===0?brass:ruby)
  box(walls,[0,y+.142,1.1],[40,.034,.25],.015,i===2?brass:foam)
 }
 for(let i=-31;i<=31;i++)oval(walls,[i*.423,4.222,1.39],[.052,.052,.04],foam,undefined,9,7)
 for(let i=-3;i<=3;i++){
  const a=i/6*PI
  rod(walls,[0,4,.79],[Math.sin(a)*3.2,5.64,1],.017,.084,brass)
 }
 const title=place(scene,faceSign('T H E   P A L A C E','#580f25','#ffdfa0',3.845,.584,{width:672,height:102,line:true}),0,4.475,1.68)
 const borders=[],drapes=[]
 for(const d of [-1,1]){
  const pillar=group(scene)
  for(const [x,w,c] of [[.032,.113,foam],[.126,.091,ruby],[.261,.169,brass],[.376,.043,foam]]){
   box(pillar,[x*d,0,1.071],[w,8.4,.109],.023,c)
  }
  for(let i=0;i<16;i++)oval(pillar,[.265*d,-3.48+i*.48,1.14],[.04,.04,.034],foam,undefined,7,5)
  bake(pillar)
  borders.push({d,pillar})
  drapes.push({d,velvet:drape(scene,d)})
 }
 bake(walls)
 const heads=stalls(scene,30,.878,3,2.4,-4.389,.77)
 heads.push(...stalls(scene,23,1.187,2,3.8,-4.785,1))
 const lamp=new T.DirectionalLight(0xff9a5d,2.9)
 lamp.position.set(1,7,-4)
 const shine=new T.DirectionalLight(0x7ab8ee,1.67)
 shine.position.set(-5,5,3)
 const houseLight=new T.HemisphereLight(0xe1b4df,0x4a1742,.74)
 for(const light of [lamp,shine,houseLight]){
  light.layers.enable(1)
  scene.add(light)
 }
 return (w,screen,pic,reduce)=>{
  title.scale.setScalar(Math.min(1,w*.324))
  for(const {pillar,d} of borders)pillar.position.x=d*screen
  for(const {velvet,d} of drapes){
   velvet.position.x=d*(screen+.39)
   velvet.scale.x=Math.max(.03,w-screen-.26)
  }
  const time=pic.time
  const win=pic.shot.cam==='payoff'?clamp((pic.u-.21)*9):0
  const jump=pic.shot.cam==='ferry'?sin(pic.u*PI):0
  const beat=sin(pic.u*PI)
  lamp.intensity=reduce?2.9:2.33+.976*beat+win
  for(const {h,popcorn,seed} of heads){
   const t=time*2.7+seed
   const bounce=reduce?0:win*(.082+.096*Math.abs(sin(t*3)))+jump*.074
   h.position.y=.474+bounce+(reduce?0:.029*sin(t))
   h.rotation.z=.082*sin(seed)+(reduce?0:.064*sin(t+1)+.138*cos(seed)*beat)
   if(popcorn)popcorn.position.y=.319+bounce+.1*(reduce?0:cos(t))+.31*win
  }
 }
}

// The room surrounds the same live scene as a normal screening. Draw the
// projection in a smaller viewport, so glass, shadows and depth stay intact.
export function auditorium(renderer,titles){
 const room=new T.Scene()
 room.background=new T.Color(0x190a11)
 const camera=new T.OrthographicCamera(-9,9,5,-5,.05,30)
 camera.position.z=14
 const move=house(room)
 const size=new T.Vector2()
 let bounds
 function begin(pic,reduce){
  renderer.getSize(size)
  const w=size.x,h=size.y
  const ratio=w/h
  const left=ratio<1?.052:.118
  const top=ratio<1?.11:h<492?.153:.108
  const bottom=ratio<1?.206:.149
  const x=Math.round(w*left),y=Math.round(h*bottom)
  const width=w-2*x,height=h-y-Math.round(h*top)
  bounds={w,h,width,height}
  camera.left=-5*ratio;camera.right=5*ratio
  camera.updateProjectionMatrix()
  move(5*ratio,5*width/h,pic,reduce)
  renderer.render(room,camera)
  renderer.setViewport(x,y,width,height)
  renderer.setScissor(x,y,width,height)
  renderer.setScissorTest(true)
  Object.assign(titles.style,{left:100*x/w+'%',top:100*(h-y-height)/h+'%',width:100*width/w+'%',height:100*height/h+'%'})
  return bounds
 }
 function finish(){
  const {w,h}=bounds
  renderer.setScissorTest(false)
  renderer.setViewport(0,0,w,h);renderer.setScissor(0,0,w,h)
  // The front row sits in front of the picture. The film should not
  // crop a pair of tall ears or a tub of popcorn as it bobs up.
  const background=room.background,clear=renderer.autoClear
  try{
   renderer.autoClear=false
   renderer.clearDepth()
   room.background=null
   camera.layers.set(1)
   renderer.render(room,camera)
  }finally{
   renderer.autoClear=clear
   room.background=background
   camera.layers.set(0)
  }
 }
 return {begin,finish}
}
