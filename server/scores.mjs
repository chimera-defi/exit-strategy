import http from 'node:http'
import {createHash} from 'node:crypto'
import {mkdirSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {homedir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {DatabaseSync} from 'node:sqlite'
import {judgeExit} from './exit.mjs'

const LIMIT=24*1024
const ORIGIN='https://chimericlabs.xyz'
const ROUTES={
 exit:new Set(['F','D','B','P']),
 bread:new Set(['R'])
}

function dbFile(){
 return process.env.SCORES_DB||join(homedir(),'.local','state','game-scores','scores.sqlite')
}

export function openDatabase(file=dbFile()){
 if(file!==':memory:')mkdirSync(dirname(file),{recursive:true})
 const db=new DatabaseSync(file)
 db.exec(`
  CREATE TABLE IF NOT EXISTS scores (
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   game TEXT NOT NULL,
   course TEXT NOT NULL,
   name TEXT NOT NULL,
   score NUMERIC NOT NULL,
   replay TEXT NOT NULL,
   seq INTEGER NOT NULL,
   UNIQUE(game,course,name)
  );
  CREATE TABLE IF NOT EXISTS claims (
   game TEXT NOT NULL,
   course TEXT NOT NULL,
   replay TEXT NOT NULL,
   name TEXT NOT NULL,
   PRIMARY KEY(game,course,replay)
  );
  CREATE INDEX IF NOT EXISTS scores_board ON scores(game,course,score DESC,seq ASC);
 `)
 return db
}

function validBoard(game,course){
 return typeof game==='string'&&typeof course==='string'&&
  Object.hasOwn(ROUTES,game)&&ROUTES[game].has(course)
}

let breadModule
async function judgeBread(replay){
 breadModule??=await import('./bread.mjs')
 const score=breadModule.judgeBread(replay)
 if(typeof score!=='number'||!Number.isFinite(score)||score<0)throw new Error('Invalid bread score')
 return score
}

async function scoreFor(game,course,replay){
 if(typeof replay!=='string'||!replay.length)throw new Error('Replay must be a string')
 if(game==='exit')return judgeExit(course,replay)
 if(!replay.startsWith('BR1-'))throw new Error('Invalid replay')
 return judgeBread(replay)
}

function readJson(req){
 return new Promise((resolve,reject)=>{
  const declared=Number(req.headers['content-length'])
  if(Number.isFinite(declared)&&declared>LIMIT){
   reject(Object.assign(new Error('Request body too large'),{status:413}))
   req.resume()
   return
  }
  const chunks=[]
  let size=0,done=false
  const finish=(fn,value)=>{
   if(done)return
   done=true
   fn(value)
  }
  req.on('data',chunk=>{
   if(done)return
   size+=chunk.length
   if(size>LIMIT){
    req.resume()
    finish(reject,Object.assign(new Error('Request body too large'),{status:413}))
   }else chunks.push(chunk)
  })
  req.on('end',()=>{
   if(done)return
   try{
    const body=JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if(!body||typeof body!=='object'||Array.isArray(body))throw new Error('Body must be an object')
    finish(resolve,body)
   }catch(err){
    const status=err.status||400
    finish(reject,Object.assign(new Error(status===400?'Invalid JSON':err.message),{status}))
   }
  })
  req.on('error',err=>finish(reject,err))
 })
}

function board(db,game,course){
 const rows=db.prepare(`SELECT id,name,score,replay FROM scores
  WHERE game=? AND course=? ORDER BY score DESC, seq ASC LIMIT 10`).all(game,course)
 return rows.map((row,index)=>({
  rank:index+1,
  name:row.name,
  score:row.score,
  id:row.id,
  replay:row.replay
 }))
}

function savedEntry(db,game,course,name){
 const row=db.prepare(`SELECT s.id,s.name,s.score,s.seq,
  1+(SELECT COUNT(*) FROM scores x WHERE x.game=s.game AND x.course=s.course AND
   (x.score>s.score OR (x.score=s.score AND x.seq<s.seq))) AS rank
  FROM scores s WHERE s.game=? AND s.course=? AND s.name=?`).get(game,course,name)
 if(!row)return null
 return {
  rank:Number(row.rank),
  name:row.name,
  score:row.score,
  id:row.id
 }
}

function saveScore(db,game,course,name,replay,score){
 db.exec('BEGIN IMMEDIATE')
 try{
  // Keep the full tape of each best, and a compact claim for older runs.
  const key=createHash('sha256').update(replay).digest('hex')
  const claim=db.prepare('SELECT name FROM claims WHERE game=? AND course=? AND replay=?')
   .get(game,course,key)
  if(claim){
   if(claim.name!==name)throw Object.assign(new Error('Replay was already claimed by another name'),{status:409})
   db.exec('COMMIT')
   return savedEntry(db,game,course,name)
  }
  db.prepare('INSERT INTO claims(game,course,replay,name) VALUES(?,?,?,?)')
   .run(game,course,key,name)
  const best=db.prepare('SELECT score,seq FROM scores WHERE game=? AND course=? AND name=?')
   .get(game,course,name)
  if(!best||score>best.score){
   const seq=Number(db.prepare('SELECT COALESCE(MAX(seq),0)+1 AS seq FROM scores').get().seq)
   if(best){
    db.prepare('UPDATE scores SET score=?,replay=?,seq=? WHERE game=? AND course=? AND name=?')
     .run(score,replay,seq,game,course,name)
   }else{
    db.prepare('INSERT INTO scores(game,course,name,score,replay,seq) VALUES(?,?,?,?,?,?)')
     .run(game,course,name,score,replay,seq)
   }
  }
  const entry=savedEntry(db,game,course,name)
  db.exec('COMMIT')
  return entry
 }catch(err){
  try{db.exec('ROLLBACK')}catch{}
  throw err
 }
}

export function createScoresServer({file}={}){
 const db=openDatabase(file)
 const json=(res,status,body,extra={})=>{
  const text=JSON.stringify(body)
  res.writeHead(status,{
   'Content-Type':'application/json; charset=utf-8',
   'Cache-Control':'no-store',
   'Content-Length':Buffer.byteLength(text),
   'Access-Control-Allow-Origin':ORIGIN,
   ...extra
  })
  res.end(text)
 }
 const cors={
  'Access-Control-Allow-Origin':ORIGIN,
  'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers':'Content-Type'
 }
 const server=http.createServer(async(req,res)=>{
  const url=URL.parse(req.url,'http://localhost')
  if(!url)return json(res,400,{error:'Invalid URL'})
  const path=url.pathname.replace(/\/+$/,'')||'/'
  if(path!=='/games/scores/v1'&&path!=='/'){
   return json(res,404,{error:'Not found'})
  }
  if(req.method==='OPTIONS'){
   res.writeHead(204,cors)
   return res.end()
  }
  if(req.method==='GET'){
   const game=url.searchParams.get('game')||''
   const course=url.searchParams.get('course')||''
   if(!validBoard(game,course))return json(res,400,{error:'Unknown game or course'})
   return json(res,200,{rows:board(db,game,course)})
  }
  if(req.method!=='POST')return json(res,405,{error:'Method not allowed'})
  try{
   const body=await readJson(req)
   let {game,course,name,replay}=body
   if(!validBoard(game,course))return json(res,400,{error:'Unknown game or course'})
   if(typeof name!=='string'||!/^[A-Z]{3}$/.test(name))return json(res,400,{error:'Name must be three uppercase initials'})
   let score
   try{
    score=await scoreFor(game,course,replay)
   }catch(err){
    return json(res,400,{error:err?.message||'Invalid replay'})
   }
   let entry
   try{
    entry=saveScore(db,game,course,name,replay,score)
   }catch(err){
    return json(res,err.status||500,{error:err.status?err.message:'Could not save score'})
   }
   return json(res,200,{entry,rows:board(db,game,course)})
  }catch(err){
   return json(res,err.status||400,{error:err?.message||'Bad request'})
  }
 })
 server.on('close',()=>db.close())
 return server
}

const entry=process.argv[1]&&pathToFileURL(process.argv[1]).href
if(import.meta.url===entry){
 const server=createScoresServer()
 server.listen(8790,'127.0.0.1',()=>console.log('scores listening on 127.0.0.1:8790'))
}
