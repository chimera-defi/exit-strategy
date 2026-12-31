import {clamp} from './course.js'

export function resolution(){
 let ceiling=1,floor=1
 let samples=0,total=0,max=0,spare=0,light=false,recovery=0
 function clear(){
  samples=0;total=0;max=0
 }
 function fit(width,height,ratio){
  ceiling=Math.min(2,ratio,Math.sqrt(2350000/(width*height)))
  floor=Math.min(ceiling,Math.max(.54,Math.sqrt(190000/(width*height))))
  clear();spare=0;light=false;recovery=0
  return ceiling
 }
 function sample(pixel,sec){
  if(!(sec>0))return pixel
  // Ignore the slowest sample in each group. A single shader compile
  // or a return from a hidden tab should not reduce image quality.
  const ms=Math.min(167,sec*1000)
  total+=ms;max=Math.max(max,ms)
  if(++samples<12)return pixel
  const cost=(total-max)/(samples-1)
  clear()
  // At sustained overload, skip multisampling the HDR target. Keep the
  // light, fog and camera. Require a long recovery before restoring MSAA.
  if(cost>25)light=true
  if(light&&cost<17.5&&pixel>=ceiling-.018){
   if(++recovery>=16){light=false;recovery=0}
  }else recovery=0
  if(cost>28){
   spare=0
   return clamp(pixel*clamp(Math.sqrt(22/cost),.7,.91),floor,ceiling)
  }
  if(cost>=17.5||pixel>=ceiling){spare=0;return pixel}
  if(++spare<7)return pixel
  spare=0
  return Math.min(ceiling,pixel*1.093)
 }
 return {sample,fit,get light(){return light}}
}
