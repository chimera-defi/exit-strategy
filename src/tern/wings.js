import {sheet,point} from './paper.js'

const {sin,cos,abs}=Math
const mix=(a,b,u)=>a+(b-a)*u
// Cross sections of one creased wing, from leading edge to trailing edge.
// The outer primaries hang back on the upstroke. Folded paper lies along
// the flank and the dark tips cross the two blades of the tail.
const open=[
  [23,10,-61,64],[106,20,-79,74],[181,28,-96,53],[228,29,-98,32],
  [268,27,-85,21],[340,18,-49,48],[408,13,3,78],[463,16,58,98]
]
const shut=[
  [23,12,-61,45],[40,20,-58,51],[49,22,-49,62],[54,21,-40,72],
  [56,19,-27,80],[54,16,4,103],[48,11,45,128],[39,9,101,158]
]
const foil=[0,.075,.34,.65,.92,1]
const fold=[0,2,11,0,3,-2]
const shade=[
 ['rim','paper','pearl','shade','blue'],
 ['rim','paper','pearl','shade','blue'],
 ['rim','cream','paper','pearl','blue'],
 ['rim','paper','pearl','blue','indigo'],
 ['rim','paper','cream','pearl','indigo'],
 ['indigo','pearl','paper','indigo','ink'],
 ['ink','indigo','pearl','ink','dark']
]
export function makeWings(parent,material){
  const skin=sheet(parent,'Fan folds',material,true)
  const wings=[]
  for(const s of [-1,1]){
    const ribs=open.map(()=>foil.map(()=>point()))
    const tip=point(),cut=point(),feather=point()
    for(let i=0;i<ribs.length-1;i++){
      const a=ribs[i],b=ribs[i+1],swatch=shade[i]
      for(let j=0;j<a.length-1;j++){
        const key=swatch[j],glow=j===1?'rim':j===2?'paper':j===3?'pearl':key
        if((i+j)%2)skin.strip(a[j],b[j],b[j+1],a[j+1],key,i<6?glow:key)
        else skin.strip(a[j+1],a[j],b[j],b[j+1],key,i<5?glow:key)
      }
    }
    const last=ribs.at(-1)
    for(let j=0;j<last.length-1;j++)skin.face(last[j],tip,last[j+1],['ink','indigo','ink','dark','ink'][j])
    skin.face(ribs[5][5],ribs[6][5],cut,'indigo')
    skin.face(ribs[6][5],ribs[7][5],feather,'ink')
    wings.push({ribs,s,tip,cut,feather})
  }
  const model=skin.finish(true)
  function pose(phase,power,perch,bank,gold){
    for(const {ribs,s,tip,cut,feather} of wings){
      const a=(.04+.56*power)*sin(phase)+.012+bank*s*.086
      const wrist=power*(.35*sin(phase-.95)-.24*sin(phase))+.015*sin(phase-.6)
      const elbow=power*.045*sin(phase-.55)
      const ca=cos(a),sa=sin(a),b=a+elbow,cb=cos(b),sb=sin(b)
      const bend=b+wrist,cw=cos(bend),sw=sin(bend)
      const midX=23+83*ca-10*sa,midY=10+83*sa+10*ca
      const hingeX=midX+122*cb-9*sb,hingeY=midY+122*sb+9*cb
      const pitch=power*.18*cos(phase)
      // A separate roll at each of the two joints keeps the pen lines
      // continuous at the wrist throughout the air stroke.
      const place=(p,x,y,z,fx,fy,fz)=>{
        const lift=y+(z+34)*pitch
        let u,v
        if(x<=106){
          u=23+(x-23)*ca-(lift-10)*sa
          v=10+(x-23)*sa+(lift-10)*ca
        }else if(x<=228){
          u=midX+(x-106)*cb-(lift-20)*sb
          v=midY+(x-106)*sb+(lift-20)*cb
        }else{
          u=hingeX+(x-228)*cw-(lift-29)*sw
          v=hingeY+(x-228)*sw+(lift-29)*cw
        }
        p.set(s*mix(u,fx,perch),mix(v,fy,perch),mix(z,fz,perch))
      }
      for(let i=0;i<ribs.length;i++){
        const [x,y,z,end]=open[i],[fx,fy,fz,back]=shut[i]
        for(let j=0;j<foil.length;j++){
          const k=foil[j],ridge=fold[j]*(i===7?.44:1)
          place(ribs[i][j],x,y+ridge,mix(z,end,k),fx+ridge*.61-5*k,fy-k*(i<6?38:22),mix(fz,back,k))
        }
      }
      place(tip,500,18,106,28,2,192)
      place(feather,478,12,119,38,-13,176)
      place(cut,427,4,101,46,-19,141)
    }
    model.tint(gold)
    model.place()
  }
  return pose
}

export function makeTail(parent,material){
  const paper=sheet(parent,'Streamers',material,true)
  const twins=[]
  for(const s of [-1,1]){
    const a=point(0,-2,58),b=point(s*27,1,58),c=point(0,-1,125)
    const d=point(),e=point(),f=point(),g=point(),h=point()
    paper.face(a,b,d,'blue')
    paper.face(a,d,c,'paper')
    paper.face(b,d,e,'pearl')
    paper.face(e,d,f,'rim')
    paper.face(c,d,g,'shade')
    paper.face(g,d,f,'paper')
    paper.face(e,f,h,'rim')
    paper.face(g,f,h,'pearl')
    twins.push({s,d,e,f,g,h})
  }
  const model=paper.finish(true)
  return (wave,p,bank,gold)=>{
    for(const {s,d,e,f,g,h} of twins){
      const spread=1+.38*abs(bank)+s*.2*bank-.49*p
      const rise=wave*6+5+s*bank*7-p*12
      d.set(s*27*spread,11+rise*.35,114)
      e.set(s*44*spread,rise*.52,148)
      f.set(s*46*spread,5+rise*.8,165)
      g.set(s*24*spread,rise*.56,154)
      h.set(s*62*spread,2+rise,222)
    }
    model.tint(gold)
    model.place()
  }
}
