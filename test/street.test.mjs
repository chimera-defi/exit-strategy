import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn,execFileSync} from 'node:child_process'
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const chrome=process.env.CHROME||'/usr/bin/google-chrome'
const root=fileURLToPath(new URL('..',import.meta.url))
const sleep=ms=>new Promise(r=>setTimeout(r,ms))

// The built page in headless Chrome, driven with real mouse clicks over CDP.
async function open(){
 execFileSync(process.execPath,['scripts/build.mjs'],{cwd:root,stdio:'ignore'})
 const profile=mkdtempSync(join(tmpdir(),'street-'))
 const child=spawn(chrome,['--headless=new','--remote-debugging-port=0','--user-data-dir='+profile,'--no-first-run','--enable-unsafe-swiftshader','--use-angle=swiftshader','--window-size=1280,800','about:blank'],{stdio:'ignore'})
 const gone=new Promise(r=>child.once('exit',r))
 const stop=async()=>{child.kill();await gone;rmSync(profile,{recursive:true,force:true,maxRetries:5})}
 try{
  const portFile=join(profile,'DevToolsActivePort')
  while(!existsSync(portFile)||!readFileSync(portFile,'utf8').includes('\n'))await sleep(100)
  const port=readFileSync(portFile,'utf8').split('\n')[0]
  const tab=await (await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'})).json()
  const ws=new WebSocket(tab.webSocketDebuggerUrl)
  await new Promise(r=>ws.onopen=r)
  let seq=0
  const waiting=new Map()
  ws.onmessage=({data})=>{const m=JSON.parse(data);waiting.get(m.id)?.(m.result);waiting.delete(m.id)}
  const send=(method,params={})=>new Promise(r=>{waiting.set(++seq,r);ws.send(JSON.stringify({id:seq,method,params}))})
  const read=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true})).result.value
  const until=async expression=>{
   for(let i=0;i<600;i++){if(await read(expression))return;await sleep(100)}
   assert.fail('never true: '+expression)
  }
  const click=async id=>{
   const {x,y}=await read("(()=>{const r=document.getElementById('"+id+"').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()")
   for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1})
  }
  await send('Page.enable')
  await send('Page.navigate',{url:'file://'+join(root,'dist/index.html')})
  await until("document.body?.dataset.state==='menu'")
  return {read,until,click,stop}
 }catch(e){await stop();throw e}
}

test('the street opens first, Menu and Back return to it, and Play goes straight into the race',{skip:!existsSync(chrome)&&'needs Chrome',timeout:600000},async()=>{
 const page=await open()
 try{
  const dialog="document.getElementById('manifest').open"
  assert.equal(await page.read(dialog),false)
  await page.click('hold')
  await page.until(dialog)
  assert.equal(await page.read("document.getElementById('closePassport').textContent"),'Back')
  await page.click('closePassport')
  await page.until('!'+dialog)
  assert.equal(await page.read('document.body.dataset.state'),'menu')
  await page.click('streetGo')
  await page.until("document.body.dataset.state==='race'")
  assert.equal(await page.read(dialog),false)
 }finally{await page.stop()}
})
