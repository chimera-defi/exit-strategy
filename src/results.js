// The same next ride drives the button, keyboard and controller.
export const routes=Object.freeze({
 ferry:{id:'ferry',name:'Ferry Run',next:'seriesB',accent:'#ffb235',hash:'',goal:'Catch the last ferry'},
 seriesB:{id:'seriesB',name:'Series B',next:'demoDay',accent:'#68e9ff',hash:'#ride/series-b',goal:'Land on the cable car'},
 demoDay:{id:'demoDay',name:'Demo Day',next:'nextBell',accent:'#ffbc46',hash:'#ride/demo-day',goal:'Ring three of the eight gongs'},
 ipo:{id:'ipo',name:'Going Public',next:null,accent:'#72ffc0',hash:'#going-public',goal:'Beat the shark'}
})
export function courseFor(g){
 return routes[g.ipo?'ipo':g.track?.key??'ferry']
}
export function nextRide(g){
 if(g.phase!=='end'||g.free||g.duel||g.ipo||g.outcome!=='landed')return null
 return courseFor(g)?.next??null
}
export function raceCard(g){
 const course=courseFor(g)
 const win=g.ipo?g.ipo.result==='public':g.outcome==='landed'
 const valuation='$'+g.score.toLocaleString('en-US')
 const clock=(g.ipo?.at??g.time).toFixed(2)+'s'
 const stats=[g.ipo?g.ipo.stamps+' tokens':g.line.length+' hires',g.gongs!=null?g.gongs+' gongs':null,clock].filter(Boolean)
 const url='https://chimericlabs.xyz/games/play/exit-strategy/'+course.hash
 const finish=win?({ferry:'CAUGHT THE FERRY',seriesB:'CAUGHT THE LAST CAR',demoDay:'DEMO DAY CLEARED',ipo:'LISTED!'})[course.id]:
  ({solo:'SHORT ON CREW',quiet:'TOO QUIET',late:'OUT OF TIME',private:'BOUGHT OUT',swim:'IN THE BAY'})[g.outcome]||'SO CLOSE'
 const verb=win?({ferry:'I landed on the ferry',seriesB:'I landed on the cable car',demoDay:'I rang '+g.gongs+' gongs',ipo:'I took the company public'})[course.id]:
  ({swim:'I landed in the bay',solo:'I left the team behind',late:'I ran out of time'})[g.outcome]||'I missed the finish'
 const text=verb+' in Exit Strategy. '+valuation+' on '+course.name+'. Can you beat it?'
 return {course,finish,win,stats,clock,valuation,text,url}
}
