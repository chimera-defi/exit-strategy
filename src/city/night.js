// The glass paintings in upper.js have different light sources. Store their
// centres in canvas pixels, the chance someone is awake and colour temperature.
// Positive temperatures run from reading lamps to sunset. Negative is TV light.
const rooms=[
 [192,139,.77,.94], [136,154,.58,.67], [167,96,.68,.86], [124,107,.46,.54],
 [106,151,.29,.45], [120,124,.84,1], [92,175,.32,-.4], [56,61,.64,.78],
 [111,55,.52,.52], [123,62,.72,.84], [116,151,.35,-.84], [170,152,.35,-.71],
 [171,97,.58,.87], [192,112,.25,-.28], [138,141,.62,.75], [172,69,.65,.98]
]
// Keep each shop's hanging board, main sign and two display windows in tune.
const lamps=[
 [1,.51,.19],[.16,.94,1],[.51,1,.48],[1,.12,.43],
 [1,.69,.32],[1,.24,.065],[.2,.82,1],[1,.33,.23],
 [1,.72,.37],[.26,.89,1],[1,.26,.38],[.35,1,.8],
 [1,.48,.12],[.2,.88,1],[.55,.97,.56],[1,.44,.17]
]
const table=rows=>rows.map(r=>'vec'+r.length+'('+r.map(f=>f.toFixed(3)).join(',')+')').join(',\n')

const common=`
uniform float cityNight;
float litCell(vec2 p,float side){
 vec2 a=floor(clamp(p,vec2(0.),vec2(.99999))*side);
 return a.x+side*a.y;
}
float lampPool(vec2 p){
 return 1./(1.+dot(p,p));
}
`

// A pane has two triangles. Their last corners lie along the same lintel,
// so the floor selection stays still on the way past and at all distances.
const level='flat varying float lintel;\n'
const homes=level+`
vec3 apartment(vec2 p,vec3 ink,vec3 glass){
 const vec4 rooms[16]=vec4[16](${table(rooms)});
 float i=litCell(p,4.);
 vec4 room=rooms[int(i)];
 float a=fract((floor(lintel*2.+.13)+i*17.)*.41421356);
 float seed=fract((a+.13)*(a+4.71)*13.17);
 vec2 q=fract(p*4.);
 vec2 d=q-room.xy/256.;
 float lamp=lampPool(d*vec2(3.1,3.8));
 float lit=smoothstep(.018,.83,max(ink.r,ink.g));
 vec3 air=glass*vec3(.31,.47,.74)+vec3(.004,.012,.029)*(.55+.45*q.y);
 if(seed>room.z)return air;
 vec3 tint=mix(vec3(.23,.77,1.),vec3(1.,.345,.087),.5+.5*room.w);
 float value=dot(ink,vec3(.43,.48,.09));
 vec3 wall=mix(ink,tint*value, .55);
 vec3 bulb=vec3(1.,.66,.25)*lit*lit*lamp;
 float power=.69+.54*fract(seed*11.37);
 return air+power*(wall*(.35+1.21*lamp)+tint*value*(.59+lamp)+bulb*.64);
}
`
const shops=`
vec3 marquee(int tile){
 const vec3 gel[16]=vec3[16](${table(lamps)});
 return gel[tile%16];
}
vec3 business(vec2 p,vec3 ink,vec3 glass){
 vec2 q=fract(6.*p);
 int cell=int(litCell(p,6.));
 vec3 gel=cell>=32?vec3(1.,.64,.35):marquee(cell);
 float lamp=lampPool((q-vec2(.47,.37))*vec2(2.4,2.1));
 float luma=dot(ink,vec3(.27,.58,.15));
 float bright=smoothstep(.12,.79,luma);
 vec3 lit=mix(ink,ink*gel,.54);
 return .53*glass+lit*(.64+.96*lamp)+gel*luma*lamp*(.36+.98*bright);
}
vec3 lettering(vec2 p,vec3 ink,vec3 glass){
 int cell=int(litCell(p,4.));
 vec3 neon=marquee(cell);
 float value=dot(ink,vec3(.28,.59,.13));
 float stroke=smoothstep(.15,.83,value);
 return .46*glass+ink*(.38+.51*stroke)+neon*value*(.7+1.84*stroke);
}
`
const art=`
vec3 flood(vec2 p,vec3 ink,vec3 wall){
 vec2 a=fract(2.*p)-vec2(.5,.08);
 float w=lampPool(a*vec2(2.1,1.44));
 return wall*.88+ink*(vec3(.14,.08,.105)+vec3(.79,.47,.29)*w);
}
`

// In horizon.js four atlases share the distant streets' Lambert material.
// Blank plaster and the peninsula read the same unpainted swatch on this map.
const distance=`
vec3 avenue(vec2 p,vec3 ink,vec3 surface){
 vec2 uv=p*1536.-4.;
 if(uv.x>768.){
  uv.x-=768.;
  if(uv.y>768.)return business((uv-vec2(0.,768.))/760.,ink,surface);
  return flood(uv/760.,ink,surface);
 }
 if(uv.y<768.)return apartment(uv/760.,ink,surface);
 if(uv.y>1112.)return surface;
 return lettering((uv-vec2(0.,768.))/vec2(760.,344.),ink,surface);
}
`
const formulas={
 Glazing:[homes,'apartment'],Enamel:[shops,'lettering'],
 'Shop windows':[shops,'business'],Murals:[art,'flood'],
 horizon:[homes+shops+art+distance,'avenue']
}

function light(material,kind,night){
 const [fn,entry]=formulas[kind]
 const former=material.onBeforeCompile
 const program=material.customProgramCacheKey()
 material.customProgramCacheKey=()=>program+'/after-hours/'+kind
 material.onBeforeCompile=function(shader,renderer){
  former.call(this,shader,renderer)
  shader.uniforms.cityNight=night
  if(kind==='Glazing'||kind==='horizon'){
   shader.vertexShader=level+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    lintel=(modelMatrix*vec4(transformed,1.)).y;`)
  }
  shader.fragmentShader=common+fn+shader.fragmentShader.replace('#include <opaque_fragment>',`
   #ifdef USE_MAP
    if(cityNight>0.){
     vec2 painting=vec2(vMapUv.x,1.-vMapUv.y);
     vec3 evening=${entry}(painting,diffuseColor.rgb,outgoingLight);
     outgoingLight=mix(outgoingLight,evening,cityNight);
    }
   #endif
   #include <opaque_fragment>`)
 }
 material.needsUpdate=true
}

export function lightWindows(scene,night){
 const done=new Set()
 const distant=scene.getObjectByName('Distant blocks')?.material
 scene.traverse(m=>{
  if(!m.isMesh||done.has(m.material))return
  const mat=m.material
  done.add(mat)
  const kind=mat===distant?'horizon':mat.name
  if(Object.hasOwn(formulas,kind))light(mat,kind,night)
 })
}
