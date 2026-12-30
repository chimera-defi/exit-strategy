import * as T from 'three'

import {paintSign} from './signs.js'
import {paintDisplay} from './displays.js'
import {paintUpper} from './upper.js'
import {plaster,brick,vestibule} from './surfaces.js'
import {paintAisle} from './aisle.js'
import artURL from './murals.webp'

let cache
function canvasTexture(size,paint,height=size){
 const c=document.createElement('canvas')
 c.width=size;c.height=height
 const p=c.getContext('2d')
 paint(p,size)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 return tex
}
function panes(p,size){
 const tile=size/4
 for(let i=0;i<16;i++){
  p.save()
  p.translate((i%4)*tile,Math.floor(i/4)*tile)
  p.scale(tile/256,tile/256)
  p.beginPath();p.rect(0,0,256,256);p.clip()
  paintUpper(p,i)
  p.restore()
 }
}
function handPainted(p){
 for(let i=0;i<16;i++){
  p.save()
  p.translate(i%4*768,Math.floor(i/4)*224)
  p.beginPath();p.rect(0,0,768,224);p.clip()
  paintSign(p,i)
  p.restore()
 }
}
function displays(p,size){
 const tile=size/6
 for(let i=0;i<36;i++){
  p.save()
  p.translate(i%6*tile,Math.floor(i/6)*tile)
  p.scale(tile/384,tile/384)
  p.beginPath();p.rect(0,0,384,384);p.clip()
  if(i<16)paintDisplay(p,i)
  else if(i<32)paintAisle(p,i-16)
  else vestibule(p,i-32)
  const g=p.createLinearGradient(0,0,0,384)
  g.addColorStop(0,'rgba(40,113,161,.28)')
  g.addColorStop(.52,'rgba(218,247,233,.03)')
  g.addColorStop(1,'rgba(8,28,43,.2)')
  p.fillStyle=g;p.fillRect(0,0,384,384)
  p.fillStyle='rgba(163,216,255,.093)'
  p.transform(1,0,-.52,1,122,0)
  p.fillRect(12,0,118,384);p.fillRect(142,0,21,384)
  p.restore()
 }
}
export function materials(){
 if(cache)return cache
 const wall=new T.MeshStandardMaterial({name:'Plaster and wood',vertexColors:true,roughness:.84})
 const glass=new T.MeshStandardMaterial({name:'Glazing',vertexColors:true,roughness:.19,metalness:.18})
 const enamel=new T.MeshStandardMaterial({name:'Enamel',vertexColors:true,roughness:.48})
 const mural=new T.MeshStandardMaterial({name:'Murals',roughness:.96,vertexColors:true})
 const shops=new T.MeshStandardMaterial({name:'Shop windows',roughness:.22,vertexColors:true})
 const kiln=new T.MeshStandardMaterial({name:'Brick',vertexColors:true,roughness:.94})
 if(typeof document!=='undefined'){
  wall.map=canvasTexture(512,plaster)
  kiln.map=canvasTexture(512,brick)
  for(const t of [wall.map,kiln.map])t.wrapS=t.wrapT=T.RepeatWrapping
  shops.map=canvasTexture(1536,displays)
  mural.map=new T.TextureLoader().load(artURL)
  mural.map.colorSpace=T.SRGBColorSpace
  mural.map.anisotropy=4
  glass.map=canvasTexture(1024,panes)
  enamel.map=canvasTexture(3072,handPainted,896)
 }
 cache=[wall,glass,enamel,mural,shops,kiln]
 return cache
}
