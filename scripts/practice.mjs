import {mkdirSync,readFileSync as file,writeFileSync as save} from 'node:fs'
import {build} from 'esbuild'
import {runAgain} from '../src/takeTwo.js'
import {imprint,filmStrip} from '../src/negative.js'
import {lens,start,record} from '../practice/turn.js'

const out='dist/fifth-chair'
mkdirSync(out,{recursive:true})
const race=runAgain('D',record())
const bend=runAgain('D',race.record.slice(0,start))
const photo=imprint(file('practice/strike.jpg'),filmStrip(bend,race,true),lens)
save(out+'/All-Eight.jpg',photo)

const read=name=>file(name,'utf8')
const font=file('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-900-italic.woff2','base64')
const notices=['three','@fontsource/barlow-condensed','mediabunny'].map(m=>m+'\n'+read('node_modules/'+m+'/LICENSE')).join('\n')+'\nMediabunny 1.66.8 © Vanilagy. Corresponding source (MPL-2.0) at https://registry.npmjs.org/mediabunny/-/mediabunny-1.66.8.tgz'
const bundle=await build({
 entryPoints:['practice/shot.js'],bundle:true,format:'iife',write:false,
 minify:true,target:['chrome113','firefox115','safari16.4'],
 loader:{'.webp':'dataurl','.jpg':'dataurl','.hdr':'binary','.mp3':'binary'}
})
const code=bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
let template=read('practice/index.html')
for(const name of ['jo','chip','bee']){
 const portrait=file('practice/cast/'+name+'.webp','base64')
 template=template.replace(name.toUpperCase()+'-PICTURE',()=>'data:image/webp;base64,'+portrait)
}
const page=template
 .replace('FONT-HERE',()=>font)
 .replace('SCRIPT-HERE',()=>code)
 .replace('</body>',()=>'<!--\n'+notices.replaceAll('--','- -')+'-->\n</body>')
const web=page.replaceAll('PHOTO','All-Eight.jpg')
save(out+'/index.html',web)
const single=page.replace('src="PHOTO"',()=>'src="data:image/jpeg;base64,'+Buffer.from(photo).toString('base64')+'"')
 .replaceAll('href="PHOTO"','href="All-Eight.jpg"')
 .replace('</body>',`<script>for(const a of document.querySelectorAll('a[download]'))a.href=document.querySelector('#poster img').src</script></body>`)
save(out+'/The-Fifth-Chair.html',single)
console.log(out,'web',Buffer.byteLength(web),'photo',photo.length,'offline',Buffer.byteLength(single))
