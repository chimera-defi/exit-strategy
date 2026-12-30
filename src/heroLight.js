import * as T from 'three'

// One extra emission term on the hero's own materials. Everything is
// view-space, so the soft key sits at the lens and the warm/cool rim
// keeps its side as the chair turns under the camera.
const patched=new WeakSet()
export function heroLight(root,night){
 root.traverse(m=>{
  if(!m.isMesh)return
  const mat=m.material
  if(!mat||!mat.isMeshStandardMaterial||patched.has(mat))return
  patched.add(mat)
  const old=mat.onBeforeCompile
  const key=mat.customProgramCacheKey?mat.customProgramCacheKey():''
  mat.onBeforeCompile=(shader,renderer)=>{
   old?.call(mat,shader,renderer)
   shader.uniforms.heroNight=night
   shader.fragmentShader='uniform float heroNight;\n'+shader.fragmentShader
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(heroNight>0.001){
     vec3 hn=normalize(normal);
     vec3 hv=normalize(vViewPosition);
     float facing=clamp(dot(hn,hv),0.,1.);
     float rim=pow(1.-facing,2.1);
     float side=smoothstep(-.45,.45,hn.x);
     vec3 warmRim=vec3(1.0,.43,.11);
     vec3 coolRim=vec3(.20,.58,1.0);
     vec3 rimColor=mix(warmRim,coolRim,side);
     vec3 keyDir=normalize(vec3(-.42,.62,.66));
     float key=clamp(dot(hn,keyDir)*.5+.5,0.,1.);
     float gloss=pow(clamp(dot(hn,normalize(hv+keyDir)),0.,1.),mix(92.,20.,roughnessFactor));
     float soft=pow(clamp(dot(hn,normalize(hv+vec3(.25,.45,.85))),0.,1.),mix(58.,9.,roughnessFactor));
     float wool=1.-metalnessFactor;
     float metal=smoothstep(.45,.95,metalnessFactor);
     float shiny=smoothstep(.55,.12,roughnessFactor);
     outgoingLight+=heroNight*(
      diffuseColor.rgb*(.07+.24*key)*(.94+.2*wool)
      +rimColor*rim*(.34+.66*max(wool,metal*.72)+.32*shiny)
      +rimColor*diffuseColor.rgb*rim*.38
      +vec3(1.,.77,.48)*gloss*shiny*(.24+.78*metal)
      +vec3(.54,.72,1.0)*soft*(.06+.18*wool+.18*shiny)
      +vec3(.72,.82,1.0)*rim*wool*.15
     );
    }
    #include <opaque_fragment>`)
  }
  mat.customProgramCacheKey=()=>key+':hero'
  mat.needsUpdate=true
 })
}
