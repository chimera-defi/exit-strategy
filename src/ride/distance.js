// Collapse whole rows or columns of the original triangulation. Using the
// original winding keeps flipped patches, fans and colour seams intact.
function samples(n,steps) {
  const count=Math.min(n,steps)
  return Array.from({length:n+1},(_,i)=>Math.round(Math.round(i*count/n)*n/count))
}

function remap(g) {
  const {grid,ring}=g.userData
  if(ring) {
    const x=samples(ring,Math.ceil(ring/2))
    return i=>i-i%ring+x[i%ring]%ring
  }
  const {radialSegments:r,tubularSegments:t,widthSegments:w,heightSegments:h,segments}=g.parameters??{}
  function surface(u,v,n,m,poles=false) {
    const x=samples(u,n), y=samples(v,m)
    return i=>{
      const row=y[Math.floor(i/(u+1))]
      return row*(u+1)+(poles && (row===0 || row===v) ? 0 : x[i%(u+1)])
    }
  }
  if(grid) {
    const [u,v]=grid
    // Keep every dyed row on the ears, jacket and collar. Evenly spaced
    // samples across each tail stripe preserve all nine contrasting bands.
    const rows=v===36?18 : v===16?10 : g.attributes.color?v : Math.ceil(v*.55)
    return surface(u,v,Math.max(4,Math.ceil(u*.54)),Math.max(2,rows))
  }
  switch(g.type) {
    case 'SphereGeometry':
      return surface(w,h,Math.max(4,Math.ceil(w/2)),Math.max(2,Math.ceil(h/2)),true)
    case 'TorusGeometry':
      return surface(t,r,Math.max(6,Math.ceil(t/2)),Math.max(3,Math.ceil(r/2)))
    case 'TubeGeometry':
      return surface(r,t,Math.max(3,Math.ceil(r/2)),Math.ceil(t*.65))
    case 'CircleGeometry': {
      const x=samples(segments,Math.max(4,Math.ceil(segments/2)))
      return i=>i===0?0:1+x[i-1]
    }
    case 'CylinderGeometry': {
      const x=samples(r,Math.max(4,Math.ceil(r/2)))
      const sides=(r+1)*(h+1)
      return i=>{
        if(i<sides) return i-i%(r+1)+x[i%(r+1)]
        // Three stores a separate centre vertex per cap sector, then a rim.
        const j=(i-sides)%(2*r+1)
        return j<r?i:i-j+r+x[j-r]
      }
    }
    default: return i=>i
  }
}

export function appendDistant(out,g,base) {
  const map=remap(g), ids=g.index?.array
  const length=ids?.length??g.attributes.position.count
  for(let i=0;i<length;i+=3) {
    const a=map(ids?ids[i]:i), b=map(ids?ids[i+1]:i+1), c=map(ids?ids[i+2]:i+2)
    if(a!==b && a!==c && b!==c) out.push(base+a,base+b,base+c)
  }
}

export function shareIndex(g,distant,ranges) {
  const near=g.index.array
  if(distant.length>=near.length) return
  const indices=new near.constructor(near.length+distant.length)
  indices.set(near)
  indices.set(distant,near.length)
  g.setIndex(new g.index.constructor(indices,1))
  g.setDrawRange(0,near.length)
  ranges.push({g,near:near.length,far:distant.length})
}

export function distanceControl(ranges) {
  let distant=false
  function setDistant(value) {
    if(!ranges || Boolean(value)===distant) return distant
    distant=Boolean(value)
    for(const {g,near,far} of ranges) g.setDrawRange(distant?near:0,distant?far:near)
    return distant
  }
  function setPixelHeight(px) {
    return setDistant(distant?px<96:px<=80)
  }
  return {setDistant,setPixelHeight}
}
