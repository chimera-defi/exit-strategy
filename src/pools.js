import * as T from 'three'

// Reflect the lamps and shopfronts into the local plane of each pitched block.
// The tarmac normal map breaks the image up along the camera's reflection ray.
const functionCode=`
 varying vec3 vStreet;
 uniform vec4 pilotLight;
 uniform vec3 beam;
 uniform float pilotPower;
 float pole(float s){
  float t=mod(s,64.);
  return min(abs(t-13.),abs(t-36.));
 }
 vec3 pavement(vec3 position,vec3 worldNormal,float roughness){
  vec3 ray=normalize(position-cameraPosition);
  vec3 lr=vec3(1.,0.,0.);
  vec3 gradeNormal=normalize(cross(dFdx(position),dFdy(position)));
  vec3 down=cross(gradeNormal,lr);
  float nearEdge=step(23.,abs(position.x));
  float x=position.x-nearEdge*sign(position.x)*42.;
  float s=-position.z;
  float noise=clamp(roughness,.1,1.);
  vec3 normal=normalize(mix(gradeNormal,worldNormal,.39+.47*noise));
  vec3 r=reflect(ray,normal);
  float low=dot(r,gradeNormal);
  float depth=dot(r,down);
  float far=1.-smoothstep(52.,196.,length(cameraPosition-position));
  float fres=clamp(1.-dot(-ray,gradeNormal),0.,1.);
  vec3 result=vec3(.007,.009,.023);
  // Street light beneath the physical pole and the reflected bulb.
  float at=abs(x)-8.78;
  float off=pole(s);
  vec3 gold=vec3(1.,.392,.083),ice=vec3(.076,.65,1.);
  vec3 light=mix(gold,ice,1.-step(.5,mod(floor(s/64.)+step(x,0.),3.)));
  float fall=exp(-.027*at*at-.041*off*off);
  result+=light*(.07+.097*noise)*fall;
  float reach=6.17/max(.039,low);
  float actual=s+depth*reach;
  float rel=abs(x+r.x*reach)-8.78;
  float distanceToPole=pole(actual);
  vec3 mirror=mix(gold,ice,1.-step(.5,mod(floor(actual/64.)+step(x+r.x*reach,0.),3.)));
  float size=.36+.041*reach;
  float spread=(rel*rel+.392*distanceToPole*distanceToPole)/(size*size);
  float weight=1.-smoothstep(35.,90.,reach);
  result+=mirror*(exp(-spread*.31)*.45+exp(-spread*2.6)*2.65)*weight*smoothstep(0.,.16,low);
  // Light from the signs across wet patches. Each building has its own awning.
  float side=sign(r.x);
  float t=(12.86-x*side)/max(.038,abs(r.x));
  float height=t*low;
  float store=s+depth*t;
  float block=mod(store-8.,64.);
  float wall=1.-smoothstep(47.7,48.,block);
  float run=floor(store/8.)*3.+side;
  vec3 shop=mix(vec3(1.,.113,.036),vec3(.046,.45,.87),step(.46,fract(run*.321)));
  shop=mix(shop,vec3(.79,.047,.372),step(.67,fract(run*.218)));
  float signGlow=exp(-abs(height-4.1)*1.78);
  float shaft=smoothstep(.04,.31,fract(block*.123));
  float windows=smoothstep(.12,1.3,height)*(1.-smoothstep(2.8,4.7,height));
  result+=wall*shop*shaft*(signGlow*.52+.29*windows)*(1.-smoothstep(30.,118.,t));
  // Amber twin headlights track the rider rather than the camera.
  vec2 point=position.xz-pilotLight.xy;
  float along=dot(point,pilotLight.zw);
  float lateral=dot(point,vec2(pilotLight.w,-pilotLight.z));
  float radius=1.28+clamp(along,0.,20.)*.238;
  float edge=(abs(lateral)-.45)/radius;
  float focus=exp(-edge*edge*1.61)*exp(-.013*pow(abs(along-5.3),2.));
  result+=vec3(.49,.351,.174)*focus*smoothstep(-1.,1.,along)*pilotPower;
  float tail=exp(-.162*pow(abs(along+1.6),2.)-.64*lateral*lateral);
  result+=vec3(.17,.032,.011)*tail*pilotPower;
  // The actual moving searchlight also catches in the puddles.
  float spot=length(position.xz-beam.xy);
  result+=beam.z*vec3(.91,.077,.21)*(1.-smoothstep(2.85,4.49,spot));
  return result*far*(.47+.91*fres)*(.239+1.14*noise);
 }`

export function wetStreet(material,night,edit){
 const pilotLight={value:new T.Vector4()},pilotPower={value:0},beam={value:new T.Vector3()}
 edit(material,night,'puddles',shader=>{
  Object.assign(shader.uniforms,{pilotLight,pilotPower,beam})
  shader.vertexShader='varying vec3 vStreet;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\nvStreet=(modelMatrix*vec4(position,1.)).xyz;')
  shader.fragmentShader=functionCode+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   if(night>0.){
    vec3 n=normalize(inverseTransformDirection(normal,viewMatrix));
    vec3 wet=pavement(vStreet,n,roughnessFactor);
    outgoingLight+=night*wet*1.7*(vec3(.52)+diffuseColor.rgb);
   }
   #include <opaque_fragment>`)
 })
 return g=>{
  const a=g.lead
  pilotLight.value.set(a.x,-a.s,-Math.sin(a.yaw),-Math.cos(a.yaw))
  pilotPower.value=g.flight?0:a.air?.45:1
  const p=g.buyout?.target
  beam.value.set(p?.x||0,-(p?.s||0),p?.heat||0)
 }
}
