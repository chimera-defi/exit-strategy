import * as T from 'three'

// One printable sheet. Coordinates start at the nose and run down the page
// towards the pilot. The rasteriser works without a browser or font files.
export function forecast() {
  const w=1024,h=384,data=new Uint8Array(w*h*4)
  const ink=0x152648,paper=0xfff6d8,gold=0xffce42,orange=0xff7400,red=0xed1631
  function strip(x,x2,y,c) {
    for(let i=(y*w+Math.max(0,Math.round(x)))*4,b=(y*w+Math.min(w,Math.round(x2)))*4;i<b;i+=4) {
      data[i]=c>>16;data[i+1]=c>>8;data[i+2]=c;data[i+3]=255
    }
  }
  function box(x,y,a,b,c) {
    for(let j=y;j<y+b;j++)strip(x,x+a,j,c)
  }
  function poly(c,p) {
    const ys=p.map(a=>a[1])
    for(let y=Math.min(...ys);y<Math.max(...ys);y++) {
      const row=[]
      for(let i=0;i<p.length;i++){
        const [x0,y0]=p[i], [x1,y1]=p[(i+1)%p.length]
        if((y0<=y)===(y1<=y))continue
        row.push(x0+(y-y0)*(x1-x0)/(y1-y0))
      }
      row.sort((a,b)=>a-b)
      for(let j=0;j<row.length;j+=2)strip(row[j],row[j+1],y,c)
    }
  }
  function dot(x,y,r,c) {
    for(let j=-r;j<=r;j++){
      const d=Math.sqrt(r*r-j*j)
      strip(x-d,x+d,y+j,c)
    }
  }
  function line(c,r,points) {
    let last
    for(const [x,y] of points){
      if(last){
        const [a,b]=last,n=Math.ceil(Math.hypot(x-a,y-b))
        for(let i=0;i<n;i++)dot(Math.round(a+(x-a)*i/n),Math.round(b+(y-b)*i/n),r,c)
      }
      dot(x,y,r,c)
      last=[x,y]
    }
  }

  box(0,0,w,h,ink)
  box(12,13,1000,356,paper)
  // Two strips of yellow binding tape and the carbon copy stripe.
  box(12,13,1000,11,gold)
  box(12,25,1000,4,0xf6a039)
  box(12,354,1000,15,0x0b8994)
  for(const x of [12,941]) {
    box(x,29,71,325,ink)
    for(let i=0;i<5;i++){
      const y=38+i*63
      poly(gold,[[x,y],[x+71,y+30],[x+71,y+58],[x,y+28]])
    }
  }
  box(83,29,858,325,0xfffcf0)
  for(let i=1;i<=5;i++)box(100,31+i*49,821,2,0xd7e3de)
  for(let i=1;i<8;i++){
    box(i*128-4,29,4,325,0xe6e1d3)
    box(i*128,29,4,325,0xfff9db)
  }
  // An oversized Q4 stamp with its own offset printing shadow.
  box(113,64,174,113,0xe3baa0)
  box(106,57,174,113,ink)
  box(119,70,69,83,paper)
  box(139,89,29,45,ink)
  poly(paper,[[148,121],[169,121],[196,158],[175,158]])
  poly(gold,[[220,70],[242,70],[217,116],[237,116],[237,92],[258,92],[258,116],[267,116],[267,134],[258,134],[258,152],[237,152],[237,134],[196,134],[196,114]])
  for(const [j,l] of [68,113,84].entries())box(301,66+j*19,l,8,0x26456c)
  box(301,131,45,12,red)
  box(356,131,52,12,orange)

  const graph=[[119,294],[209,221],[288,256],[386,181],[479,232],[584,132],[649,176]]
  const bars=[23,60,37,96,55,142,101,156,214]
  bars.forEach((v,i)=>{
    const x=109+i*91
    box(x,336-v,56,v,0xffbf3d)
    box(x,336-v,56,11,0xf7780c)
  })
  box(100,331,824,8,ink)
  line(ink,24,graph)
  line(orange,16,graph)
  for(const [x,y] of [graph[1],graph[3],graph[5]]) {
    dot(x,y,21,ink);dot(x,y,11,gold)
  }
  // The forecast overshoots its own plot.
  poly(ink,[[593,263],[761,128],[702,90],[925,38],[887,252],[836,197],[662,313]])
  poly(red,[[612,262],[783,128],[733,95],[910,54],[879,224],[837,181],[662,298]])
  poly(0xff5634,[[612,262],[783,128],[733,95],[910,54],[796,100],[807,125],[630,275]])
  for(const x of [47,977])for(const y of [63,313]){
    dot(x,y,19,ink);dot(x,y,12,0xffefb4);dot(x,y,7,0x366280)
  }
  const map=new T.DataTexture(data,w,h)
  map.name='Q4 · Revised guidance'
  map.colorSpace=T.SRGBColorSpace
  map.generateMipmaps=true
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.anisotropy=4
  map.needsUpdate=true
  return map
}
