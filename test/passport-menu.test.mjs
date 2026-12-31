import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'

const bundle=await build({entryPoints:[new URL('../src/windows.js',import.meta.url).pathname],bundle:true,format:'esm',platform:'node',write:false,loader:{'.webp':'dataurl'}})
const {ticketRack}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'))

class Node{
 constructor(tag){
  this.tagName=tag.toUpperCase()
  this.children=[]
  this.dataset={}
  this.attrs={}
  this.hidden=false
  this.textContent=''
  this.onclick=null
  this.onerror=null
  this.src=''
  this.style={setProperty:(k,v)=>{this.style[k]=v}}
  const classes=new Set()
  this.classList={
   add:c=>classes.add(c),
   remove:c=>classes.delete(c),
   contains:c=>classes.has(c),
   toggle:(c,on)=>{const next=on!==undefined?on:!classes.has(c);next?classes.add(c):classes.delete(c);return next}
  }
 }
 setAttribute(k,v){this.attrs[k]=String(v)}
 removeAttribute(k){delete this.attrs[k]}
 getAttribute(k){return this.attrs[k]}
 append(...nodes){for(const n of nodes){this.children.push(n);n.parentNode=this}}
 replaceChildren(...nodes){for(const n of this.children)n.parentNode=null;this.children=[];this.append(...nodes)}
 get firstElementChild(){return this.children[0]??null}
 focus(){}
 getBoundingClientRect(){return {bottom:0,top:0}}
 scrollIntoView(){}
}

const entries=[
 {id:'ride/run',title:'Ferry run',hint:'Grab three cofounders.',section:'Races',art:'ride/run'},
 {id:'ride/takeover',title:'Race Marlowe',hint:'Poach hires.',section:'Races',art:'ride/takeover'},
 {id:'sf',title:'Free ride',hint:'Roam the city.',section:'Explore',art:'sf'},
 {id:'menu/tickets',title:'Tickets',hint:'Browse every ticket.',section:'Explore',art:'menu/tickets'}
]
const catalogue=[
 {id:'sf',title:'San Francisco',hint:'Return to your chair.',group:'The Bay'},
 {id:'ride/run',title:'Exit Strategy',hint:'Grab three cofounders in 60 seconds.',group:'San Francisco'},
 {id:'ride/takeover',title:'Hostile Takeover',hint:'Steal hires off a rival.',group:'San Francisco'}
]

function mount(){
 const nodes={}
 for(const id of ['rack','ferryBook','manifest','tickets','stampBook','tabHome','tabChart','tabTickets','anywhere','unseen','atDock','surprise','allSeen','instant','boardAt'])nodes[id]=new Node(id==='tickets'?'div':'button')
 nodes.stubArt=new Node('button')
 nodes.stubArt.append(new Node('img'))
 const document={
  getElementById:id=>nodes[id]??(nodes[id]=new Node('div')),
  createElement:tag=>new Node(tag)
 }
 globalThis.document=document
 const started=[],picked=[],views=[]
 const fallbacks={sf:'fallback:sf', 'ride/run':'fallback:run', 'ride/takeover':'fallback:takeover', 'menu/tickets':'fallback:tickets'}
 const rack=ticketRack({
  catalogue,entries,
  visits:['city','ride/takeover'],
  image:id=>id==='ride/run'?'primary:run':id==='ride/takeover'?'broken:takeover':'',
  fallback:id=>fallbacks[id]??'',
  door:id=>({color:id==='sf'?'#111':'#222'}),
  pick:id=>picked.push(id),
  start:id=>started.push(id),
  switchView:view=>views.push(view)
 })
 return {rack,nodes,document,started,picked,views}
}

const buttons=el=>el.children.filter(n=>n.tagName==='BUTTON')
const headings=el=>el.children.filter(n=>n.tagName==='H3')
const byStop=(el,id)=>buttons(el).find(b=>b.dataset.stop===id)

