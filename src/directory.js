const local=[
 ['ride/run','Ferry run','Grab three cofounders and catch the ferry.','Races'],
 ['menu/series-b','Series B','Hire 3. Boost onto the cable car.','Races'],
 ['menu/demo-day','Demo Day','Whip the chair train through three of the eight gongs.','Races'],
 ['ride/bell','Going Public','Hold boost. Beat the shark to the bell.','Races'],
 ['ride/takeover','Race Marlowe','Poach hires and beat Marlowe home.','Races'],
 ['menu/pair','2 players','Share the screen in a two-player race.','Races'],
 ['ride/money','Shark Money','Dodge the beam and keep the million.','Races'],
 ['menu/ghost','Race a ghost','Chase a saved run or load a photo.','Races'],
 ['sf','Free ride','Roam the city and find the lost pitch.','Explore'],
 ['menu/whale','Whale run','Hold boost under Blue to earn gold fins.','Explore'],
 ['menu/sail','Sail the bay','Set a course across the open bay.','Explore'],
 ['ride/air','Glider','Fly nine funding rings above the city.','Explore'],
 ['ride/hands','All Hands','Draw routes through six meetings at once.','Explore'],
 ['menu/map','City map','Open the pitch map and pick a route.','Explore'],
 ['menu/tickets','Tickets','Browse every ticket in your passport.','Explore'],
 ['ride/palace','The Palace films','See your last run on the big screen.','Screening room'],
 ['ride/stunts','Stunt Reel','Jump into Pip’s five-hire stunt run.','Screening room'],
 ['ride/rescue','Five Seconds','Take over the last jump and save five hires.','Screening room'],
 ['menu/trailers','Trailers','Watch the trailer for your latest run.','Screening room'],
 ['menu/chair','Take the chair','Step into a film at the key frame.','Screening room'],
 ['menu/last-gong','Last gong','Take over just before the last gong.','Screening room'],
 ['menu/all-eight','All eight','Watch the eight-gong run unfold.','Screening room'],
 ['menu/photo','Photo mode','Frame a printable, playable photograph.','Extras'],
 ['menu/scores','High scores','Open the leaderboard and house ghosts.','Extras'],
 ['menu/practice','Practice swing','Swing the fifth chair into a gong.','Extras']
]
const card=([id,title,hint,section])=>({id,title,hint,section,art:id})
const text=value=>typeof value==='string'&&value.trim()?value:null
function worldHint(d,title){
 const specific='Explore '+title+' across the open bay.'
 return text(d.hint)??(specific.length<=45?specific:'Explore this world across the open bay.')
}
export function directory(catalogue,available=()=>false){
 const entries=local.map(card)
 const seen=new Set(entries.map(d=>d.id))
 for(const d of catalogue){
  if(seen.has(d.id))continue
  seen.add(d.id)
  const title=text(d.title)??d.id
  entries.push({id:d.id,title,hint:worldHint(d,title),section:'Worlds',art:d.id})
  if(d.id.startsWith('fair/')&&available(d.id))
   entries.push({id:'3d/'+d.id,title:title+' 3D',hint:'Try this attraction in 3D at Sky Market.',section:'Worlds',art:d.id})
 }
 return entries
}
