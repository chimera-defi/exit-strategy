// The reflection is projected onto the bay from the current eye. Put the
// long axis along that view so its light runs towards us even when banking.
export const surface=`
attribute vec3 anchor;
attribute vec3 pigment;
attribute vec3 cue;
uniform float time;
uniform float sea;
varying vec3 tint;
varying vec4 wake;
varying vec3 light;
varying vec2 world;
void main(){
 float age=time-cue.x;
 tint=pigment;light=anchor;
 wake=vec4(0.);world=anchor.xz;
 gl_Position=vec4(2.,2.,2.,1.);
 if(age<0. || age>=1.88*cue.z || cameraPosition.y<sea)return;
 vec2 away=anchor.xz-cameraPosition.xz;
 float dist=length(away);
 vec2 axis=dist>.01?away/dist:vec2(0.,-1.);
 // Span the specular footprint and the outward travelling pressure wave.
 float width=max(min(96.,61.*age+4.),1.24*cue.y);
 float vertical=cameraPosition.y-sea;
 float ceiling=3.*(anchor.y-sea+cue.y);
 float reach=max(width,dist*ceiling/(ceiling+vertical));
 world+=axis*(mix(-reach,width,position.y*.5+.5))+position.x*width*vec2(-axis.y,axis.x);
 wake=vec4(age,cue.y,dist,step(1.1,cue.z));
 gl_Position=projectionMatrix*viewMatrix*vec4(world.x,sea+.048,world.y,1.);
}
`
export const water=`
uniform float night;
uniform float sea;
uniform float hush;
varying vec3 tint;
varying vec4 wake;
varying vec3 light;
varying vec2 world;
float wave(vec2 p){
 vec3 q=fract(vec3(p.x,p.y,p.x)*.1031);
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
void main(){
 float t=wake.x, radius=wake.y;
 vec2 relative=world-light.xz;
 vec2 ray=world-cameraPosition.xz;
 float along=length(ray);
 vec2 view=ray/max(.001,along);
 vec2 u=world*vec2(.557,3.8)+t*vec2(-.73,.91);
 float chop=wave(floor(u));
 float ripple=wave(floor(u*vec2(.29,.49)+chop));
 float rough=.64*chop+.36*ripple;
 float distanceToFire=dot(view,-relative);
 float miss=abs(dot(vec2(-view.y,view.x),relative));
 float angle=(cameraPosition.y-sea)*distanceToFire/max(along,.25);
 float peak=light.y-sea;
 float vertical=(angle-peak)/(.8*peak+radius);
 float spread=radius*(.29+1.1*min(t,1.))+.062*distanceToFire;
 float side=miss/max(1.,spread)+.62*(rough-.392);
 float image=exp(-2.51*side*side-1.68*vertical*vertical)*smoothstep(0.,6.,distanceToFire);
 image*=smoothstep(.067,.27,angle/max(1.,peak));
 float fire=smoothstep(0.,.115,t)*(1.-smoothstep(.45,1.81+1.225*wake.w,t));
 float f=length(relative);
 float ring=(f-54.*t+(rough-.5)*2.8);
 float pulse=exp(-ring*ring*.135)+.33*exp(-.65*abs(ring+6.6));
 float drift=1.-smoothstep(.74,1.59,t);
 float foam=smoothstep(.35,.91,rough);
 float shine=image*fire*(.11+.815*foam);
 float echo=min(1.,radius*.067)*drift*pulse*(.085+.54*foam)*smoothstep(.035,.22,t);
 float n=shine+echo;
 gl_FragColor=vec4((n*tint+.28*shine*foam*foam)*(.69+.31*night),n*(.53-.27*night));
}
`
