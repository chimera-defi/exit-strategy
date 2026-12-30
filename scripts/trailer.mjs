import {readFileSync as file,writeFileSync as save,mkdirSync as mkdir} from 'node:fs'
import {build} from 'esbuild'
import {execFileSync} from 'node:child_process'
import {splice} from '../trailer/splice.mjs'

const movie=process.argv[2]||'dist/Exit-Strategy.mp4'
const game=process.argv[3]||'dist/index.html'
const out=process.env.OUT||'dist/trailer'
const edit=splice()
// Encode the rendered frames for their actual display sizes. The playable originals
// stay in stills/ for extracting their full input tapes.
const still=(name,size=224)=>'data:image/webp;base64,'+execFileSync(process.env.FFMPEG||'ffmpeg',[
 '-nostdin','-v','error','-i','trailer/stills/'+name+'.jpg','-frames:v','1',
 '-vf','scale='+size+':-2:flags=lanczos','-c:v','libwebp','-quality',size>500?'88':'81',
 '-threads','2','-f','image2pipe','-'
]).toString('base64')
const chapters=[
 ['breakout','Office break','Hire the team.'],
 ['seriesB-3571','Series B','Catch the cable car.'],
 ['demoDay-2831','Demo Day','Ring the gongs.'],
 ['ferry-4846','Last call','Land on the ferry.']
]
const cuts=chapters.map(([photo,title,task],j)=>{
 const at='0:'+String(Math.floor(edit.starts[j]/30)).padStart(2,'0')
 return '<button class="cut" id="cut'+j+'"><span class="thumb"><img alt="" src="'+still(photo,j?640:224)+'"></span>'+
 '<span><small>0'+(j+1)+' · '+at+'</small><b>'+title+'</b><span>'+task+'</span></span></button>'
})
const css=file('trailer/theater.css','utf8').replace('FONTSRC',()=>file('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-900-italic.woff2','base64'))
const ui=(await build({entryPoints:['trailer/player.js'],bundle:true,minify:true,write:false,legalComments:'inline'})).outputFiles[0].text
const page=file('trailer/player.html','utf8')
 .replace('/*THEATER*/',()=>css)
 .replace('/*PERFORMANCE*/',()=>ui)
 .replace('TIMELINE',()=>JSON.stringify(edit))
 .replace('CHAPTERS',()=>cuts.join(''))
 .replace('COVERFILE',()=>still('breakout',1440))
 .replace('</body>',()=>'<script type="text/plain" id="barlow-license">'+file('node_modules/@fontsource/barlow-condensed/LICENSE','utf8')+'</script></body>')
const media=file(movie)
mkdir(out,{recursive:true})
save(out+'/index.html',page.replace('PACKEDGAME','').replace('MOVIEFILE','Exit-Strategy.mp4'))
save(out+'/Exit-Strategy.mp4',media)
save(out+'/Take-the-Chair.html',page.replace('PACKEDGAME',()=>file(game,'base64')).replace('MOVIEFILE',()=>'data:video/mp4;base64,'+media.toString('base64')))
console.log('web + offline trailer',out,'bytes of viewer',ui.length)
