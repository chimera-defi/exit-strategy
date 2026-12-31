import * as T from 'three'
import {mix} from './course.js'

export const moonlight=`
float glint(vec3 dir,float density){
 vec3 cell=floor(dir*density);
 float hash=fract(sin(dot(mod(cell,100.),vec3(57.43,19.84,93.522)))*18727.3);
 vec2 center=fract(vec2(hash*77.42,hash*112.04))*.47+.25;
 vec3 offset=fract(dir*density)-vec3(center,.5);
 float size=mix(.035,.145,hash);
 return smoothstep(.878,1.,hash)*(1.-smoothstep(.0,size,length(offset)));
}
vec3 afterglow(vec3 d,float sky,float cloudCover,float shade){
 vec3 dotLight=normalize(vec3(-.292,.207,-.95));
 float r=length(d-dotLight);
 float tint=exp(-length(d.xz-vec2(-.37,-.91))*2.);
 vec3 skyTop=mix(vec3(.052,.062,.27),vec3(.006,.012,.072),smoothstep(.19,.62,sky));
 vec3 dusk=mix(vec3(.31,.062,.21),vec3(1.21,.27,.085),tint);
 vec3 gradient=mix(dusk,skyTop,smoothstep(.01,.262,sky));
 gradient+=vec3(.075,.012,.062)*exp(-abs(.109-sky)*15.);
 gradient+=vec3(.28,.09,.16)*exp(-abs(.055-sky)*22.)*tint;
 float stars=glint(d,93.)+glint(d.zxy,193.)*.57;
 gradient+=stars*vec3(.81,.89,1.)*smoothstep(.12,.32,sky);
 vec3 cloudtone=mix(vec3(.031,.02,.115),vec3(.235,.062,.21),smoothstep(.49,.67,shade));
 cloudtone+=vec3(.29,.10,.045)*tint*exp(-abs(.12-sky)*12.);
 gradient=mix(gradient,cloudtone,cloudCover*.84);
 gradient+=vec3(.66,.74,1.)*(.00042/(r*r+.0015)+.16*exp(-r*7.));
 // Warm full moon with a cool halo in the haze.
 gradient+=vec3(4.4,3.35,2.5)*(1.-smoothstep(.03,.032,r))*(1.-cloudCover*.55);
 return gradient;
}
`

export const moonWater=`
if(night>0.){
 float beam=exp(-pow(abs(d.x+.29+(e-.5)*.198)*14.,1.61));
 float ripples=smoothstep(.48,.79,n*.38+m*.62);
 vec3 ink=mix(vec3(.001,.008,.031),vec3(.004,.056,.117),e);
 ink=mix(ink,vec3(.26,.021,.081),.72*f);
 ink+=vec3(.18,.093,.132)*path+vec3(.067,.12,.17)*ripples;
 ink+=vec3(.91,.787,.65)*beam*(.17+2.7*ripples);
 // The towers and cables break up in the same ripples as the moon.
 vec3 paint=vec3(.204,.013,.028)+vec3(2.84,.438,.057)*max(tower,deck)*ripples;
 ink=mix(ink,paint,gate);
 ink+=vec3(1.,.139,.031)*cord*step(0.,pathLength)*(.135+ripples*.82);
 float trail=exp(-abs(abs(dot(axis,offset))-229.+waver)*.068);
 ink+=vec3(1.15,.077,.019)*trail*ripples*.58;
 ink=mix(ink,vec3(.254,.051,.157),smoothstep(630.,1700.,distance(vWorld,cameraPosition)));
 water=mix(water,ink,night);
}
`

export function skyLights(scene,hemi,sun,fill,night){
 const tint=(a,b)=>{const day=new T.Color(a),blue=new T.Color(b)
  return (c,r)=>c.lerpColors(day,blue,r)}
 const top=tint(0xa3ceff,0x779ada),bottom=tint(0xe3bccf,0x765286)
 const key=tint(0xffbf7c,0x8cc2ff),bounce=tint(0xbde0ff,0xffa070)
 const haze=tint(0xb9d1de,0x463a78)
 let previous,area
 return (district=0)=>{
  const n=night.value
  if(n===previous&&district===area)return
  previous=n;area=district
  top(hemi.color,n);bottom(hemi.groundColor,n)
  key(sun.color,n);bounce(fill.color,n)
  hemi.intensity=mix(1.02,1.08,n)
  sun.intensity=mix(5.5,2.45,n)
  fill.intensity=mix(.72,1.12,n)
  scene.environmentIntensity=mix(.5,.34,n)
  haze(scene.fog.color,n)
  if(n&&district===1){
   scene.fog.color.set(0x255378)
   hemi.color.set(0x80bff6);hemi.groundColor.set(0x39437c)
   sun.color.set(0x83dcff);fill.color.set(0x9ebaff)
  }else if(n&&district===2){
   scene.fog.color.set(0xad4752)
   hemi.color.set(0xffc383);hemi.groundColor.set(0x9b4960)
   sun.color.set(0xffb164);fill.color.set(0xffdbbc)
  }
 }
}
