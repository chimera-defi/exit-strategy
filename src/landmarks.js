import {beacon} from './wharfLight.js'
import {movie} from './cinema.js'
import {telescope} from './observatory.js'
import * as T from 'three'
import {prop} from './art.js'
import {ground} from './course.js'
import {esplanade} from './esplanade.js'
import {marquees} from './parade.js'
import {coffee} from './roast.js'
import {wheel} from './flight.js'
import {cloud} from './cloud.js'

const landmarks=[telescope,coffee,wheel,movie,cloud,beacon]
export function attraction(id,side,s){
 const b=prop('Landmark '+id),root=new T.Group()
 root.position.set(side*54,ground(s)+.16,-s)
 root.rotation.y=-side*Math.PI/2
 const yard=marquees(root,b)
 const {stage,entrance}=esplanade(root,yard,id,side,s)
 const kit=marquees(stage,b)
 const animate=landmarks[id](stage,b,kit,entrance)
 const bulbs=kit.finish(),lanterns=yard.finish()
 const play=t=>{animate(t);bulbs(t);lanterns(t)}
 stage.add(b.finish())
 return id===3?{root,play,setShow:animate.setShow}:{root,play}
}
