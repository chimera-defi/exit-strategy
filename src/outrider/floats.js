import {BufferGeometry,Float32BufferAttribute,Vector3,Color} from 'three'

// Half breadths from stem to transom. Y levels describe the gunwale,
// chine and keel separately so the step leaves the deck continuous.
// The deployed waterline is at local y = -.124.
const stations=[
// z       beam   rail   chine  keel
  [-1.10, .016, .129, .067, .046],
  [-1.07, .047, .123, .046, .016],
  [-1.00, .086, .117,-.002,-.044],
  [-.884, .122, .106,-.048,-.109],
  [-.784, .142, .099,-.073,-.147],
  [-.746, .147, .096,-.080,-.157],
  [-.593, .158, .091,-.097,-.186],
  [-.321, .165, .089,-.112,-.205],
  [ .109, .165, .088,-.119,-.215],
  [ .126, .165, .088,-.095,-.162],
  [ .371, .162, .086,-.090,-.153],
  [ .590, .154, .083,-.078,-.137],
  [ .644, .151, .082,-.074,-.131],
  [ .717, .147, .081,-.068,-.122],
  [ .939, .131, .078,-.048,-.099],
  [1.052, .117, .074,-.033,-.081],
  [1.100, .102, .066,-.019,-.062]
]

function frame([z,w,r,c,k]){
  const crown=.026+.048*w/.165
  return [[0,r+crown],[.35,r+.96*crown],[.77,r+.72*crown],
    [.923,r+.29*crown],[1,r],[1,r-.024],[.935,r-.029],
    [.91,c+.024],[.969,c],[.79,c-.012],[.107,k+.003],[0,k]]
    .map(([x,y])=>new Vector3(x*w,y,z))
}

export function floats({index,coat,trim,ink}){
  const cream=0xfff1cf,gold=0xffb52b
  const tinted=new Color(cream).lerp(new Color(coat),.26)
  const dark=new Color(ink).lerp(new Color(coat),.16)
  const positions=[],normals=[],colors=[],indices=[]
  const rows=stations.map(frame)
  const end=rows.length-1, keel=rows[0].length-1
  function vertex(p,n,color,side){
    positions.push(side*p.x,p.y,p.z)
    normals.push(side*n.x,n.y,n.z)
    new Color(color).toArray(colors,colors.length)
    return positions.length/3-1
  }
  // Carry smoothed normals across paint breaks, with hard edges at the
  // bumper and step. The gold stripe sweeps farther back at the deck edge.
  const sweep=[0,.072,-.056,.035,-.09][index-1]
  for(const i of [11,12,13])for(const p of rows[i])p.z+=sweep*p.x/.165
  const ribs=rows.map((row,i)=>row.map((p,j)=>{
    const tangent=rows[Math.min(i+1,end)][j].clone().sub(rows[Math.max(i-1,0)][j])
    const across=j===0||j===keel ? new Vector3(j?-1:1,0,0)
      : row[j+1].clone().sub(row[j-1])
    return tangent.cross(across).normalize()
  }))
  for(const side of [-1,1]){
    for(let i=0;i<end;i++){
      const body=i<4||i>=13?coat:i===4||i===11?gold:i===12?trim:cream
      const paint=[i<3||i>=14?trim:body,body,body,tinted,ink,dark,body,
        i>=13?trim:tinted,ink,dark,ink]
      for(let j=0;j<keel;j++){
        const face=j===4||j===5||j===8||(i===8&&j>=6)
        const n=face&&rows[i+1][j].clone().sub(rows[i][j])
          .cross(rows[i][j+1].clone().sub(rows[i][j])).normalize()
        const point=(a,b)=>vertex(rows[a][b],n||ribs[a][b],paint[j],side)
        const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
        if(side>0)indices.push(a,b,c,a,c,d)
        else indices.push(a,c,b,a,d,c)
      }
    }
    for(const i of [0,end]){
      const n=new Vector3(0,0,i?1:-1)
      const center=new Vector3(0,i ? .044 : .108,stations[i][0])
      for(let j=0;j<keel;j++){
        const color=j>=8?ink:j===4?gold:j<2?trim:coat
        const a=vertex(center,n,color,side),b=vertex(rows[i][j],n,color,side)
        const c=vertex(rows[i][j+1],n,color,side)
        if(n.z===side)indices.push(a,c,b)
        else indices.push(a,b,c)
      }
    }
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setAttribute('normal',new Float32BufferAttribute(normals,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  return geometry
}
