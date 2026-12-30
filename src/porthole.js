import * as T from 'three'
import {clamp,ease} from './course.js'

export function porthole(group,image){
 // The two sides of the moon gate are a moving miniature and a glimpse
 // of the actual game. Face the postcard outward on the final approach.
 const loader=new T.TextureLoader()
 const plate=new T.Mesh(new T.CircleGeometry(9.26,64),new T.MeshBasicMaterial({toneMapped:false}))
 plate.name='Next shore'
 plate.rotation.y=Math.PI
 plate.position.z=-.29
 plate.visible=false
 group.add(plate)
 let request='',key='',photo=null
 return (id,dist)=>{
  if(id!==request&&dist<117){
   request=id
   const data=image?.(id)
   // File URLs have opaque origins. The offline host passes their pixels
   // inline. An HTTP host can also point to a normal same-origin JPEG.
   if(data&&(data.startsWith('data:image/')||/^https?:$/.test(location.protocol))){
    loader.load(data,map=>{
     if(request!==id){map.dispose();return}
     if(photo)photo.dispose()
     key=id;photo=map
     map.colorSpace=T.SRGBColorSpace
     const {width:w,height:h}=map.image
     map.repeat.set(Math.min(h/w,1),Math.min(w/h,1))
     map.offset.set((1-map.repeat.x)*.5,(1-map.repeat.y)*.55)
     plate.material.map=map;plate.material.needsUpdate=true
    })
   }
  }
  const flip=id===key&&photo?ease(clamp((55-dist)/19)):0
  group.rotation.y=Math.PI*flip
  plate.visible=flip>0
  return flip
 }
}