test('home to a ticket filter and back keeps pooled buttons, canonical names and home headings',()=>{
 const {rack,nodes,started,picked,views}=mount()

 rack.home()
 const cards=nodes.tickets
 assert.equal(nodes.manifest.dataset.view,'home')
 assert.deepEqual(headings(cards).map(h=>h.textContent),['Races','Explore'])
 assert.deepEqual(buttons(cards).map(b=>b.dataset.stop),entries.map(e=>e.id))
 assert.equal(new Set(buttons(cards)).size,entries.length)
 for(const b of buttons(cards))assert.equal(b.hidden,false)
 assert.deepEqual(headings(cards).map(h=>h.className),['sectionTitle','sectionTitle'])

 const homeRun=byStop(cards,'ride/run')
 const homeTakeover=byStop(cards,'ride/takeover')
 const homeSf=byStop(cards,'sf')
 const homeMenu=byStop(cards,'menu/tickets')
 assert.equal(homeRun.children.find(n=>n.tagName==='SPAN').textContent,'Ferry run')
 assert.equal(homeRun.children.find(n=>n.tagName==='SMALL').textContent,'01')
 assert.equal(homeSf.children.find(n=>n.tagName==='SPAN').textContent,'Free ride')
 assert.equal(homeSf.children.find(n=>n.tagName==='SMALL').textContent,'✓  03')
 assert.equal(homeSf.children.find(n=>n.tagName==='SMALL').classList.contains('checked'),true)
 assert.equal(homeTakeover.children.find(n=>n.tagName==='SMALL').textContent,'✓  02')
 assert.equal(homeTakeover.getAttribute('aria-label'),'Race Marlowe, visited. Poach hires.')
 assert.equal(homeRun.getAttribute('aria-label'),'Ferry run. Grab three cofounders.')
 assert.equal(homeRun.children.find(n=>n.tagName==='P').hidden,false)
 assert.equal(homeMenu.children.find(n=>n.tagName==='P').hidden,false)
 assert.equal(homeRun.dataset.section,'Races')
 assert.equal(homeRun.title,undefined)
 homeRun.onclick()
 assert.deepEqual(started,['ride/run'])

 nodes.unseen.onclick()
 assert.equal(nodes.manifest.dataset.view,'tickets')
 assert.equal(nodes.unseen.getAttribute('aria-pressed'),'true')
 assert.equal(cards.children.length,catalogue.length)
 assert.equal(headings(cards).length,0)
 assert.equal(byStop(cards,'menu/tickets'),undefined)
 const ticketRun=byStop(cards,'ride/run')
 const ticketTakeover=byStop(cards,'ride/takeover')
 const ticketSf=byStop(cards,'sf')
 assert.equal(ticketRun,homeRun)
 assert.equal(ticketTakeover,homeTakeover)
 assert.equal(ticketSf,homeSf)
 assert.equal(ticketRun.children.find(n=>n.tagName==='SPAN').textContent,'Exit Strategy')
 assert.equal(ticketSf.children.find(n=>n.tagName==='SPAN').textContent,'San Francisco')
 assert.equal(ticketRun.hidden,false)
 assert.equal(ticketTakeover.hidden,true)
 assert.equal(ticketSf.hidden,true)
 assert.equal(ticketRun.dataset.section,undefined)
 assert.equal(ticketRun.children.find(n=>n.tagName==='P').hidden,true)
 assert.equal(ticketRun.title,'Grab three cofounders in 60 seconds.')
 assert.equal(ticketRun.getAttribute('aria-label'),'Exit Strategy')
 assert.equal(ticketTakeover.getAttribute('aria-label'),'Hostile Takeover, visited')
 assert.equal(ticketTakeover.children.find(n=>n.tagName==='SMALL').textContent,'✓  03')
 assert.equal(ticketSf.getAttribute('aria-label'),'San Francisco, visited')

 ticketRun.onclick()
 assert.deepEqual(picked,['ride/run'])
 assert.equal(nodes.manifest.dataset.view,'map')

 rack.home()
 assert.equal(nodes.manifest.dataset.view,'home')
 assert.deepEqual(headings(cards).map(h=>h.textContent),['Races','Explore'])
 assert.deepEqual(buttons(cards).map(b=>b.dataset.stop),entries.map(e=>e.id))
 assert.equal(new Set(buttons(cards)).size,entries.length)
 assert.equal(byStop(cards,'ride/run'),homeRun)
 assert.equal(byStop(cards,'menu/tickets'),homeMenu)
 for(const b of buttons(cards))assert.equal(b.hidden,false)
 assert.equal(homeRun.children.find(n=>n.tagName==='SPAN').textContent,'Ferry run')
 assert.equal(homeSf.children.find(n=>n.tagName==='SPAN').textContent,'Free ride')
 assert.equal(homeTakeover.getAttribute('aria-label'),'Race Marlowe, visited. Poach hires.')
 assert.equal(homeRun.dataset.section,'Races')
 assert.equal(homeRun.children.find(n=>n.tagName==='P').hidden,false)
 })

test('home cards use fallback art when the primary is absent or fails to load',()=>{
 const {rack,nodes}=mount()
 rack.home()
 const cards=nodes.tickets
 const sf=byStop(cards,'sf').children.find(n=>n.tagName==='IMG')
 const takeover=byStop(cards,'ride/takeover').children.find(n=>n.tagName==='IMG')
 const run=byStop(cards,'ride/run').children.find(n=>n.tagName==='IMG')
 assert.equal(sf.src,'fallback:sf')
 assert.equal(sf.dataset.art,'sf')
 assert.equal(takeover.src,'broken:takeover')
 takeover.onerror()
 assert.equal(takeover.src,'fallback:takeover')
 assert.equal(takeover.onerror,null)
 assert.equal(run.src,'primary:run')
 assert.equal(run.dataset.art,'ride/run')
})
