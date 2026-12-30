import {cart} from './kit.js'
import {bean,cow} from './milk.js'
import {pizza} from './pizza.js'
import {garden} from './garden.js'
import {grill} from './grill.js'

// Left to right on the menu. Prices include one very fast delivery.
const menu=[
 ['BEAN ROUND','#bc2917','#fff6da','#691721',0xbc3c18,0xffcb70,bean],
 ['CASH COW','#093e47','#aaffc5','#19666b',0x116c75,0x6fedbc,cow],
 ['PIVOT PIZZA','#ffe59b','#ac1521','#ffa124',0xad1d25,0xffb538,pizza],
 ['SEED ROUND','#006154','#fff68e','#043834',0x155747,0xfabf38,garden],
 ['BURN RATE','#451329','#ffd659','#da3928',0x921931,0xff7331,grill]
]
export function createVendor(style=0){
 return cart(style,menu[style])
}
