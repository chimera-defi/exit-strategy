// Public counterparts of the Night Line passport for portable copies.
// The connected game gets its destinations and travel state from the host.
import alightforyou from '../art/shores/a-light-for-you.jpg'
import betweenourhands from '../art/shores/between-our-hands.jpg'
import undertow from '../art/shores/undertow.jpg'
import fetch from '../art/shores/fetch.jpg'
import nightline from '../art/shores/night-line.jpg'
import tidefold from '../art/shores/tidefold.jpg'
import lowwater from '../art/shores/lowwater.jpg'
import ferry from '../art/shores/ferry.jpg'
import ducklings from '../art/shores/ducklings.jpg'
import sunthief from '../art/shores/sunthief.jpg'
import nightball from '../art/shores/nightball.jpg'
import skyspine from '../art/shores/skyspine.jpg'
import redline from '../art/shores/redline.jpg'
import dryrun from '../art/shores/dryrun.jpg'
import lantern from '../art/shores/lantern.jpg'
import oneseed from '../art/shores/oneseed.jpg'
import thirtythird from '../art/shores/thirtythird.jpg'
import tea from '../art/shores/tea.jpg'
import warmhands from '../art/shores/warmhands.jpg'
import reddress from '../art/shores/reddress.jpg'
import onetake from '../art/shores/onetake.jpg'
import moon from '../art/shores/moon.jpg'
import pileup from '../art/shores/pileup.jpg'
import tincircus from '../art/shores/tincircus.jpg'
import understudy from '../art/shores/understudy.jpg'
import sunseed from '../art/shores/sunseed.jpg'
import homebound from '../art/shores/homebound.jpg'
import soundings from '../art/shores/soundings.jpg'
import breach from '../art/shores/breach.jpg'

export const shorelines=[
 ["jin","Jin Lake","Walk with Xia and Qing or fly over the wedding islands.","a-light-for-you/",alightforyou],
 ["hands","Between Our Hands","Row under the bridge. Go ashore to ring the bell.","between-our-hands/",betweenourhands],
 ["undertow","West Wharf","Drop the car. Ride the whale to the bell.","https://www.spawn.co/@chimeradefi/undertow",undertow],
 ["fetch","Lantern Court","Help Bao jump through the opening from the bell.","https://www.spawn.co/@chimeradefi/fetch-the-far-side",fetch],
 ["fair","Sky Market","Fly to the first of 24 seasonal stops.","a-light-for-you/#market",nightline],
 ["fair/tidefold","Tidefold","Pull a red tab. Hold left or right to steer to Pip.","fair/Tidefold.html",tidefold],
 ["fair/undertow","Undertow","Set the power. Launch onto the whale.","fair/Undertow.html",undertow],
 ["fair/lowwater","Low Water","Crush the taxi. Jump off its roof and ring the bell.","arcade/Low-Water.html",lowwater],
 ["fair/ferry","Last Ferry","Hold the plank. Let go in the green band.","arcade/Last-Ferry.html",ferry],
 ["fair/ducklings","Mind the Gap","Steer the tug under the bridge. Save five ducklings.","arcade/Mind-the-Gap.html",ducklings],
 ["fair/sunthief","Sunthief","Draw with light and call the whale.","fair/Sunthief.html",sunthief],
 ["fair/nightball","Nightball","Serve. Tap as the bright ring closes around the sun.","fair/Nightball.html",nightball],
 ["fair/skyspine","Skyspine","Steer the bike. Jump through the high rings.","fair/Skyspine.html",skyspine],
 ["fair/redline","The Red Line","Hold to rise. Let go to dive. Catch the red scarf.","fair/Red-Line.html",redline],
 ["fair/dryrun","Dry Run","Drag the board through four holes in the rain.","arcade/Dry-Run.html",dryrun],
 ["fair/lantern","Lantern","Pick a rival. Hold and drag to beat their time.","arcade/Lantern.html",lantern],
 ["fair/oneseed","One Seed","Cut the wedding cake. Help the ants cross the gap.","arcade/One-Seed.html",oneseed],
 ["fair/thirtythird","The Thirty-Third","Hold to raise the choir. Release as the guard turns.","fair/The-Thirty-Third.html",thirtythird],
 ["fair/tea","A Thousand Years of Tea","Trace a seam in the bowl. Fire it and follow the water.","arcade/Tea.html",tea],
 ["fair/warmhands","Warm Hands","Rub the frost off the glowing mitten.","arcade/Warm-Hands.html",warmhands],
 ["fair/reddress","Red Dress","Aim the ruby to put out the guards’ lights.","arcade/Red-Dress.html",reddress],
 ["fair/onetake","One More Take","Launch the bike. Catch your own jump with the truck.","arcade/One-More-Take.html",onetake],
 ["fair/moon","Moon on a String","Pull the red cord until the moon touches the star.","fair/Moon.html",moon],
 ["fair/pileup","The Pileup","Set the tilt and drop a car to make a ramp.","fair/The-Pileup.html",pileup],
 ["fair/tincircus","Tin Circus","Choose a speed. Jump from the roof onto the drum.","fair/Tin-Circus.html",tincircus],
 ["fair/fetch","One Brick Short","Catch the dog midair. Slide up and release to jump.","arcade/Fetch.html",fetch],
 ["fair/understudy","Understudy","Tap once to spring the net under the falling actor.","arcade/Understudy.html",understudy],
 ["fair/sunseed","Sunseed","Drag back and release to roll Pip home.","arcade/Sunseed.html",sunseed],
 ["homebound","Homebound","Catch the red scarf. Pick a gate for Bao.","homebound/",homebound],
 ["soundings","Soundings","Throw the ball. Change the wall and see how Bao lands.","soundings/",soundings],
 ["coast","Low Water · Coast","Save a lit bell ticket for Soundings.","arcade/Low-Water.html",lowwater],
 ["breach","Breach","Ride the mountain clouds.","https://chimericlabs.xyz/demos/breach/",breach]
].map(([id,title,hint,path,art])=>({id,title,hint,url:new URL(path,'https://chimericlabs.xyz/games/play/').href,art}))
