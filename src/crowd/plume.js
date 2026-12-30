// Pavlova takes her curtain call. The train folds like a hand fan, with
// each quill in its own depth plane so the eyes stay distinct as it opens.
const silks=[
 // breast, crown, dark and light vanes, eyespot, bow
 [0x2050bf,0x148aff,0x026577,0x04ab92,0x55ffdc,0xfa3057],
 [0x572593,0x9251e9,0x1354a2,0x1397cb,0x5dfbff,0xff653e],
 [0x005d68,0x03ada0,0x3c3580,0x7541b6,0xff95bc,0xff485c],
 [0x3732a5,0x446cff,0x007876,0x35b361,0xc3ff50,0xff4563]
]
const gold=0xffba39,cream=0xfff2d4,ink=0x131733,coral=0xf66b26
const {sin,cos,hypot}=Math

export function plume(kit,variant){
 const {root,egg,joint,bar}=kit
 const [coat,crown,dark,light,iris,bow]=silks[variant]
 const feet=joint(root,0,0,0)
 const fan=[],wings=[],eyes=[]
 for(let j=-4;j<=4;j++){
  const q=joint(root,0,.834,-.492+.072*j)
  const even=j%2===0
  egg(q,0,.505,0,.355,.495,.022,even?dark:light)
  egg(q,0,.422,.019,.029,.299,.009,even?light:dark)
  egg(q,0,.809,.014,.219,.144,.016,gold)
  egg(q,0,.803,.025,.167,.112,.014,iris)
  egg(q,0,.782,.035,.109,.074,.013,ink)
  fan.push(q)
 }
 // The jacket covers the fan pivots. A bright bow sits under the chin.
 const chest=joint(root,0,.897,.018)
 egg(chest,0,-.076,-.298,.327,.258,.497,dark)
 egg(chest,0,-.086,0,.395,.403,.357,coat)
 egg(chest,0,.151,.093,.231,.467,.222,crown)
 egg(chest,0,.208,.299,.069,.069,.067,bow)
 const head=joint(chest,0,.741,.084)
 egg(head,0,0,0,.451,.386,.402,coat)
 const crest=joint(head,0,.302,-.074)
 for(const s of [-1,0,1]){
  const tip=[s*.188,.297-.053*s*s,-.067]
  bar(crest,[0,0,0],tip,.021,ink)
  egg(crest,...tip,.072,.097,.072,s===0?gold:light,0,0,-s*.506)
 }
 for(const s of [-1,1]){
  egg(feet,s*.178,.091,.073,.124,.091,.243,coral,0,s*.269)
  bar(feet,[s*.18,.107,.002],[s*.136,.67,0],.053,gold)
  egg(chest,s*.092,.211,.289,.096,.073,.048,bow,0,0,s*.219)
  const wing=joint(chest,s*.292,.096,.015)
  wings.push(wing)
  egg(wing,0,-.172,0,.161,.287,.197,crown)
  for(let i=0;i<2;i++)egg(wing,s*(i-.5)*.136,-.386+i*.044,.043,.09,.241,.15,i?light:dark,0,0,s*(i-.5)*.326)
  egg(head,s*.199,.005,.299,.186,.206,.113,cream,0,s*.475,-s*.294)
  const eye=joint(head,s*.183,.007,.395,0,s*.467)
  egg(eye,0,0,0,.099,.13,.048,ink)
  egg(eye,-.027,.049,.043,.032,.039,.015,0xffffff)
  const brow=egg(head,s*.202,.189,.306,.122,.031,.042,ink,0,s*.438)
  eyes.push({s,eye,brow})
 }
 egg(head,0,-.099,.461,.155,.091,.176,gold,.12)
 const jaw=joint(head,0,-.167,.333)
 egg(jaw,0,0,.126,.126,.058,.141,coral)

 return ({time,phase,look,shock,beat,blink,lean,joy=0})=>{
  const t=time*3.84+phase
  feet.rotation.z=lean
  chest.rotation.z=.049*sin(t)-.069*look
  chest.position.y=.897+.019*sin(2*t)+.06*shock-.046*beat
  head.rotation.y=.817*look
  head.rotation.x=.066*cos(t)-.194*shock+.23*beat
  head.rotation.z=.173*beat-.118*sin(t)*joy
  jaw.rotation.x=.051+.652*shock+joy*(.118+.099*sin(3*t))
  crest.rotation.x=-.14+.147*sin(t*2)-.295*shock
  for(let i=0;i<2;i++){
   const {s,eye,brow}=eyes[i]
   eye.scale.y=(1-.92*blink)*(1+.101*shock)
   brow.position.y=.189+.043*shock+s*.027*beat
   brow.rotation.z=s*(.142-.343*beat)
   wings[i].rotation.z=s*(.23+.039*sin(t)+1.2*joy+.17*shock)+.18*joy*cos(t)
  }
  for(let i=0;i<9;i++){
   const f=fan[i],j=i-4
   // First the leading tip sweeps across, then the train shivers to rest.
   const u=Math.max(0,Math.min(1,joy*1.28-i*.035))
   const spread=u*u*(3-2*u)
   const theta=(.747+.056*j)*(1-spread)+j*.377*spread
   const x=1.804*sin(theta),y=2.136*cos(theta)
   const wave=sin(2*t-.93*i)
   f.rotation.z=-Math.atan2(x,y)+.016*wave+.038*sin(t)*spread
   f.rotation.x=.012*sin(t)*joy
   f.scale.y=hypot(x,y)*(1+.008*wave)
  }
 }
}
