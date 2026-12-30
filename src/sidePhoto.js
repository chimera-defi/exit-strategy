import {ground,clamp} from './course.js'
import {FRONT,BACK,REACH,carX,roofY} from './avenue.js'
import {ARCS,GONG,GONGS,LANTERNS,gongX} from './demoday.js'

// Wheel collision uses the kerbs. A camera on a boom can cross the sidewalk
// all the way to the verandas. Follow the sightline out from the face.
export function orbit(g,x,s,y,q,c,dy,d){
 const {track:t}=g, west=t.key==='demoDay'
 const roof=!west&&s>=FRONT-.3&&s<=BACK+.3&&y>=roofY()
 const overCar=(X,S)=>S>=FRONT-.32&&S<=BACK+.32&&Math.abs(carX(g.time)-X)<REACH+.32
 const under=(X,S,Y)=>{
  const w=X-t.x0
  if(Math.abs(w)>11.28)return true
  const road=ground(S)
  for(const r of t.ramps)if(S>=r.s-r.run&&S<r.s+.25&&Math.abs(X-r.x)<r.w/2+.24&&
   Y<road+.32+r.rise*clamp(1+(S-r.s)/r.run))return true
  if(!west)return overCar(X,S)&&Y<roofY()+.26
  for(const [a,b] of GONGS){
   if(Math.abs(b-S)>.7||Math.abs(a-X)>2.12)continue
   const h=Y-ground(b)
   if(h<4.08&&(Math.abs(a-X)<1.62||Math.abs(b-S)<.4))return true
  }
  for(const [,b] of ARCS)if(Math.abs(S-b)<.35&&(
   Math.abs(Math.abs(w)-10.6)<.43||Math.abs(w)<6.8&&Math.abs(Y-ground(b)-6.6)<1.46))return true
  if(Math.abs(S-GONG)<.65&&(Math.abs(w)>10.28||Y>ground(GONG)+10.25||
   Math.hypot(X-gongX(g.time),Y-ground(GONG)-4.4)<4.03))return true
  if(Y>road+5.8)for(const [i,b] of LANTERNS.entries()){
   if(Math.abs(S-b+(i%2?.24:-.24)*w)>.68)continue
   const h=Y-ground(b)-(i%3?9.78:8.8)-.054*(w/2.15)**2
   if(h> -1.6&&h<.36)return true
  }
  return false
 }
 // Test exactly the path we render, including its vertical span. Far above
 // the chair a steep boom can be almost entirely vertical.
 const inside=under(x,s,y)
 function ray(dx,ds,lift){
  const rise=Math.max(ground(s+ds)+.2,roof?roofY()+.29:-Infinity,y+lift)-y
  const n=Math.ceil(Math.hypot(dx,ds,rise)/.098)
  // At a gong the player may already be within its rim. Let the lens
  // leave the prop on the way out, then stop before the next obstruction.
  let free=!inside,last=0
  for(let j=1;j<=n;j++){
   const k=j/n,X=x+dx*k,S=s+ds*k,Y=y+rise*k
   if(under(X,S,Y)||Y<ground(S)+.14){
    if(free)break
   }else{free=true;last=k}
  }
  return {x:x+dx*last,s:s+ds*last,y:y+rise*last,length:last*Math.hypot(dx,ds,rise)}
 }
 let shot=ray(q*d,-c*d,dy)
 if(shot.length<1.09||inside){
  const inward=Math.sign(t.x0-x)||1
  const alt=ray(inward*3.68,-c*1.35,1.64)
  if(alt.length>shot.length||inside&&alt.length>=1.09)shot=alt
  if(shot.length<1.09){
   const high=ray(0,0,2.38)
   if(high.length>shot.length)shot=high
  }
 }
 return shot
}
