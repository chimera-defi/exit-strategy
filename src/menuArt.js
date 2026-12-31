import {$} from './ui.js'
import breach from '../art/menu/breach.webp'
import series from '../art/menu/series-b.webp'
import demo from '../art/menu/demo-day.webp'
import pair from '../art/menu/pair.webp'
import sail from '../art/menu/sail.webp'
import whale from '../art/menu/whale.webp'
import photo from '../art/menu/photo.webp'
import scores from '../art/menu/scores.webp'
import ghost from '../art/menu/ghost.webp'
import map from '../art/menu/map.webp'
import air from '../art/menu/air.webp'
import bell from '../art/menu/bell.webp'
import chair from '../art/menu/chair.webp'
import trailers from '../art/menu/trailers.webp'
import practice from '../art/menu/practice.webp'
import gong from '../art/menu/gong.webp'
import eight from '../art/menu/eight.webp'

const svgURL=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)

const ticketArt=svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 320">
<defs>
<radialGradient id="sky" cx="50%" cy="42%" r="72%"><stop stop-color="#17506a"/><stop offset=".55" stop-color="#0b2c42"/><stop offset="1" stop-color="#061725"/></radialGradient>
<linearGradient id="cream" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff7de"/><stop offset=".55" stop-color="#f6e3b4"/><stop offset="1" stop-color="#dcb976"/></linearGradient>
<linearGradient id="orange" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff8a3d"/><stop offset="1" stop-color="#e24712"/></linearGradient>
<linearGradient id="mint" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#9dffe0"/><stop offset="1" stop-color="#27c99a"/></linearGradient>
<linearGradient id="shade" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#03111c" stop-opacity=".55"/><stop offset="1" stop-color="#03111c" stop-opacity="0"/></linearGradient>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
<pattern id="stubDots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.5" fill="#0b2c42" opacity=".28"/></pattern>
</defs>
<rect width="600" height="320" fill="url(#sky)"/>
<circle cx="300" cy="150" r="145" fill="#103a52" opacity=".6"/>
<g fill="#fff7de">
<path d="M84 58l5 11 12 2-9 8 2 12-10-6-11 6 2-12-9-8 12-2z" opacity=".9"/>
<path d="M506 48l4 9 10 1-7 7 2 10-9-5-9 5 2-10-8-7 10-1z" fill="#ffb15c"/>
<path d="M526 232l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" opacity=".75"/>
<circle cx="68" cy="216" r="3" opacity=".7"/><circle cx="543" cy="128" r="2.5" fill="#9dffe0"/><circle cx="470" cy="284" r="2.5" opacity=".6"/><circle cx="135" cy="276" r="2" fill="#ffb15c"/>
</g>
<g transform="rotate(-13 250 165)">
<rect x="76" y="72" width="356" height="184" rx="16" fill="#03111c" opacity=".45" filter="url(#soft)"/>
<rect x="68" y="62" width="356" height="184" rx="15" fill="url(#cream)"/>
<rect x="68" y="62" width="356" height="184" rx="15" fill="url(#shade)" opacity=".25"/>
<path d="M68 78q0-16 16-16h324q16 0 16 16v28H68z" fill="url(#orange)"/>
<rect x="68" y="186" width="356" height="60" rx="0" fill="url(#mint)" opacity=".22"/>
<path d="M68 198h356v18H68z" fill="#0b2c42" opacity=".12"/>
<rect x="288" y="62" width="8" height="184" fill="#0b2c42" opacity=".16"/>
<g fill="#0b2c42"><circle cx="292" cy="82" r="5"/><circle cx="292" cy="102" r="5"/><circle cx="292" cy="122" r="5"/><circle cx="292" cy="142" r="5"/><circle cx="292" cy="162" r="5"/><circle cx="292" cy="182" r="5"/><circle cx="292" cy="202" r="5"/><circle cx="292" cy="222" r="5"/><circle cx="292" cy="238" r="3"/></g>
<rect x="92" y="156" width="168" height="72" rx="8" fill="url(#stubDots)" opacity=".7"/>
<path d="M104 198h136l-14 18h-104z" fill="#e24712" opacity=".85"/>
<path d="M104 198h136l-8 10h-124z" fill="#ffb15c"/>
<path d="M122 182h74l10-14h-22l8-12h-56l-6 12h-16z" fill="#0b2c42"/>
<rect x="142" y="160" width="16" height="10" rx="2" fill="#0b2c42"/>
<rect x="314" y="158" width="86" height="12" rx="6" fill="#0b2c42" opacity=".55"/>
<rect x="314" y="182" width="60" height="8" rx="4" fill="#0b2c42" opacity=".3"/>
<g fill="#0b2c42"><circle cx="320" cy="86" r="7"/><circle cx="342" cy="86" r="7"/><circle cx="364" cy="86" r="7"/><circle cx="386" cy="86" r="7"/></g>
</g>
<g transform="rotate(10 335 160)">
<rect x="216" y="82" width="340" height="176" rx="16" fill="#03111c" opacity=".5" filter="url(#soft)"/>
<rect x="208" y="72" width="340" height="176" rx="15" fill="url(#cream)"/>
<path d="M208 87q0-15 15-15h310q15 0 15 15v26H208z" fill="#0b2c42"/>
<path d="M208 208h340v25q0 15-15 15H223q-15 0-15-15z" fill="url(#orange)"/>
<path d="M208 86h340" stroke="#ffb15c" stroke-width="4" opacity=".6"/>
<g fill="#fff7de"><circle cx="238" cy="100" r="5"/><circle cx="258" cy="100" r="5"/><circle cx="278" cy="100" r="5"/><circle cx="298" cy="100" r="5"/></g>
<rect x="448" y="72" width="8" height="176" fill="#0b2c42" opacity=".16"/>
<g fill="#0b2c42"><circle cx="452" cy="92" r="5"/><circle cx="452" cy="112" r="5"/><circle cx="452" cy="132" r="5"/><circle cx="452" cy="152" r="5"/><circle cx="452" cy="172" r="5"/><circle cx="452" cy="192" r="5"/><circle cx="452" cy="212" r="5"/><circle cx="452" cy="232" r="3"/></g>
<circle cx="478" cy="122" r="22" fill="none" stroke="#0b2c42" stroke-width="7" opacity=".8"/>
<circle cx="478" cy="122" r="9" fill="#27c99a"/>
<circle cx="478" cy="180" r="16" fill="none" stroke="#0b2c42" stroke-width="5" opacity=".45"/>
<path d="M232 176h92l14-22h-24l10-20h-72l-8 20h-24z" fill="url(#orange)"/>
<path d="M238 176h82l6-9h-88z" fill="#0b2c42" opacity=".55"/>
<rect x="270" y="126" width="14" height="16" rx="2" fill="#0b2c42"/>
<rect x="294" y="130" width="10" height="12" rx="2" fill="#0b2c42"/>
<rect x="342" y="134" width="62" height="10" rx="5" fill="#0b2c42" opacity=".55"/>
<rect x="342" y="154" width="44" height="7" rx="3.5" fill="#0b2c42" opacity=".3"/>
<path d="M226 238h150" stroke="#fff7de" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 12" opacity=".7"/>
</g>
</svg>`)

const ghostArt=svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 320">
<defs>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#071c2b"/><stop offset=".5" stop-color="#0b2d43"/><stop offset="1" stop-color="#051520"/></linearGradient>
<linearGradient id="streak" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#7ff7ff" stop-opacity="0"/><stop offset=".22" stop-color="#8dfbff" stop-opacity=".95"/><stop offset=".7" stop-color="#3fe0f0" stop-opacity=".75"/><stop offset="1" stop-color="#3fe0f0" stop-opacity="0"/></linearGradient>
<radialGradient id="aura" cx="50%" cy="50%" r="50%"><stop stop-color="#9dfff4" stop-opacity=".75"/><stop offset="1" stop-color="#38d8e8" stop-opacity="0"/></radialGradient>
<linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f2fff8"/><stop offset=".55" stop-color="#9df5e2"/><stop offset="1" stop-color="#35c8b5" stop-opacity=".25"/></linearGradient>
<linearGradient id="helmet" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffb15c"/><stop offset="1" stop-color="#e24712"/></linearGradient>
<filter id="glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="12"/></filter>
</defs>
<rect width="600" height="320" fill="url(#night)"/>
<image href="${ghost}" x="0" y="0" width="600" height="320" preserveAspectRatio="xMidYMid slice" opacity=".82"/>
<rect width="600" height="320" fill="#041521" opacity=".22"/>
<rect x="0" y="0" width="600" height="320" fill="url(#night)" opacity=".18"/>
<g filter="url(#soft)" opacity=".85">
<path d="M40 258C170 210 320 236 566 148" fill="none" stroke="url(#streak)" stroke-width="18" stroke-linecap="round"/>
<path d="M48 286C196 252 368 264 568 188" fill="none" stroke="url(#streak)" stroke-width="9" stroke-linecap="round" opacity=".8"/>
</g>
<path d="M40 258C170 210 320 236 566 148" fill="none" stroke="#c9ffff" stroke-width="3.5" stroke-linecap="round" opacity=".95"/>
<path d="M48 286C196 252 368 264 568 188" fill="none" stroke="#8dfbff" stroke-width="2" stroke-linecap="round" opacity=".9"/>
<g opacity=".35" filter="url(#glow)">
<path d="M364 74c-26 0-43 19-43 45v44c0 11-7 15-14 18 13 9 30 9 43 2 12 9 30 9 43 2-8-3-13-9-13-19V119c0-26-16-45-42-45z" fill="#62f5e0"/>
</g>
<ellipse cx="360" cy="176" rx="78" ry="72" fill="url(#aura)" opacity=".55"/>
<g>
<path d="M362 80c-29 0-47 20-47 49v43c0 13-8 18-17 22 15 11 35 11 50 2 14 10 34 9 49 1-9-4-15-11-15-23v-45c0-29-18-49-47-49z" fill="url(#body)" opacity=".92"/>
<path d="M326 172c9 8 22 11 36 6 13 6 28 3 37-4-4 8-11 15-19 18-7-4-13-4-20 0-8-3-16-4-23-1-8-4-14-10-18-19z" fill="#7ff7ff" opacity=".65"/>
<path d="M312 104c2-24 21-40 49-40s47 16 49 40c-14-10-30-15-49-15s-35 5-49 15z" fill="url(#helmet)"/>
<path d="M312 104c1-8 4-15 9-21 11-7 24-10 40-10s29 3 40 10c5 6 8 13 9 21-13-8-29-12-49-12s-36 4-49 12z" fill="#ffd08a" opacity=".55"/>
<path d="M303 107c5-4 14-4 19 0l-2 9c-5-4-11-4-17 0z" fill="#c93b0e"/>
<path d="M303 104h133c6 0 6 9 0 9h-25l-3 8c-3 6-11 6-14 0l-4-8h-87c-6 0-6-9 0-9z" fill="#0b2c42" opacity=".72"/>
<g fill="#06283a"><ellipse cx="340" cy="126" rx="8" ry="10"/><ellipse cx="384" cy="126" rx="8" ry="10"/></g>
<g fill="#d6ffff"><circle cx="342" cy="122" r="3"/><circle cx="386" cy="122" r="3"/></g>
<path d="M348 146c8 7 20 7 28 0" fill="none" stroke="#0b2c42" stroke-width="4" stroke-linecap="round" opacity=".7"/>
<path d="M300 128l-22-8" stroke="#9dffe0" stroke-width="6" stroke-linecap="round" opacity=".7"/>
<path d="M300 150l-24 8" stroke="#9dffe0" stroke-width="6" stroke-linecap="round" opacity=".55"/>
</g>
<g fill="#c9ffff"><path d="M112 78l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" opacity=".85"/><circle cx="188" cy="58" r="3" opacity=".7"/><circle cx="500" cy="86" r="4" fill="#ffb15c"/><circle cx="536" cy="248" r="3" opacity=".7"/><circle cx="84" cy="156" r="2.5" fill="#ffb15c"/></g>
</svg>`)

export function artwork(poster,shores){
 $('breach').src=breach
 const local={'series-b':series,'demo-day':demo,pair,sail,whale,photo,scores,ghost:ghostArt,
  tickets:ticketArt,map,chair,trailers,practice,'last-gong':gong,'all-eight':eight}
 const editions=new Map(shores.map(d=>[d.id,d.art]))
 const fallback=id=>editions.get(id)??sail
 const image=id=>{
  if(id.startsWith('menu/'))return local[id.slice(5)]
  if(id==='ride/air')return air
  if(id==='ride/bell')return bell
  const source=poster(id)
  if(source.startsWith('data:image/'))return source
  return editions.get(id)||source||sail
 }
 return {image,fallback}
}
