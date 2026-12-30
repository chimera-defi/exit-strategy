import * as T from 'three'
import {createTern} from './tern/index.js'

// Thin translucent paper catches the sky from the back too. Keep the ink
// and scarlet cord dark, including on the gold version of the wing.
function backlight(material,night,metal){
 material.onBeforeCompile=shader=>{
  shader.uniforms.dusk=night
  shader.uniforms.medal=metal
  shader.fragmentShader='uniform float dusk,medal;\n'+shader.fragmentShader
   .replace('#include <opaque_fragment>',`
    float leaf=smoothstep(.04,.46,diffuseColor.g);
    vec3 lit=mix(vec3(.83,.9,1.),vec3(1.,.51,.055),medal);
    float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
    outgoingLight+=lit*leaf*(.19+dusk*.76+.36*edge);
    outgoingLight+=edge*.13*vec3(1.,.61,.14);
    #include <opaque_fragment>`)
 }
 material.customProgramCacheKey=()=> 'pressed-paper'
}

function sparkles(gold,night,still){
 const plane=new T.PlaneGeometry(1,1)
 const uniforms={gold,night,clock:{value:0},lift:{value:0}}
 const paint=new T.ShaderMaterial({
  uniforms,depthWrite:false,blending:T.AdditiveBlending,transparent:true,toneMapped:false,
  vertexShader:`
    uniform float lift,clock,gold;
    varying float power,halo;
    varying vec2 local;
    void main(){
     float i=float(gl_InstanceID);
     halo=1.-step(.5,i);
     float phase=fract(i*.618034+clock*(.8+.08*mod(i,5.)));
     float side=mod(i,2.)*2.-1.;
     float flare=pow(max(0.,sin(phase*3.141592)),1.28);
     vec3 dust=vec3(side*(.21+lift*.19+.16*phase)*(.78+.36*sin(i*7.9)),
                    .103+phase*(.16+.15*cos(i*90.8)),
                    phase*(.34+lift*1.63)-.15);
     vec4 p=modelViewMatrix*vec4(mix(dust,vec3(0.,.124,0.),halo),1.);
     float span=mix((.043+.078*flare)*(.65+.45*lift),.77+.22*lift,halo);
     p.xy+=position.xy*span*length(modelViewMatrix[0].xyz);
     power=mix(flare*(.38+.53*lift)*gold,.22+.48*gold,halo);
     local=position.xy*2.;
     gl_Position=projectionMatrix*p;
    }`,
  fragmentShader:`
    uniform float gold,night;
    varying float power,halo;
    varying vec2 local;
    void main(){
     vec2 q=abs(local);
     float d=length(q);
     float crosslight=(1.-smoothstep(0.,.154,min(q.x,q.y)))*pow(1.-clamp(d,0.,1.),2.);
     float glow=pow(max(0.,1.-d),2.34);
     float a=power*(.52+.48*night)*mix(crosslight+glow*.92,glow,halo);
     vec3 c=mix(vec3(.9,.95,1.),vec3(1.,.39,.04),gold*halo);
     gl_FragColor=vec4(c,a);
    }`
 })
 const halo=new T.InstancedMesh(plane,paint,23)
 halo.name='Sun on the folds'
 halo.frustumCulled=false;halo.renderOrder=27
 return {halo,update(t,perch){
  uniforms.clock.value=still?0:t
  uniforms.lift.value=1-perch
  halo.count=gold.value?23:1
 }}
}
export function sunbird(night,still){
 const bird=createTern(),gold={value:0}
 const material=bird.root.getObjectByProperty('isMesh',true).material
 backlight(material,night,gold)
 const lights=sparkles(gold,night,still)
 bird.root.add(lights.halo)
 return {root:bird.root,pose(t,p){
  gold.value=+p.gold
  bird.pose(t,p)
  lights.update(t,p.perch)
 }}
}
