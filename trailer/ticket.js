import {imprint} from '../src/negative.js'

export function ticket({timeline,reels},i,jpg){
 const [id,prefix]=timeline[i]
 const {tape,lens}=reels[id]
 return imprint(jpg,prefix+tape,lens)
}

export function clipFrame(seconds,n){
 return Math.max(0,Math.min(n-1,Math.floor(seconds*30+.0001)))
}
