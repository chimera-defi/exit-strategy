import {DOCKS,gates,berth} from './tide.js'
import {heldTicks} from '../practice/turn.js'

const district=[
 ['run','Exit Strategy','Grab three cofounders in 60 seconds. Hit the ramp and land on the moving ferry.','jin'],
 ['rescue','Five Seconds','The ferry is leaving. Take the chair and save a sinking company.','jin'],
 ['bell','Going Public','Beat the shark to the opening bell. Race on wheels, water and wings.','hands'],
 ['takeover','Hostile Takeover','Steal hires off a rival’s chair train. Race Marlowe or a second player.','fair'],
 ['air','Funding Rounds','Fly the city in a paper glider. Collect nine rings to become a unicorn.','hands'],
 ['money','Shark Money','Take the million. Swerve, brake or boost when the shark’s beam turns red.','undertow'],
 ['palace','The Palace','The house short is on. Make your own premiere by finishing a run.','fetch'],
 ['hands','All Hands','One raccoon. Six meetings at once. Draw a route and race your past selves.','fair'],
 ['stunts','Stunt Reel','Five recruits. Nine spins. Watch Pip’s perfect run or take over at any frame.','fetch']
]
export const outings=district.map(([key,title,hint,dock])=>({id:'ride/'+key,key,title,hint,dock,group:'San Francisco'}))
// A world card, a local shortcut and a boat touching the arch all
// launch the same activities. Plain city arrivals still board at the dock.
export function arriving(arrival,hash=''){
 const aliases={'#palace':'ride/palace','#all-hands':'ride/hands','#going-public':'ride/bell'}
 const route=arrival?.route==='city'?arrival.activity:null
 const id=route||aliases[hash]||hash.slice(1)
 if(typeof id==='string'&&id.startsWith('ride/')&&heldTicks(id.slice(5))!==undefined)return id.slice(5)
 if(['ride/series-b','ride/demo-day','ride/all-eight','ride/last-gong'].includes(id))return id.slice(5)
 return outings.find(trip=>trip.id===id)?.key
}
const harbors={
 sf:['San Francisco','The city','sf'],
 undertow:['Shark Money','The heist','money'],
 hands:['Glider','Open skies','air'],
 jin:['Exit Strategy','The race','run'],
 fair:['Takeover','Rivals','takeover'],
 fetch:['The Palace','Film night','palace']
}
const city={id:'sf',title:'San Francisco',hint:'Return to your chair and the streets of San Francisco.',group:'The Bay'}
export function crossings(v){
 const connected=!v.local
 const catalogue=[city,...v.destinations,...outings]
 const docks=connected?gates(v.destinations):DOCKS.map(place=>{
  const [label,town,model]=harbors[place.id]
  return {...place,label,town,model}
 })
 for(const d of docks){
  const stops=outings.filter(r=>connected?d.id==='sf':d.id===r.dock)
  d.activities=stops.map(r=>r.id)
  if(connected){
   d.stops+=stops.length
   d.chartId=d.primary
  }
  else{
   d.primary=d.id==='sf'?'sf':d.activities[0]
   d.stops=d.activities.length+Number(d.id==='sf')
   d.chartId=stops.find(r=>r.key===d.model)?.id??d.primary
  }
 }
 return {catalogue,docks,door:id=>berth(docks,id),connected}
}

// House games keep their own ticket when the cross-world host isn't
// present, including when a friend opens a portable playable film.
export function cityPass(read,write){
 let book={}
 try{book=JSON.parse(read('bay')||'{}')||{}}catch{}
 const stamps=Array.isArray(book.stamps)?book.stamps:[]
 const visited=Array.isArray(book.visited)?book.visited:['sf']
 const persist=()=>write('bay',JSON.stringify({stamps,visited,menu:book.menu}))
 return {local:true,version:1,destinations:[],passport:{stamps,visited,city:{menu:book.menu}},
  earn(id){if(!stamps.includes(id)){stamps.push(id);persist()}},
  visit(id){if(!visited.includes(id)){visited.push(id);persist()}},
  checkpoint(data){if(book.menu!==data.menu){book.menu=data.menu;persist()}}}
}

export function logbook(v,recent=[]){
 // The platform marks a shore on departure. In the ticket rack we are
 // already standing in San Francisco, even on a brand new trip.
 const visits=[...new Set(['sf',...v.passport.visited??[]])]
 if(Array.isArray(recent))for(const id of recent){
  if(outings.some(p=>p.id===id)&&!visits.includes(id))visits.push(id)
 }
 function visit(key){
  const id='ride/'+key
  if(visits.includes(id))return
  visits.push(id)
  v.visit?.(id)
 }
 const activities=()=>visits.filter(id=>id.startsWith('ride/'))
 return {visits,visit,activities}
}
export function screenings(v){
 // Older Night Line files advertised the original and the lake separately.
 // Photos can load late, so treat the two catalog entries as the fallback.
 const fair=v.destinations.some(d=>d.id==='fair')
 const shows=new Set(v.shows??v.destinations.filter(d=>d.id.startsWith('fair/')).map(d=>d.id.slice(5)))
 const choices=new Set()
 const available=id=>fair&&id.startsWith('fair/')&&shows.has(id.slice(5))
 return {
  available,
  selected:id=>choices.has(id),
  remember(id,enabled){if(enabled&&available(id))choices.add(id);else choices.delete(id)}
 }
}
