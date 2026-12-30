// Time is absolute. The replay can seek, freeze or reverse an explosion
// without predicting its next position from a displayed frame.
export const streaks=`
attribute vec3 anchor;
attribute vec3 velocity;
attribute vec3 pigment;
attribute vec4 flight;
attribute vec3 physics;
uniform float time;
uniform float hush;
varying vec2 arc;
varying vec3 tint;
varying vec4 life;
vec3 positionAt(float t){
 float drag=physics.x;
 if(drag<0.)t-=flight.y-.036;
 float d=drag>0.?(1.-exp(-drag*t))/drag:t;
 vec3 p=anchor+velocity*d;
 p.y-=.5*physics.y*t*t;
 p.x+=.85*max(0.,t-d);
 return p;
}
void main(){
 float age=time-flight.x;
 arc=position.xy;
 tint=pigment;
 life=vec4(0.);
 gl_Position=vec4(2.,2.,2.,1.);
 if(age<0. || age>=flight.y)return;
 float u=age/flight.y;
 float f=(1.-smoothstep(.59,1.,u))*smoothstep(0.,.09,age)*(1.-smoothstep(6.52,7.,time));
 if(physics.z<0.){
  float r=-physics.z;
  if(hush>.5)return;
  vec3 air=(viewMatrix*vec4(positionAt(age),1.)).xyz;
  air.xy+=vec2(arc.x,arc.y*2.-1.)*r*(.54+.46*smoothstep(0.,.53,u));
  life=vec4(-2.,f*exp(-2.51*u),flight.w,age);
  gl_Position=projectionMatrix*vec4(air,1.);
  return;
 }
 if(hush>.5 && physics.x<0.)return;
 float s=arc.y,t=max(0.,age-s*min(age,flight.z));
 vec3 a=positionAt(t),b=positionAt(t+.008);
 vec4 v=viewMatrix*vec4(a,1.);
 vec3 speed=mat3(viewMatrix)*(b-a);
 vec2 d=speed.xy+v.xy*(speed.z/max(1.,-v.z));
 vec2 axis=length(d)<.00001?vec2(1.,0.):normalize(d);
 // A round white leading spark. The burning trail slows as it falls.
 float width=(.95+flight.w*.285)*max(physics.z,min(1.92,-v.z*.00219));
 float taper=(1.-.695*s)*(.98+.82*(1.-smoothstep(.04,.34,s)));
 v.xy+=vec2(-axis.y,axis.x)*arc.x*width*taper+axis*width*max(0.,1.-s*11.);
 life=vec4(physics.x,f,flight.w,age);
 gl_Position=projectionMatrix*v;
}
`

export const sparks=`
uniform float night;
uniform float hush;
varying vec2 arc;
varying vec3 tint;
varying vec4 life;
void main(){
 float v=arc.y;
 float x2=arc.x*arc.x;
 float charge=life.y;
 if(life.x< -1.5){
   float d=x2+(2.*v-1.)*(2.*v-1.);
   float glow=charge*max(exp(-6.3*d)-.002,0.);
   gl_FragColor=vec4(tint*glow*(.21+.242*night),glow*.188);
   return;
 }
 float dotGlow=exp(-6.6*x2);
 float pin=exp(-44.*x2);
 float flash=exp(-154.*(v-.102)*(v-.102));
 float burn=pow(max(1.-v,0.),1.16);
 float e=life.z*37.1+life.w*7.-v*19.;
 float ember=.58+.42*sin(e)*sin(2.17*e+.34);
 float energy=mix(ember,1.,flash+.25*(1.-flash));
 energy=mix(energy,.95,hush);
 float a=charge*(pin*1.14*burn+.504*dotGlow*(burn+flash))*(.56+.44*energy);
 float scatter=pow(max(ember,0.),5.)*.95;
 float speck=.262*charge*dotGlow*scatter*burn;
 float hot=pin*charge*(flash+scatter*.462);
 float white=hot*(.46+.52*night);
 vec3 colour=(a+speck)*tint+white*vec3(1.,.945,.84);
 float alpha=clamp(a*(.94-.714*night)+white*.17,0.,1.);
 gl_FragColor=vec4(colour,alpha);
}
`
