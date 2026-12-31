import {generator} from './course.js'
import {point,path,pip,polys} from './pen.js'
import {DOCKS} from './tide.js'

const {cos,sin,PI}=Math
const TAU=2*PI
const ink='#102432',deep='#14384c',paper='#fff1ce'
const at=d=>[470+3.46*d.x,351-(d.s-1244)*2.65]
export function chart(canvas,available,visits){
 const p=canvas.getContext('2d')
 const plate=document.createElement('canvas'),frame=plate.getContext('2d')
 plate.width=canvas.width=940;plate.height=canvas.height=718
 const rng=generator(225)
 frame.fillStyle=deep;frame.fillRect(0,0,940,718)
 for(let i=14;i<950;i+=46)path(frame,[[i,0],[i,718]],1,'#366070')
 for(let j=12;j<730;j+=46)path(frame,[[0,j],[940,j]],1,'#366070')
 for(let i=0;i<420;i++){
  const x=rng()*943,y=rng()*727
  path(frame,[[x,y],[x+5,y-3],[x+11,y],[x+17,y-3],[x+22,y]],2,'#326078')
 }
 for(const side of [-1,1])for(const offset of [76,45,21,0]){
  const coast=Array.from({length:48},(_,i)=>[side*(448-offset-41*cos(i*.44)+rng()*28)+470,i*16])
  polys(frame,[[470+side*500,-8],...coast,[470+side*500,770]],offset?'#285963':'#a8b597')
 }
 const corners=DOCKS.map(at)
 path(frame,[...corners,corners[0]],5,'#507985')
 for(const d of DOCKS){
  const [x,y]=at(d)
  const island=Array.from({length:21},(_,i)=>{
   const a=i/21*TAU
   return [x+cos(a)*(49+rng()*15),y+sin(a)*(32+rng()*19)]
  })
  polys(frame,island,'#327072')
 }
 frame.textAlign='center'
 frame.font='italic 900 29px Barlow'
 frame.fillStyle='#78adc1'
 frame.fillText('N',780,60)
 polys(frame,[[780,74],[796,120],[780,111],[764,120]],'#82babb')
 polys(frame,[[780,155],[796,120],[780,111],[764,120]],'#44798f')
 // The same canvas fills a shallow phone banner and a taller map.
 // Anchor the ports to the coast while keeping type and rings undistorted.
 let ratio=1
 const pin=d=>{
  const [x,y]=at(d)
  return [x,y/ratio]
 }
 return {
  paint(g,pick){
   const {clientWidth:w,clientHeight:h}=canvas
   ratio=w&&h?w*718/(h*940):1
   p.drawImage(plate,0,0)
   p.save()
   p.scale(1,ratio)
   const start=pin(g.lead)
   p.setLineDash([12,10]);path(p,[start,pin(pick)],6,pick.color);p.setLineDash([])
   for(const d of available){
    const [x,y]=pin(d),chosen=pick===d
    point(p,x,y,chosen?41:34,chosen?paper:ink)
    point(p,x,y,chosen?35:28,d.color)
    point(p,x,y,21,ink)
    if(d.id==='sf'||visits.includes(d.id)||visits.includes(d.primary)){
     path(p,[[x-11,y-1],[x-3,y+8],[x+12,y-9]],7,d.color)
    }else point(p,x,y,10,paper)
    const w=clampName(d.label)
    p.fillStyle=chosen?paper:ink
    p.fillRect(x-w/2,y+39,w,51)
    p.fillStyle=chosen?ink:paper
    p.textAlign='center';p.font='italic 900 39px Barlow'
    p.fillText(d.label.toUpperCase(),x,y+77,w-17)
    if(d.stops>1){
     point(p,x+62,y-8,31,ink)
     point(p,x+62,y-8,26,d.color)
     p.fillStyle=ink
     p.fillText(String(d.stops),x+62,y+5,37)
    }
   }
   pip(p,start[0],start[1],g.bay.dir,21)
   p.restore()
  },
  hit(x,y){
   const b=canvas.getBoundingClientRect()
   const u=(x-b.x)/b.width*940,v=(y-b.y)/b.height*718/ratio
   return available.find(d=>{
    const [px,py]=pin(d)
    return Math.abs(u-px)<Math.max(58,clampName(d.label)*.5)&&v>py-43&&v<py+96
   })
  }
 }
}
const clampName=name=>Math.max(148,Math.min(279,name.length*21+34))
export function radar(g,canvas,focus){
 const p=canvas.getContext('2d')
 p.fillStyle=deep;p.fillRect(0,0,300,300)
 const u=d=>150+d.x*1.03,v=d=>151-(d.s-1244)*1.03
 for(const d of g.bay.gates){
  const x=u(d),y=v(d)
  point(p,x,y,26,'#2c6277')
  point(p,x,y,22,d===focus?paper:ink)
  point(p,x,y,16,d.color)
  point(p,x,y,7,ink)
 }
 p.setLineDash([6,8])
 path(p,[[u(focus),v(focus)],[u(g.lead),v(g.lead)]],4,focus.color)
 p.setLineDash([])
 pip(p,u(g.lead),v(g.lead),g.bay.dir,18)
}
