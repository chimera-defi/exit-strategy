import {STEP} from './course.js'
import {openingReplay,bellStep} from './bellRun.js'
import {SPLASH,STRIKE,UNDER,bellX,deposits} from './bellLine.js'

// Demonstration driver. It steers and taps the drift button like a player.
// Look ahead to the moving bell for the last straight after the final coin.
export function roadshowPilot(g){
 const m=g.ipo,a=g.lead,d=m.d,next=deposits[m.coin]
 const drift=d>705&&d<1057&&a.air>.087&&a.air<.22
 const water=d>=SPLASH
 const eta=(STRIKE-d)/Math.max(28,a.v)
 const target=next?next.lane:-bellX(g.time+eta)
 const steer=water?(target-m.lane-m.lateral*.11)/7:(target-a.x-a.vx*.13)*.271
 const roll=m.lift&&(Math.abs(d-UNDER)<8||Math.abs(d-1818)<8)
 return {steer,boost:d<714||d>=719,brake:!!(drift||roll)}
}

export function debut(from=[]){
 const g=openingReplay(from)
 while(g.phase==='run')bellStep(g,roadshowPilot(g))
 return g
}

// Offer a shareable second chance before a miss. Re-fly a late arrival
// from progressively earlier spots until a driver can beat the shark.
export function secondBell(g){
 let back=g.ipo.result==='private'?9:5.2
 while(back<g.ipo.at){
  const prefix=g.record.slice(0,Math.floor((g.ipo.at-back)/STEP))
  if(debut(prefix).outcome==='public')return openingReplay(prefix)
  back*=1.83
 }
 return openingReplay([])
}
