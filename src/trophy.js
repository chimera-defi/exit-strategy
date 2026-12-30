import * as T from 'three'
import {prop,place,brass,paper,steel} from './art.js'
import {disc} from './metal.js'
import glaze from './pearl.webp'
import {mesh,indices,vertices} from './lion-kit.js'

// An original lacquer lion, following the colours of the dance on the
// pavement. Decode its single casting on the first winning premiere.
let casting
function porcelain(){
 if(!casting){
  const packed=Uint8Array.from(atob(mesh),c=>c.charCodeAt(0)).buffer
  const body=new T.BufferGeometry()
  const positions=indices*2,uvs=positions+6*vertices,faces=uvs+4*vertices
  body.setIndex(new T.BufferAttribute(new Uint16Array(packed,0,indices),1))
  body.setAttribute('position',new T.BufferAttribute(new Int16Array(packed,positions,3*vertices),3,true))
  body.setAttribute('uv',new T.BufferAttribute(new Uint16Array(packed,uvs,2*vertices),2,true))
  body.setAttribute('normal',new T.BufferAttribute(new Int8Array(packed,faces,3*vertices),3,true))
  const map=new T.TextureLoader().load(glaze)
  map.colorSpace=T.SRGBColorSpace
  map.flipY=false
  map.anisotropy=4
  const material=new T.MeshStandardMaterial({name:'Pearl glaze',map,roughness:.245,metalness:.117,
   emissiveMap:map,emissive:0xffffff,emissiveIntensity:.23})
  casting=new T.Mesh(body,material)
  casting.name='Lion of the Bay'
  casting.receiveShadow=casting.castShadow=true
 }
 return casting.clone()
}

export function award(party,{at,dir}){
 const base=prop('The Grand Prize'),red=0xae1c29
 // Sink the foot into the sloped carpet. Level the turntable above it.
 const pitch=Math.abs(Math.tan(dir))*.588
 base.cap(0,.04-pitch,0,.574,.158+pitch,steel,28,.529)
 base.cap(0,.194,0,.543,.071,brass,28)
 base.cap(0,.257,0,.536,.184,steel,28,.401)
 base.cap(0,.433,0,.39,.39,red,28,.254)
 base.cap(0,.743,0,.336,.153,brass,28,.51)
 base.cap(0,.896,0,.539,.083,steel,28)
 base.cap(0,.966,0,.543,.027,brass,28)
 base.cap(0,.992,0,.367,.115,red,24,.286)
 base.cap(0,1.088,0,.307,.054,brass,24)
 disc(base,0,.554,.408,.188,.107,brass,16)
 disc(base,0,.554,.472,.162,.048,red,16)
 const star=i=>{
  const angle=i*Math.PI/5,r=i%2?.057:.145
  return [Math.sin(angle)*r,.554+Math.cos(angle)*r,.502]
 }
 for(let i=0;i<10;i++)base.face([[0,.554,.533],star(i+1),star(i)],paper)
 const root=place(party,base.finish(),0,at(0),1.473)
 // The GLB is 1 m tall. A packed unit is half a metre. Enlarge the
 // exhibition copy to 1.25 m, seating the jaw 25 mm into the top cap.
 const height=1.25
 const lion=place(root,porcelain(),0,1.142-.025+height/2,0)
 lion.scale.setScalar(.5*height)
 return {root,play(t){lion.rotation.y=.371*Math.sin(t*1.221)}}
}
