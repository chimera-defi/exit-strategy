export function point(p,x,y,r,color){
 p.fillStyle=color;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()
}
export function path(p,pts,w,color){
 p.strokeStyle=color;p.lineWidth=w
 p.beginPath()
 for(const [x,y] of pts)p.lineTo(x,y)
 p.stroke()
}
export function pip(p,x,y,angle,size){
 p.save();p.translate(x,y);p.rotate(angle);p.scale(size,size)
 p.fillStyle='#ff5a23';p.lineWidth=.21;p.strokeStyle='white'
 p.beginPath();p.moveTo(0,-1.23);p.lineTo(.9,.94);p.lineTo(0,.52);p.lineTo(-.9,.94);p.closePath()
 p.stroke();p.fill();p.restore()
}
export const polys=(p,pts,color)=>{
 p.fillStyle=color;p.beginPath()
 for(const [x,y] of pts)p.lineTo(x,y)
 p.closePath();p.fill()
}
