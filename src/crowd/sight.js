import {Frustum,Matrix4,Sphere} from 'three'
// A courier just outside the frame may still cast a visible shadow. Test both
// volumes before posing. Keep a generous margin for hats, signs and bicycles.
export function sightlines(){
 const screen=new Frustum(),view=new Matrix4(),body=new Sphere()
 body.radius=4.6
 let shade
 function visible(x,y,z){
  body.center.set(x,y+1.65,z)
  return screen.intersectsSphere(body)||shade.intersectsSphere(body)
 }
 return (camera,sun)=>{
  camera.updateMatrixWorld()
  screen.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  sun.updateMatrixWorld()
  sun.target.updateMatrixWorld()
  sun.shadow.updateMatrices(sun)
  shade=sun.shadow.getFrustum()
  return visible
 }
}
