import {porch} from './porch.js'

// This elevation looks out over the park or the water. Standing on the
// avenue, x again runs left to right and positive z comes towards you.
const sides=[-1,1]
const {min,max,PI,atan2,hypot}=Math
const black=0x203142,cream=0xffedcd,brass=0xe6a24e
const plaster=[0xe99d76,0xc0584d,0xffd385,0x68b6a4,0xe3c595,0xba6748]
const aqua=[0x366a80,0x398e87,0x18546c,0x356475]
function shutter(b,x,w,y,h,color,trim,slats){
 const top=y+h
 b.box(x,(top+b.base)/2,.049,w,top-b.base,.111,color)
 for(const s of sides)b.box(x+s*w*.5,(top+b.base)/2,.095,.152,top-b.base,.165,trim)
 b.box(x,top+.077,.156,w+.41,.155,.312,trim)
 b.box(x,top-.091,.176,w+.028,.123,.123,black)
 for(let j=1;j<=slats;j++)b.box(x,top-.117-j*h/(slats+1),.101,w-.178,.039,.037,trim)
 b.box(x,top-.674,.112,w-.199,.452,.044,black)
 for(let j=-1;j<=1;j++)b.pane(x+j*w*.289,top-.674,.144,w*.246,.354,0,(b.i+j+17)%16)
}
function townhouse(b,h,c){
 const [body,panel,trim,ink,accent,door]=c
 const deck=3.23+min(.58,max(0,b.ground(-1.24)))
 const landing=b.i%3!==0
 const x=landing?-1.24:1.04
 if(landing){
  b.box(-1.56,deck-.07,.72,2.02,.14,1.3,ink)
  porch(b,deck,c)
 }
 const gx=landing?-1.105:-.88
 shutter(b,gx,landing?2.35:3.34,0,landing?2.08:2.73,panel,trim,5)
 if(landing){
  b.box(x,deck+1.105,.067,1.187,2.21,.154,trim)
  b.box(x,deck+1.088,.157,1.034,2.135,.098,door)
  b.pane(x,deck+1.542,.21,.779,.84,0,(b.i+4)%8)
  b.box(x+.373,deck+1.062,.244,.065,.187,.117,brass)
  b.window(1.226,deck+1.496,.01,1.658,1.91,trim)
 }else{
  const side=b.w*.264
  const sill=b.ground(side)
  b.window(side,sill+1.19,.014,1.219,2.38,door,0,1,32+b.i%4)
  for(const s of sides)b.window(s*1.52,deck+1.526,.012,1.744,1.812,trim)
  b.box(0,deck-.053,.468,b.w-.61,.148,.936,ink)
  for(const y of [deck+.927,deck+.068])b.box(0,y,.914,b.w-.671,.074,.083,accent)
  for(let l=-9;l<=9;l++)b.box(l*(b.w-.773)/18,deck+.467,.911,.066,.946,.066,trim)
 }
 for(const v of [deck,h-.37])b.box(0,v-.116,.044,b.w,.181,.227,panel)
 for(const s of sides){
  const u=s*(b.w*.5-.16)
  b.box(u,(h+b.base)/2,.076,.187,h-b.base,.193,trim)
  b.box(u,h-.379,.176,.32,.548,.316,accent)
 }
}
function depot(b,h,style,cell){
 const sea=style==='wharf',bank=style==='financial'
 const L=b.w/2,beam=sea?cream:black,cloth=sea?0xcd4538:bank?0xbd8340:0x287067
 const g=-b.w*.216,w=b.w*.414
 const door=b.w*.197
 const p=b.ground(door),y=b.ground(g)
 const lintel=4.326
 const tint=sea?aqua[b.i%4]:bank?0x4c5c6e:0x934032
 shutter(b,g,w,y,min(3.21,lintel-y-.21),tint,beam,9)
 b.window(door,p+1.31,.038,1.612,2.606,beam,0,2,32+b.i%4)
 b.box(door,p+.672,.179,1.543,.186,.126,cloth)
 const a=min(4.095,b.w*.387)
 b.box(door,lintel+.54,.171,a+.16,1.09,.288,beam)
 b.pane(door,lintel+.54,.327,a,.962,0,cell,2)
 // Cantilevered metal eaves and two diagonal stays over the service door.
 const topY=p+2.886
 const anchor=min(topY+.842,lintel-.16)
 b.box(door,topY,.698,a,.137,1.335,cloth)
 for(const s of sides){
  const x=door+s*(a*.5-.117)
  b.rod([x,anchor,.085],[x,topY+.057,1.298],.034,black,4)
  b.box(s*(L-.21),(h+b.base)/2,.142,.318,h-b.base,.354,beam)
 }
 if(sea){
  for(const s of sides){
   const angle=-s*atan2(.94,L)
   b.box(s*L*.5,h+.422,.062,hypot(L,.94)-.07,.188,.364,cream,0,angle)
  }
  b.face([[-L,h,0],[L,h,0],[0,h+.94,0]],cloth)
 }
 const n=bank?6:4,step=(b.w-1.42)/n,aH=h-5.927
 for(let j=0;j<n;j++){
  const x=(j-(n-1)/2)*step
  b.pane(x,5.641+aH/2,.063,step-.16,aH,0,bank?12+j%4:(j+b.i)%16)
  b.box(x,5.655+aH*.616,.091,step-.16,.062,.054,beam)
  b.box(x,5.641+aH/2,.082,.051,aH,.056,beam)
 }
 b.box(0,5.576,.122,b.w-.172,.134,.267,beam)
 b.box(0,5.418,.077,b.w-.172,.122,.191,cloth)
 if(sea){
  // Level heads, with the feet bedded into the same foundation as the jambs.
  const top=y+1.3835
  for(const s of sides)b.box(g+s*(w/2-.17),(top+b.base)/2,.326,.24,top-b.base,.323,brass)
 }
}
function end(b,d,h,out,cell){
 const edge=out*b.w*.5
 const mid=-d*.5
 const crop=min(d-.438,h-b.ground(edge)-.71)
 if(crop<.7)return
 const y=b.ground(edge)+.362+crop*.5
 b.pane(edge+out*.019,y,mid,crop,crop,out*PI/2,cell,3)
 for(const s of sides)b.box(edge+out*.032,y,mid+s*(crop+.094)*.5,.089,crop+.271,.114,cream)
 for(const s of sides)b.box(edge+out*.045,y+s*(crop+.12)*.5,mid,.137,.134,crop+.29,black)
 for(let v=y+crop/2+1.28;v+.855<h;v+=2.31)
  b.pane(edge+out*.027,v,mid,d*.56,1.513,out*PI/2,(b.i+7)%16)
}

