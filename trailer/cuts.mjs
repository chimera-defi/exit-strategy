export const actors={
 office:['ferry-4846','go',0],
 car:['seriesB-3571','goSeriesB',0],
 festival:['demoDay-2831','goDemoDay',1],
 ship:['ferry-4846','go',0],
 return:['ferry-4846','go',0],
}
export const plan={
 // the share files contain all controls for every frame we need
 office:[
  ['focus',52,-72,4],
  ['first',38,207,4],
  ['second',31,977,4],
  ['third',26,1887,4],
  ['crush',24,3688,3],
  ['fifth',39,3815,4]
 ],
 car:[
  ['group',46,3440,4],
  ['roof',36,3624,4],
  ['tram',60,3768,2]
 ],
 festival:[
  ['strike',56,2025,4],
  ['whip',39,2711,4],
  ['gong',56,3207,4]
 ],
 ship:[
  ['pier',54,4630,4],
  ['freeze',46,4846,0],
  ['mail',55,4846,0]
 ],
 return:[
  ['landing',74,4846,2],
  ['sunset',62,4994,3],
  ['poster',68,4994,0]
 ]
}
export const names=Object.keys(plan)
export const lengths=Object.fromEntries(names.map(k=>[k,plan[k].reduce((n,[,len])=>n+len,0)]))
export const frames=Object.values(lengths).reduce((a,b)=>a+b)
export function describe(block,n){
 let r=n
 for(const [scene,len,first,speed] of plan[block]){
  if(r<len)return {scene,len,first,speed,tick:Math.round(first+speed*r),n:r,u:r/(len-1)}
  r-=len
 }
 throw Error('Outside shot '+block+' '+n)
}
