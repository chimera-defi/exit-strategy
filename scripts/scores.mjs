// Build the two game referees and the loopback HTTP service from the game code.
// Usage from exit-strategy: node scripts/scores.mjs ../bread-or-alive
import {build} from 'esbuild'
import {copyFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'

const bread=resolve(process.argv[2]||'../bread-or-alive')
const dir='dist/arcade'
const esm={platform:'node',format:'esm',target:'node24',bundle:true}
await build({...esm,entryPoints:['server/scores.mjs'],external:['./bread.mjs'],outfile:dir+'/server/scores.mjs'})
await build({...esm,entryPoints:[bread+'/server/bread.mjs'],outfile:dir+'/server/bread.mjs'})
mkdirSync(dir+'/dist',{recursive:true})
copyFileSync(bread+'/dist/pool.wasm',dir+'/dist/pool.wasm')