export function courtyard(b,lot,d,out){
 const {w,style,i}=b
 const home=style==='painted',bank=style==='financial',sea=style==='wharf'
 const c=home?lot.colors:null
 const tone=home?c[0]:bank?0xb8a99b:sea?aqua[i%4]:plaster[i%6]
 const cap=home?c[2]:bank?0x3e5e68:sea?cream:0x55373b
 const h=home?6.832:bank?9.127:sea?7.04:7.548
 const sign=bank?8+i%4:sea?12+i%4:i%8
 b.box(0,(h+b.base)/2,-d*.5,w,h-b.base,d,tone,0,0,!home&&!sea&&i%2?5:0)
 b.box(0,h+.033,-d/2,w,.147,d+.302,cap)
 b.box(0,h-.134,.092,w,.138,.419,black)
 if(home)townhouse(b,h,c)
 else depot(b,h,style,sign)
 if(out)end(b,d,h,out,(i+2)%4)
 // The original building's rear plane is at -d. Keep window units there
 // so they line up with the roof of the street-facing building.
 const n=bank?5:3,step=(w-.97)/n
 for(let y=lot.height-1.506;y>h+1.312;y-=bank?3.54:3.21){
  for(let j=0;j<n;j++){
   const x=(j-(n-1)*.5)*step
   b.pane(x,y,.036-d,step*.771,2.09,0,bank?12+(i+j)%4:(i+j)%16)
   b.box(x,y-.033,.075-d,.077,2.11,.092,cap)
  }
  b.box(0,y-1.117,.076-d,w-.045,.19,.236,cap)
  b.box(0,y+1.09,.085-d,w-.045,.111,.259,black)
 }
 if(!home&&!sea){
  const x=w*.292
  b.box(x,h+.519,-d/2,1.638,.861,1.91,cap)
  for(let j=0;j<4;j++)b.box(x,h+.225+.148*j,.987-d/2,1.324,.08,.102,black)
 }
}
