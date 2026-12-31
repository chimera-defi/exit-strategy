import test from 'node:test'
import assert from 'node:assert/strict'
import {raceCard,nextRide} from '../src/results.js'
import {validReplay} from '../src/podium.js'
import {cartridge} from '../src/cartridge.js'
import {pack,invite,challenge} from '../src/reel.js'
import {stuntRun} from '../src/stunt.js'
import {judgeExit} from '../server/exit.mjs'
const finish={phase:'end',outcome:'landed',score:88700,line:[1,2,3],time:42.372,passport:'private-ID'}
test('Continue follows a winning run, never a miss, duel or free ride',()=>{
 for(const [street,id] of [[null,'seriesB'],['seriesB','demoDay'],['demoDay','nextBell']]){
  const run={...finish,track:street&&{key:street}}
  assert.equal(nextRide(run),id)
  for(const bad of [{outcome:'swim'},{outcome:'missed'},{outcome:'quiet'},{outcome:'solo'},{outcome:'late'},{phase:'run'},{duel:true},{free:true}]){
   assert.equal(nextRide({...run,...bad}),null)
  }
 }
 assert.equal(nextRide({...finish,ipo:{result:'public'},outcome:'public'}),null)
})
test('public links use a launchable course and only disclose the current result',()=>{
 for(const [info,hash] of [[{},''],[{track:{key:'seriesB'}},'#ride/series-b'],[{track:{key:'demoDay'},gongs:7},'#ride/demo-day'],[{ipo:{stamps:5,result:'public',at:14.809},outcome:'public'},'#going-public']]){
  const c=raceCard({...finish,...info})
  assert.equal(c.url,'https://chimericlabs.xyz/games/play/exit-strategy/'+hash)
  assert.equal(c.win,true)
  assert.match(c.text,/\$88,700/)
  assert.doesNotMatch(JSON.stringify(c),/private-ID/)
  assert.equal(c.clock,info.ipo?'14.81s':'42.37s')
  if(info.gongs)assert.ok(c.stats.includes('7 gongs'))
 }
 assert.equal(raceCard({...finish,outcome:'late'}).win,false)
})
test('both Ferry versions pass the client, the judge and playable file round trip',()=>{
 for(const version of ['new','old']){
  const run=stuntRun(version).run,code=pack(run.record,version)
  assert.equal(run.outcome,'landed')
  assert.equal(validReplay(code,'exit'),true)
  assert.equal(judgeExit('F',code),run.score)
  const play=invite(run.record,830,version)
  assert.equal(judgeExit('F',play),run.score)
  assert.throws(()=>judgeExit('D',play),/Invalid replay/)
  assert.equal(validReplay(play,'exit'),false)
  const html=cartridge('<body id="studio">','','','',play)
  const guest=challenge(html.match(/data-invitation="([^"]+)"/)[1])
  assert.equal(guest.join,830)
  assert.equal(guest.run.course,version)
  assert.equal(guest.score,run.score)
  assert.throws(()=>cartridge('<body >','','','',play+'"'),/Bad invitation/)
 }
 for(const code of ['ES1-','ES5-',null,'ES8-QQ','ES5-Q!','BR1-ABC'])assert.equal(validReplay(code,'exit'),false)
 assert.equal(validReplay('BR1-AAA','bread'),true)
})
