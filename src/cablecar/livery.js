import * as T from 'three'

const sides=[-1,1]
const ivory='#ffed98',ochre='#ba651c',leaf='#ffbd40',edge='#fff4c6'

// All four faces share the paint sheet. The two boards on the roof have
// their own directions, so a return car reads correctly from the uphill lane.
function lettering(c){
 const band=(y,h,a,b,d)=>{
  const wash=c.createLinearGradient(0,y,0,y+h)
  wash.addColorStop(0,a);wash.addColorStop(.42,b);wash.addColorStop(1,d)
  c.fillStyle=wash
  c.fillRect(0,y,1024,h)
 }
 function frame(x,y,w,h,t,color){
  c.strokeStyle=color;c.lineWidth=t
  c.strokeRect(x,y,w,h)
 }
 function name(text,x,y,size,face,max){
  c.textAlign='center'
  c.font='900 '+size+'px '+face
  const gilt=c.createLinearGradient(x,y-size*.66,x,y)
  gilt.addColorStop(0,edge);gilt.addColorStop(.54,ivory);gilt.addColorStop(1,leaf)
  for(const [color,dx,dy] of [['#39101f',2,5],[ochre,0,2],[gilt,0,0]]){
   c.fillStyle=color
   c.fillText(text,x+dx,y+dy,max)
  }
 }
 function crest(x,y,k){
  for(const f of sides){
   c.save()
   c.translate(x,y);c.scale(f*k,k)
   c.strokeStyle=leaf;c.lineWidth=3
   c.beginPath()
   c.moveTo(1,4);c.bezierCurveTo(10,36,36,23,36,6)
   c.bezierCurveTo(36,-10,19,-9,21,2)
   c.bezierCurveTo(23,10,31,5,27,1)
   c.stroke()
   c.fillStyle=ivory
   c.beginPath()
   c.moveTo(7,8);c.quadraticCurveTo(6,-14,22,-24);c.quadraticCurveTo(14,-18,7,8);c.fill()
   c.beginPath()
   c.moveTo(0,-27);c.lineTo(5,-11);c.lineTo(0,5);c.lineTo(-5,-11);c.fill()
   c.restore()
  }
 }
 band(0,128,'#651523','#b12123','#661426')
 for(const [i,t,paint] of [[4,5,leaf],[11,2,ivory]])frame(i,i,1024-2*i,128-2*i,t,paint)
 name('UNION',250,92,86,'Georgia,serif',325)
 name('BAY',585,92,86,'Georgia,serif',226)
 name('18',875,100,104,'Georgia,serif',120)
 for(const x of [51,446,742,970])crest(x,64,.78)
 for(const [j,end] of ['BAY','UNION'].entries()){
  const y=128+192*j
  band(y,192,'#102637','#194849','#112732')
  for(const [i,t,paint] of [[9,11,leaf],[21,3,ivory]])frame(i,y+i,1024-2*i,192-2*i,t,paint)
  name(end,406,y+140,132,'Arial,sans-serif',546)
  name('18',862,y+142,137,'Arial,sans-serif',178)
  for(const x of [82,718])crest(x,y+94,1.1)
 }
}

function atlas(){
 if(typeof document==='undefined')return null
 const sheet=document.createElement('canvas')
 sheet.width=1024;sheet.height=512
 lettering(sheet.getContext('2d'))
 const paint=new T.CanvasTexture(sheet)
 paint.colorSpace=T.SRGBColorSpace
 paint.anisotropy=8
 paint.name='Union Line · lettering and two destinations'
 return paint
}

