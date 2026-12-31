import {build} from 'esbuild'
import {cartridge} from '../src/cartridge.js'
import {challenge} from '../src/reel.js'
import {lastRide,stuntRun} from '../src/stunt.js'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'

const dev=process.argv.includes('--dev')
const read=path=>readFileSync(path,'utf8')
const font=readFileSync('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-900-italic.woff2','base64')
const art=readFileSync('art/pip.webp','base64')
const styles=read('src/ui.css').replace('FONT_CONTENT',()=>font)+read('src/boarding.css')+read('src/watch.css')+read('src/handoff.css')+read('src/chatter.css')+read('src/booth.css')+read('src/listing.css')+read('src/menu.css')
const notices=['three','@fontsource/barlow-condensed','mediabunny'].map(m=>m+'\n'+read('node_modules/'+m+'/LICENSE')).join('\n')+'\nMediabunny 1.66.8 © Vanilagy. Corresponding source (MPL-2.0) at https://registry.npmjs.org/mediabunny/-/mediabunny-1.66.8.tgz'
const layout=read('src/screen.html')+'\n<!--\n'+notices.replaceAll('--','- -')+'-->\n'
// Bundle only the tape and final value. Rehearsing the five-hire run
// on the player's device used to drive the entire course two extra times.
const lead=stuntRun('new')
const house=JSON.stringify({code:lead.code,score:lead.score})
const bundle=await build({
 entryPoints:['src/main.js'],bundle:true,format:'iife',write:false,
 define:{__FERRY_PACER__:house,__LAYOUT__:JSON.stringify(layout),__DEVELOPMENT__:String(dev)},minify:!dev,target:['chrome113','firefox115','safari16.4'],
 loader:{'.webp':'dataurl','.jpg':'dataurl','.hdr':'binary','.mp3':'binary'}
})
const code="/*! Exit Strategy • Studio */"+bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+"/*! End studio */"
const short=process.argv.includes('--last-ride')
const invite=short?lastRide():process.argv.includes('--invite')?process.argv[process.argv.indexOf('--invite')+1]:''
if(invite&&challenge(invite)?.join==null)throw new Error('Expected a complete ES2, ES6 or ES9 invitation')
const page=cartridge(layout,art,styles,code,invite)
mkdirSync('dist',{recursive:true})
const name=short?'dist/Five-Seconds.html':invite?'dist/Save-The-Company.html':dev?'dist/studio.html':'dist/index.html'
writeFileSync(name,page)
console.log(name+'  ·  '+(Buffer.byteLength(page)/1e6).toFixed(2)+' MB')
