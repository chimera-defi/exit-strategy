import {coach} from './coach.js'
import {riders} from './riders.js'
import {trucks} from './trucks.js'
import {livery} from './livery.js'
import {afterglow} from './afterglow.js'

// Both cabs can lead. Distance is signed travel along the car's local X.
// Sample from absolute time and position so a jump cut never spins wheels.
export function createCableCar(night){
 const root=coach(),passengers=riders(),track=trucks(),signs=livery()
 root.add(passengers.root,track.root,signs.root)
 const exposure=night&&afterglow(root,passengers.root,night)
 function update(time,distance,direction=1){
  passengers.update(time)
  track.update(distance)
  signs.update(direction)
  exposure?.(direction)
 }
 return {root,update}
}