let placard
function signs(){
 if(!placard){
  const pos=[],uv=[],indices=[]
  function face(y,w,h,top,dy,at){
   const b=pos.length/3
   for(const [s,t] of [[0,0],[1,0],[1,1],[0,1]]){
    const [x,z]=at((s-.5)*w)
    pos.push(x,y+h*(t-.5),z)
    uv.push(.002+.996*s,1-(top+1+(1-t)*(dy-2))/512)
   }
   indices.push(b,b+1,b+2,b,b+2,b+3)
  }
  for(const d of sides){
   face(1.012,4.935,.58,0,128,u=>[d*u,d*1.294])
   face(3.665,1.983,.402,d===1?128:320,192,u=>[d*4.183,-d*u])
  }
  const board=new T.BufferGeometry()
  board.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  board.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  board.setIndex(indices);board.computeVertexNormals()
  const paint=atlas()
  const material=new T.MeshBasicMaterial({map:paint,color:paint?0xffffff:0xc03723,toneMapped:false})
  placard=new T.Mesh(board,material)
  placard.name='UNION • BAY • 18'
 }
 return placard.clone()
}

// The bright centre fades to amber a brass bezel. The rear
// marker is a ruby lens in the same brass casting.
function fixtures(){
 const points=[],colors=[],normals=[],index=[],color=new T.Color()
 const chrome=0xffc963,iron=0x343243,oxide=0x7d3612,black=0x152832
 const put=(g,paint,x,y,z)=>{
  const {position:p,normal:n}=g.attributes,base=points.length/3
  color.setHex(paint)
  for(let i=0;i<p.count;i++){
   points.push(x+p.getX(i),y+p.getY(i),z+p.getZ(i))
   normals.push(n.getX(i),n.getY(i),n.getZ(i))
   color.toArray(colors,colors.length)
  }
  for(const i of g.index.array)index.push(i+base)
 }
 for(const d of sides){
  const disk=(paint,x,y,z,r,length,tip=r)=>put(
   new T.CylinderGeometry(tip,r,length,20).rotateZ(-d*Math.PI*.5),paint,d*x,y,z)
  put(new T.BoxGeometry(.185,.432,2.025),black,d*4.08,3.665,0)
  put(new T.BoxGeometry(.206,.039,2.061),chrome,d*4.08,3.874,0)
  put(new T.BoxGeometry(.185,.027,2.046),oxide,d*4.08,3.449,0)
  disk(iron,4.069,1,0,.285,.038)
  disk(oxide,4.112,1,0,.244,.065,.269)
  disk(chrome,4.148,1,0,.269,.044)
  disk(black,4.176,1,0,.235,.022)
  disk(chrome,4.19,1,0,.212,.01)
  for(let i=0;i<8;i++){
   const a=i*Math.PI*.25
   disk(oxide,4.171,1+.252*Math.sin(a),.252*Math.cos(a),.013,.009)
  }
  for(const s of sides){
   disk(iron,4.049,2.993,s*.987,.089,.073)
   disk(chrome,4.09,2.993,s*.987,.075,.016)
  }
 }
 const shell=new T.BufferGeometry()
 for(const [k,v] of [['position',points],['color',colors],['normal',normals]]){
  shell.setAttribute(k,new T.Float32BufferAttribute(v,3))
 }
 shell.setIndex(index)
 const trim=new T.Mesh(shell,new T.MeshStandardMaterial({vertexColors:true,metalness:.27,roughness:.36}))
 trim.name='Crown, headlights and bolts'
 return trim
}

let housing
export function livery(){
 const root=new T.Group()
 root.name='Roll signs and lamps'
 housing??=fixtures()
 root.add(signs(),housing.clone())
 const pair=[]
 for(const d of sides){
  const front=new T.MeshBasicMaterial({color:0xfffdb1,toneMapped:false})
  const face=new T.SphereGeometry(1,18,10)
  const lamp=new T.Mesh(face,front)
  lamp.name=d>0?'Bay lamp':'Union lamp'
  lamp.scale.set(.046,.195,.195)
  lamp.position.set(d*4.194,1,0)
  root.add(lamp)
  pair.push({d,front})
  for(const k of sides){
   const marker=new T.Mesh(face,front)
   marker.position.set(4.101*d,2.993,k*.987)
   marker.scale.set(.019,.059,.059)
   root.add(marker)
  }
 }
 function update(direction){
  for(const {d,front} of pair)front.color.setHex(direction*d>=0?0xfff7a5:0xff2511)
 }
 update(1)
 return {root,update}
}
