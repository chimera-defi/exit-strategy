import {demoTake} from './takeTwo.js'
import {lastChance} from './rescue.js'

// Choose the playable entry for a pasted code without changing direct links.
export function ghostEntry(guest,take=demoTake(guest)){
 if(take)return {kind:'preview',frame:take.frame,whole:take.whole}
 if(guest?.join==null)return {kind:'race'}
 const at=lastChance(guest)
 return at?{kind:'save',at}:{kind:'jump'}
}
