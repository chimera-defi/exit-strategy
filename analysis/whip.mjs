// Standalone Demo Day practice driver. It only presses the four keys a human
// can press (ArrowLeft, ArrowRight, ArrowUp, ArrowDown), observes the visible
// state of the existing engine, and waits for a reaction time before each key
// change. No game code or course tape is changed or replayed as a script.
import {decode, step} from '../src/sim.js'
import {DEMO_TRACK as T, GONG, QUOTA, freshDemo, gongX} from '../src/demoday.js'

export const KEYS = Object.freeze(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'])

// Same mapping as src/input.js for non-split keyboard play.
export function keysToInput(keys) {
  return {
    steer: (+keys.has('ArrowRight')) - (+keys.has('ArrowLeft')),
    boost: keys.has('ArrowUp'),
    brake: keys.has('ArrowDown'),
  }
}

// Cue times fitted to the alternating gongs. A cue fires when time-to-gong
// (distance / speed) drops below the lead; this makes the metre thresholds
// scale with speed instead of being a fixed script.
export const FIT = Object.freeze({
  reactionMs: 120,
  hz: 10,
  turnLead: 1.05,
  driftLead: 0.8,
  releaseLead: 0.4,
  aimOff: 7.6,
  pickupLook: 80,
  gongSwitch: 10,
  dead: 0.35,
  finalLook: 0.45,
  jitterS: 0,
  aimJitterM: 0,
  delayJitterMs: 0,
})

// A noisy human: run-to-run reaction scatter, per-gong timing scatter and
// lateral aiming scatter. Seeded so every run is reproducible.
export const IMPERFECT = Object.freeze({
  jitterS: 0.3,
  aimJitterM: 1.5,
  delayJitterMs: 80,
})

function mulberry(a) {
  let t = a + 0x6d2b79f5
  const f = () => {
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  f.n = () => f() * 2 - 1
  return f
}

export function simulate(options = {}) {
  const o = { ...FIT, ...(options.imperfect ? IMPERFECT : {}), ...options }
  const g = freshDemo()
  const rnd = mulberry(o.seed || 1)
  const reaction = Math.max(0, (o.reactionMs + (o.delayJitterMs ? rnd.n() * o.delayJitterMs : 0)) / 1000)
  const perGong = {}
  const pert = id => {
    if (!(id in perGong)) perGong[id] = { t: rnd.n() * o.jitterS, r: rnd.n() * o.jitterS, a: rnd.n() * o.aimJitterM }
    return perGong[id]
  }
  let keys = new Set()
  let pending = []
  let nextDecision = 0
  let prevKeys = ''
  let prevVis = null
  let vxGong = 0
  const log = []
  const samples = {}

  while (g.phase === 'run') {
    if (g.time >= nextDecision - 1e-9) {
      nextDecision += 1 / o.hz
      const a = g.lead
      const x0 = T.x0
      const next = T.crew.find(([, s], i) => s > a.s - 1 && !g.line.some(c => c.index === i + 1))
      const gong = g.objects.find(q => q.kind === 'gong' && !g.taken.has(q.id) && q.s > a.s - 4)
      let aim = x0
      let brake = false
      let forceSteer = 0
      let target = null

      const visX = gongX(g.time)
      if (prevVis) {
        const dtVis = g.time - prevVis.t
        if (dtVis > 0) vxGong = (visX - prevVis.x) / dtVis
      }
      prevVis = { t: g.time, x: visX }

      if (a.s > 880) {
        aim = visX + vxGong * o.finalLook
      } else {
        const closeCrew = next && next[1] - a.s < o.pickupLook ? next : null
        if (closeCrew) aim = closeCrew[0]
        if (gong && g.line.length && !(closeCrew && closeCrew[1] < gong.s - o.gongSwitch)) {
          const ttg = (gong.s - a.s) / Math.max(a.v, 8)
          const p = pert(gong.id)
          const side = Math.sign(gong.x - x0)
          target = { id: gong.id, side, gongS: gong.s, ttg }
          if (ttg <= o.turnLead) aim = x0 + side * (o.aimOff + p.a)
          if (o.strategy === 'hug') {
            brake = false
          } else if (o.strategy === 'away') {
            if (ttg <= o.driftLead + p.t) brake = true
            if (ttg <= o.releaseLead + p.r) brake = false
            if (ttg <= o.turnLead) aim = x0 - side * (o.aimOff + p.a)
          } else if (o.strategy === 'late') {
            if (ttg <= o.driftLead + p.t) brake = true
          } else {
            if (ttg <= o.driftLead + p.t) brake = true
            if (ttg <= o.releaseLead + p.r) brake = false
          }
          if (brake) forceSteer = Math.sign(aim - x0) || side
          target.turnCue = ttg <= o.turnLead
          target.driftCue = brake
          target.releaseCue = ttg <= o.releaseLead && !brake
        }
      }

      const grip = brake ? 4.7 : 7.8
      const pred = a.x + a.vx * (1 / grip + reaction)
      const err = aim - pred
      let steer = 0
      if (forceSteer) steer = forceSteer
      else if (err > o.dead) steer = 1
      else if (err < -o.dead) steer = -1

      const desired = new Set()
      if (steer > 0) desired.add('ArrowRight')
      else if (steer < 0) desired.add('ArrowLeft')
      if (brake) desired.add('ArrowDown')
      if (!brake) desired.add('ArrowUp')
      const ds = [...desired].sort().join(',')
      if (ds !== prevKeys) {
        log.push({ t: +g.time.toFixed(3), keys: ds })
        prevKeys = ds
      }
      pending.push({ at: g.time + reaction, keys: desired, target })
    }

    while (pending.length && pending[0].at <= g.time + 1e-9) {
      const p = pending.shift()
      const old = keys
      keys = p.keys
      if (p.target) {
        const { id, side, gongS } = p.target
        const s = samples[id] || (samples[id] = { side, gongS })
        const sideKey = side > 0 ? 'ArrowRight' : 'ArrowLeft'
        const at = { d: +(gongS - g.lead.s).toFixed(2), v: +g.lead.v.toFixed(2), t: +g.time.toFixed(3) }
        if (!s.turn && p.target.turnCue && keys.has(sideKey)) s.turn = at
        if (!s.drift && p.target.driftCue && keys.has('ArrowDown')) s.drift = at
        if (s.drift && p.target.releaseCue && old.has('ArrowDown') && !keys.has('ArrowDown')) s.release = at
      }
    }
    step(g, keysToInput(keys))
  }

  return {
    outcome: g.outcome,
    landed: g.outcome === 'landed',
    gongs: g.gongs,
    line: g.line.length,
    time: g.time,
    score: g.score,
    fuel: g.fuel,
    record: g.record,
    log,
    samples,
  }
}

// Replay the exact 120 Hz encoded input record through the existing engine.
export function replayRecord(record) {
  const g = freshDemo()
  for (const code of record) step(g, decode(code))
  return g
}

export function runSuite({ runs = 40, hz = 10, reactionMs = 120, imperfect = true, ...rest } = {}) {
  let wins = 0
  const outcomes = {}
  let gongs = 0
  let lines = 0
  let times = 0
  let full = 0
  for (let seed = 1; seed <= runs; seed++) {
    const r = simulate({ ...rest, seed, hz, reactionMs, imperfect })
    if (r.landed) wins++
    outcomes[r.outcome] = (outcomes[r.outcome] || 0) + 1
    gongs += r.gongs
    if (r.gongs >= 8) full++
    lines += r.line
    times += r.time
  }
  return {
    runs,
    wins,
    rate: wins / runs,
    outcomes,
    avgGongs: gongs / runs,
    fullGongRuns: full,
    avgLine: lines / runs,
    avgTime: times / runs,
  }
}

export function promptDistances(speed) {
  return {
    turn: +(speed * FIT.turnLead).toFixed(1),
    drift: +(speed * FIT.driftLead).toFixed(1),
    release: +(speed * FIT.releaseLead).toFixed(1),
  }
}

export function measureAdvice() {
  const runs = []
  for (let seed = 1; seed <= 12; seed++) {
    const r = simulate({ seed, imperfect: false })
    for (const s of Object.values(r.samples)) {
      for (const stage of ['turn', 'drift', 'release']) if (s[stage]) runs.push({ stage, ...s[stage] })
    }
  }
  const out = {}
  for (const stage of ['turn', 'drift', 'release']) {
    const pts = runs.filter(p => p.stage === stage)
    const ds = pts.map(p => p.d).sort((a, b) => a - b)
    const vs = pts.map(p => p.v)
    const ratios = pts.map(p => p.d / p.v).sort((a, b) => a - b)
    const q = (arr, f) => arr[Math.floor((arr.length - 1) * f)]
    out[stage] = {
      n: pts.length,
      speed: [+Math.min(...vs).toFixed(1), +Math.max(...vs).toFixed(1)],
      distance: [+q(ds, 0).toFixed(1), +q(ds, 0.5).toFixed(1), +q(ds, 1).toFixed(1)],
      dPerV: [+q(ratios, 0).toFixed(2), +q(ratios, 0.5).toFixed(2), +q(ratios, 1).toFixed(2)],
    }
  }
  return out
}

if (process.argv[1] && process.argv[1].endsWith('whip.mjs')) {
  const idx = process.argv.indexOf('--repro')
  if (idx !== -1) {
    const seed = Number(process.argv[idx + 1] || 1)
    const hz = Number(process.argv[idx + 2] || 10)
    const r = simulate({ seed, hz, imperfect: true })
    const g = replayRecord(r.record)
    const same = g.outcome === r.outcome && g.gongs === r.gongs && g.score === r.score && g.time === r.time
    console.log(JSON.stringify({
      seed, hz,
      outcome: r.outcome, gongs: r.gongs, line: r.line, time: +r.time.toFixed(3), score: r.score,
      ticks: r.record.length, keyChanges: r.log.length,
      replay: { outcome: g.outcome, gongs: g.gongs, score: g.score, time: +g.time.toFixed(3), identical: same },
      firstKeys: r.log.slice(0, 8),
    }, null, 2))
    if (!same) process.exitCode = 1
  } else {
    const labels = {
      slingshot: 'drift toward gong, release on cue',
      hug: 'steer toward gong, never drift',
      away: 'drift away from gong',
      late: 'drift toward gong, release late',
    }
    console.log('Approach comparison (40 noisy runs each, 10 Hz, 120 ms):')
    for (const strategy of ['slingshot', 'late', 'hug', 'away']) {
      console.log(' ', strategy.padEnd(10), labels[strategy].padEnd(36), JSON.stringify(runSuite({ strategy })))
    }
    console.log('Condition matrix (slingshot, 40 noisy runs):')
    for (const [name, opt] of [
      ['10 Hz, 120 ms', { hz: 10, reactionMs: 120 }],
      ['5 Hz, 120 ms', { hz: 5, reactionMs: 120 }],
      ['10 Hz, 200 ms', { hz: 10, reactionMs: 200 }],
      ['10 Hz, clean', { hz: 10, reactionMs: 120, imperfect: false }],
    ]) console.log(' ', name.padEnd(14), JSON.stringify(runSuite(opt)))
    console.log('Fitted cue distances (metres before gong):')
    for (const [v, p] of [20, 25, 30, 35, 37].map(speed => [speed, promptDistances(speed)])) {
      console.log(' ', v + ' m/s', JSON.stringify(p))
    }
    console.log('Measured effective key-action positions in clean runs (metres, min/median/max):')
    console.log(JSON.stringify(measureAdvice(), null, 2))
    console.log('Reproducible noisy win: node analysis/whip.mjs --repro 1')
  }
}
