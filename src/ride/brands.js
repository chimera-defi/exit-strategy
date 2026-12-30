import * as T from 'three'
import {group,mesh,mat,oval,rod,tube,tuft} from './kit.js'

const idle = {update() {}}
const ivory = 0xfff0cc
const gold = () => mat(0xffbb39,.25,.86)

// Two folded wings sit proud of the blade and catch different highlights.
function pin(tie) {
  const clip = group(tie,[0,-.16,-.02],[0,0,.49])
  rod(clip,[0,0,-.01],[0,0,.011],.009,.009,gold())
  for (const s of [-1,1]) {
    const wing = new T.BufferGeometry()
    wing.setAttribute('position',new T.Float32BufferAttribute([
      .046,0,-.003, -.036,.032*s,-.002, -.009,0,-.012,
      .046,0,0, -.036,.032*s,.001, -.009,0,-.009,
    ],3))
    const tris = [0,2,1, 3,4,5, 0,1,4, 0,4,3, 1,2,5, 1,5,4, 2,0,3, 2,3,5]
    wing.setIndex(s>0 ? tris : tris.reverse())
    const folds = wing.toNonIndexed()
    folds.computeVertexNormals()
    mesh(clip,folds,mat(s>0 ? 0xffe185 : 0xf79812,.25,.58))
  }
  rod(clip,[-.015,0,-.013],[.045,0,-.003],.003,.001,gold(),8)
}

function inventor(head,{vest,ink}) {
  oval(head,[0,.212,0],[.157,.101,.184],vest,undefined,14,7)
  oval(head,[0,.191,-.155],[.162,.017,.106],vest,[.1,0,0],14,5)
  rod(head,[0,.273,0],[0,.32,0],.053,.038,ink)
  rod(head,[0,.315,0],[0,.465,0],.012,.012,gold(),8)
  const rotor = group(head,[0,.465,0],undefined,'propeller')
  rotor.userData.joint = true
  const orange = mat(0xff5d19,.35)
  for (const side of [-1,1]) {
    const blade = group(rotor,undefined,[.36,side<0 ? Math.PI : 0,.05])
    blade.rotation.order = 'YXZ'
    oval(blade,[.118,0,0],[.117,.014,.049],orange,undefined,12,6)
    oval(blade,[.223,0,0],[.028,.009,.025],ivory,undefined,8,4)
  }
  oval(rotor,[0,0,0],[.042,.039,.042],mat(0xffc42b,.35),undefined,10,6)
  return {update({dt=0,speed=0,boost=0}) {
    rotor.rotation.y += dt*(3+Math.min(15,Math.abs(speed)*.55)+boost*9)
  }}
}

function publicist(head) {
  const bow = group(head,[.207,.368,-.025],[.13,0,-.38])
  const satin = mat(0xfa2788,.35)
  for (const side of [-1,1]) {
    const loop = group(bow,undefined,[0,side<0 ? Math.PI : 0,0])
    rod(loop,[.012,0,0],[.139,0,0],.032,.094,satin,14).scale.z = .62
    oval(loop,[.139,0,0],[.029,.094,.058],satin,undefined,10,6)
    for (const z of [-1,1]) {
      oval(loop,[.085,0,z*.041],[.058,.009,.006],0xc3085b,[0,-z*.285,0],8,4)
    }
    tuft(loop,[0,0,0],[.082,-.135,.018],.037,.014,0xd71664,[0,0,.027])
  }
  oval(bow,[0,0,0],[.045,.056,.055],mat(0xffba24,.35),undefined,12,7)
}

function chef(head,{ink}) {
  const hat = group(head,[0,.2,0],[.04,0,.125])
  rod(hat,[0,0,0],[0,.181,0],.116,.132,ivory,18)
  rod(hat,[0,.052,0],[0,.083,0],.124,.126,ink,18)
  for (let i=0;i<6;i++) {
    const a = i*Math.PI/3
    oval(hat,[.102*Math.cos(a),.219+i%2*.014,.102*Math.sin(a)],
      [.09,.1,.09],0xfff9ee,undefined,10,6)
  }
  oval(hat,[0,.26,0],[.129,.098,.129],0xfff9ee,undefined,12,7)
}

function support(head,{ink,vest}) {
  const shell = mat(ivory,.35)
  // Arch behind the ears, with a swing arm following the cheek.
  tube(head,[[-.32,.055,0],[-.317,.161,.1],[-.214,.271,.171],
    [0,.329,.181],[.214,.271,.171],[.317,.161,.1],[.32,.055,0]],.027,shell,7,18)
  tube(head,[[-.219,.27,.174],[-.121,.312,.18],[0,.329,.181],
    [.121,.312,.18],[.219,.27,.174]],.039,mat(vest,.35),8,12)
  for (const s of [-1,1]) {
    const p = x => [s*x,.058,-.004]
    rod(head,p(.273),p(.336),.116,.12,ink,16)
    rod(head,p(.334),p(.375),.111,.098,shell,16)
    rod(head,p(.375),p(.382),.067,.064,vest,14)
    rod(head,p(.381),p(.39),.035,.035,gold(),12)
  }
  tube(head,[[-.369,.04,-.035],[-.344,-.043,-.195],[-.265,-.083,-.284],
    [-.165,-.091,-.339]],.012,ink,6,9)
  oval(head,[-.165,-.091,-.339],[.057,.032,.032],ink,[0,.34,0],10,6)
}

function punk(head) {
  const crest = group(head,undefined,[0,-Math.PI/2,0])
  // Splay the crest sideways so the spikes also read from directly behind.
  const splay = [.01,-.076,.042,.101,-.035,-.085,.06,.02]
  for (let i=0;i<8;i++) {
    const angle = -.58+.3*i
    const length = .54-.03*i
    const p = (r,a,z=0) => [r*Math.sin(a),r*Math.cos(a),z]
    tuft(crest,p(.201,angle),p(length,angle+.18,splay[i]),.086,.072,
      i%2 ? 0x30bc25 : 0xaeff13,[.002,.016,0],8)
  }
}

export function makeExtras({head,tie},spec) {
  if (spec.hero) {
    if (tie) pin(tie)
    return idle
  }
  return [null,inventor,publicist,chef,support,punk][spec.index]?.(head,spec) ?? idle
}
