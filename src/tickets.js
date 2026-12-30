import {SPILLS} from './course.js'

export const rewards=[
 ['bell','Opening bell','Beat the shark in Going Public'],
 ['exit','The exit','Land three hires on the ferry'],
 ['pivot','Full circle','Spin a chair through 360°'],
 ['lunch','Lunch break','Sample all five vendors'],
 ['crown','The pitch','Recover all six slides'],
 ['unicorn','Unicorn','Fly all nine rounds'],
 ['shades','Shark money','Outmaneuver the chopper'],
 ['hands','All Hands','Make all six meetings at once'],
 ['whale','Whale investor','Sail beneath Captain Blue'],
 ['palace','Box office','Screen a film at the Palace']
]
export const onBoard=[
 ['hands/bell','Brass bell'],['hands/swallow','Swallow'],['hands/boat','Red lanterns'],
 ['hands/wing','Wing fins'],['hands/bridge','Golden rails'],
 ['lake/vows','Wedding rings'],['lake/dance','Petal wake'],['lake/bell','Crane bell'],['lake/brick','Returned brick'],
 ['city/whale','Gold tail'],['city/hands','Ship’s clock']
]
export function traveller(v){
 const incoming=v.arrival?.city||v.passport.city||{}
 const stamps=new Set(v.passport.stamps)
 const gains=new Set()
 const flags=v.passport.hands??0
 for(let i=0;i<5;i++)if(flags&(1<<i))stamps.add(onBoard[i][0])
 let lunch=incoming.menu??0
 function earn(id){
  const key='city/'+id
  if(stamps.has(key))return
  stamps.add(key);gains.add(key)
  v.earn(key)
 }
 function award(g,e){
  if(e.kind==='close'&&e.verdict==='public')earn('bell')
  if(e.kind==='hands')earn('hands')
  if(e.kind==='whale')earn('whale')
  if(e.kind==='pivot')earn('pivot')
  if(e.kind==='finish'&&e.reason==='landed')earn('exit')
  if(e.kind==='escaped')earn('shades')
  if(e.kind==='round'&&g.rings===511)earn('unicorn')
  if(e.kind==='slide'&&g.slides===63)earn('crown')
  if(e.kind==='crunch'&&e.part==='cart'){
   lunch|=1<<e.style
   if(lunch===(1<<SPILLS.length)-1)earn('lunch')
  }
 }
 function restore(read){
  return key=>{
   const live=read(key)
   const stamp=key==='unicorn'||key==='shades'
   if(stamp&&stamps.has('city/'+key))return '1'
   if(key==='slides')return String(stamps.has('city/crown')?63:(Number(live)|incoming.slides)&63)
   if(key==='best')return String(Math.max(Number(live)||0,Number(incoming.best)||0))
   if(key==='premiere')return incoming.premiere||live
   return live
  }
 }
 function collect(g){
  if(g.shades)earn('shades')
  if(g.slides===63)earn('crown')
  if(g.unicorn)earn('unicorn')
 }
 function snapshot(g,seat,recent,best){
  collect(g)
  return {version:1,seat,slides:g.slides,menu:lunch,best,premiere:recent||null,
   crown:g.slides===63,unicorn:!!g.unicorn,shades:!!g.shades}
 }
 return {stamps,incoming,gains,award,earn,collect,snapshot,restore,
  get menu(){return lunch},get count(){return rewards.filter(([k])=>stamps.has('city/'+k)).length}}
}
