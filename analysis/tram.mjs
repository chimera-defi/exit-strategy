// Independent keyboard play test for Series B's moving cable-car landing.
// Control goes only through the public sim API: step(g, {steer, boost, brake})
// with keyboard-quantised keys, a 30 Hz poll and an actuator reaction delay.
import { step } from '../src/sim.js'
import { freshAvenue, AVENUE_TRACK, carX, FRONT, BACK, roofY } from '../src/avenue.js'
import { ground } from '../src/course.js'

const DT = 1 / 120
const LIP = 992                  // last ramp lip, from AVENUE_TRACK.ramps.at(-1)
const MID_ROOF = (FRONT + BACK) / 2
const POLL = 4                   // 30 Hz decisions, 120 Hz sim
const DEAD = 0.35
const LEAD = 0.12

const fuelModes = {
  always: { boost: () => true },
  smart: { boost: (g, next) => next === undefined || g.lead.s > 760 || g.fuel > 55 },
  clean: { boost: g => g.fuel > 50 },
  never: { boost: () => false },
}

function keySteer(target, a, dead = DEAD, lead = LEAD) {
  const err = target - (a.x + a.vx * lead)
  return err > dead ? 1 : err < -dead ? -1 : 0
}

function predictedInterceptX(g) {
  const a = g.lead
  const tLand = g.time + Math.max(0, (MID_ROOF - a.s) / Math.max(a.v, 15))
  return carX(tLand)
}

// Reference keyboard prelude: recruit the crew, then hold the lane to s=830.
// Only step inputs are used; the four fuel modes arrive at s=830 with different
// naturally earned fuel loads.
function stageAt830(modeName) {
  const g = freshAvenue()
  const boost = fuelModes[modeName].boost
  let key = { steer: 0, boost: false, brake: false }
  let tick = 0
  while (g.phase === 'run' && g.lead.s < 830) {
    if (tick % POLL === 0) {
      const a = g.lead
      const next = AVENUE_TRACK.crew.find(([, s], i) =>
        s > a.s - 1 && !g.line.some(c => c.index === i + 1))
      let aim = next && next[1] - a.s < 110 ? next[0] : AVENUE_TRACK.x0
      if (a.s > 800) aim = AVENUE_TRACK.x0
      key = { steer: keySteer(aim, a, 0.25), boost: !!boost(g, next), brake: false }
    }
    step(g, key)
    tick++
  }
  return g
}

function cloneGame(g) {
  return {
    ...g,
    lead: { ...g.lead },
    line: g.line.map(c => ({ ...c })),
    taken: new Set(g.taken),
    gaps: new Map([...g.gaps].map(([k, v]) => [k, v && typeof v === 'object' ? { ...v } : v])),
    record: [...g.record],
    events: g.events.map(e => ({ ...e })),
    objects: g.objects.map(o => ({ ...o })),
  }
}

function promptText(g) {
  const p = AVENUE_TRACK.finale(g, LIP - g.lead.s)
  return p ? { text: p[0], urgent: !!p[1] } : null
}

function runFrom830(stage, { delayMs = 0, strategy = 'intercept', boostPolicy = 'optimal', dead = DEAD } = {}) {
  const g = cloneGame(stage)
  const delayTicks = Math.round(delayMs / 1000 / DT)
  let key = { steer: 0, boost: false, brake: false }
  const queue = []
  let tick = 0
  let prevPrompt = ''
  let flickers = 0
  const prompts = []
  const seen = { save: null, boost: null, line: null, steer: null }
  let launch = null
  let land = null
  let minV = Infinity
  let maxV = -Infinity

  while (g.phase === 'run') {
    if (tick % POLL === 0) {
      const a = g.lead
      const p = promptText(g)
      const ps = p ? p.text : ''
      if (ps !== prevPrompt) {
        if (seen.save === null && ps.startsWith('Save boost')) seen.save = { t: g.time, s: a.s, x: a.x, v: a.v, fuel: g.fuel, carX: carX(g.time) }
        if (seen.line === null && ps.startsWith('Line up')) seen.line = { t: g.time, s: a.s, x: a.x, v: a.v, fuel: g.fuel, carX: carX(g.time) }
        if (seen.steer === null && ps.startsWith('Steer')) seen.steer = { t: g.time, s: a.s, x: a.x, v: a.v, fuel: g.fuel, carX: carX(g.time) }
        if (ps.startsWith('Boost now')) {
          if (seen.boost === null) seen.boost = { t: g.time, s: a.s, x: a.x, v: a.v, fuel: g.fuel, carX: carX(g.time) }
          flickers++
        }
        prompts.push({ t: +g.time.toFixed(3), s: +a.s.toFixed(1), v: +a.v.toFixed(1), fuel: +g.fuel.toFixed(1), text: ps })
        prevPrompt = ps
      }
      let target
      if (strategy === 'center') target = AVENUE_TRACK.x0
      else if (strategy === 'chase') target = carX(g.time)
      else target = predictedInterceptX(g)
      const steer = keySteer(target, a, dead)
      let boost = false
      if (boostPolicy === 'optimal') boost = (a.s >= 900 && g.fuel > 0) || !!(p && p.urgent)
      else if (boostPolicy === 'literal') boost = !!(p && p.urgent)
      else if (boostPolicy === 'always') boost = g.fuel > 0
      queue.push({ at: tick + delayTicks, key: { steer, boost, brake: false } })
    }
    while (queue.length && queue[0].at <= tick) key = queue.shift().key
    const beforeS = g.lead.s
    const beforeAir = g.lead.air
    step(g, key)
    if (beforeAir === 0 && g.lead.air > 0 && beforeS <= LIP + 1 && g.lead.s >= LIP) {
      launch = { t: g.time, s: g.lead.s, x: g.lead.x, v: g.lead.v, y: g.lead.y, fuel: g.fuel }
    }
    minV = Math.min(minV, g.lead.v)
    maxV = Math.max(maxV, g.lead.v)
    tick++
  }
  if (g.outcome === 'landed') {
    land = { t: g.time, s: g.lead.s, x: g.lead.x, v: g.lead.v, carX: carX(g.time), fuel: g.fuel }
  }
  const finalCarX = carX(g.time)
  return {
    g, prompts, flickers, seen, launch, land,
    outcome: g.outcome,
    finish: { t: g.time, s: g.lead.s, x: g.lead.x, carX: finalCarX, diff: g.lead.x - finalCarX, fuel: g.fuel },
    minV, maxV,
  }
}

function promptSummary(r) {
  const s = r.seen
  const fmt = o => o ? `s=${o.s.toFixed(1)} t=${o.t.toFixed(2)} v=${o.v.toFixed(1)} x=${o.x.toFixed(1)} car=${o.carX.toFixed(1)}` : 'never'
  return {
    save: fmt(s.save), boost: fmt(s.boost), line: fmt(s.line), steer: fmt(s.steer),
    boostFlickers: r.flickers,
  }
}

// Late correction: drive to launch with the keyboard reference, then hold the
// wrong key from launch until s=cut, then hold the corrective key toward the
// moving roof. A reduced poll/delay queue models human reaction on the switch.
function launchState() {
  const stage = stageAt830('smart')
  let key = { steer: 0, boost: false, brake: false }
  let tick = 0
  const g = stage
  while (g.phase === 'run' && !g.endRamp) {
    if (tick % POLL === 0) {
      const a = g.lead
      key = {
        steer: keySteer(predictedInterceptX(g), a),
        boost: a.s >= 900 && g.fuel > 0,
        brake: false,
      }
    }
    step(g, key)
    tick++
  }
  return g
}

function airRecovery(base, wrongDir, cutS, delayMs = 0) {
  const g = cloneGame(base)
  const delayTicks = Math.round(delayMs / 1000 / DT)
  let key = { steer: wrongDir, boost: false, brake: false }
  const queue = []
  let tick = 0
  const launchT = g.time
  let decisionT = null, decisionS = null, decisionX = null, decisionCarX = null
  let appliedT = null
  while (g.phase === 'run') {
    if (tick % POLL === 0) {
      const a = g.lead
      const correcting = a.s >= cutS
      const steer = correcting
        ? keySteer(predictedInterceptX(g), a, 0.1, 0.05)
        : wrongDir
      if (correcting && decisionT === null) {
        decisionT = g.time + DT
        decisionS = a.s
        decisionX = a.x
        decisionCarX = carX(g.time + DT)
      }
      queue.push({ at: tick + delayTicks, key: { steer, boost: g.fuel > 0, brake: false }, correcting })
    }
    while (queue.length && queue[0].at <= tick) {
      const q = queue.shift()
      key = q.key
      if (q.correcting && appliedT === null) appliedT = g.time + DT
    }
    step(g, key)
    tick++
  }
  return {
    outcome: g.outcome, t: g.time, s: g.lead.s, x: g.lead.x,
    launchT, airtime: g.time - launchT, carX: carX(g.time),
    decisionS, decisionX, decisionCarX, decisionT, appliedT,
  }
}

function lastUsefulCut(base, dir, delayMs) {
  let last = null
  for (let cut = 992; cut <= 1032; cut += 0.25) {
    const r = airRecovery(base, dir, cut, delayMs)
    if (r.outcome === 'landed') last = { cut, ...r }
  }
  return last
}

// Analytic landing check for the vertical launch at the final ramp.
function roofCrossing(v, h = (ground(LIP) + AVENUE_TRACK.ramps.at(-1).rise) - roofY()) {
  const vy = 6.6 + v * 0.041
  const gAcc = 17.9
  const t = (vy + Math.sqrt(vy * vy + 4 * (gAcc / 2) * h)) / gAcc
  return { t, s: LIP + v * t }
}
function speedForS(targetS, h) {
  let lo = 6, hi = 37
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    if (roofCrossing(mid, h).s < targetS) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

const stages = Object.fromEntries(
  Object.keys(fuelModes).map(name => {
    const g = stageAt830(name)
    return [name, g]
  })
)
const stageInfo = Object.fromEntries(
  Object.entries(stages).map(([k, g]) => [k, {
    s: +g.lead.s.toFixed(1), t: +g.time.toFixed(2), x: +g.lead.x.toFixed(1),
    v: +g.lead.v.toFixed(1), fuel: +g.fuel.toFixed(1), hires: g.line.length,
  }])
)

const delays = [0, 100, 200, 300, 400, 500]
const strategies = ['intercept', 'chase', 'center']
const sweep = {}
for (const strategy of strategies) {
  sweep[strategy] = {}
  for (const boostPolicy of ['optimal', 'literal']) {
    const rows = []
    const passes = {}
    for (const fuelMode of Object.keys(fuelModes)) {
      passes[fuelMode] = 0
      for (const delayMs of delays) {
        const r = runFrom830(stages[fuelMode], { delayMs, strategy, boostPolicy })
        if (r.outcome === 'landed') passes[fuelMode]++
        rows.push({
          fuelMode, delayMs, outcome: r.outcome, t: +r.finish.t.toFixed(2),
          s: +r.finish.s.toFixed(1), x: +r.finish.x.toFixed(1),
          carX: +r.finish.carX.toFixed(2), diff: +r.finish.diff.toFixed(2),
          fuel: +r.finish.fuel.toFixed(1),
          launchV: r.launch ? +r.launch.v.toFixed(1) : null,
        })
      }
    }
    sweep[strategy][boostPolicy] = {
      passCount: Object.values(passes).reduce((a, b) => a + b, 0),
      total: Object.keys(fuelModes).length * delays.length,
      passesByFuel: passes, rows,
    }
  }
}

const baseline = runFrom830(stages.smart, { delayMs: 0, strategy: 'intercept', boostPolicy: 'optimal' })
const literalBaseline = runFrom830(stages.smart, { delayMs: 0, strategy: 'intercept', boostPolicy: 'literal' })

const launch = launchState()
const late = {}
for (const dir of [1, -1]) {
  late[dir === 1 ? 'wrongRight' : 'wrongLeft'] = {}
  for (const delayMs of [0, 100, 200, 300]) {
    const r = lastUsefulCut(launch, dir, delayMs)
    late[dir === 1 ? 'wrongRight' : 'wrongLeft'][delayMs] = r && {
      cutS: r.cut, decisionS: +r.decisionS.toFixed(2),
      decisionT: +r.decisionT.toFixed(3), appliedT: +r.appliedT.toFixed(3),
      switchX: +r.decisionX.toFixed(2), switchCarX: +r.decisionCarX.toFixed(2),
      landingT: +r.t.toFixed(3),
      decisionBeforeLanding: +(r.t - r.decisionT).toFixed(3),
      appliedBeforeLanding: +(r.t - r.appliedT).toFixed(3),
      airtime: +r.airtime.toFixed(3),
      x: +r.x.toFixed(2), carX: +r.carX.toFixed(2),
    }
  }
}

const h = (ground(LIP) + AVENUE_TRACK.ramps.at(-1).rise) - roofY()
const math = {
  dropToRoof: +h.toFixed(3),
  minSpeedFront: +speedForS(FRONT, h).toFixed(2),
  speedMidRoof: +speedForS(MID_ROOF, h).toFixed(2),
  minSpeedBack: +speedForS(BACK, h).toFixed(2),
  promptBoostSpeed: 26,
  promptBoostMph: +(26 * 2.23694).toFixed(0),
  roofAtMinFront: +roofCrossing(speedForS(FRONT, h), h).s.toFixed(2),
  roofAtPrompt26: +roofCrossing(26, h).s.toFixed(2),
}

const out = {
  constants: { LIP, FRONT, BACK, REACH: 4.9, roofY: +roofY().toFixed(3), carAmplitude: 4.1 },
  stageInfo,
  math,
  baseline: {
    outcome: baseline.outcome,
    prompts: promptSummary(baseline),
    launch: baseline.launch && { t: +baseline.launch.t.toFixed(3), s: +baseline.launch.s.toFixed(2), x: +baseline.launch.x.toFixed(2), v: +baseline.launch.v.toFixed(2), fuel: +baseline.launch.fuel.toFixed(1) },
    land: baseline.land && { t: +baseline.land.t.toFixed(3), s: +baseline.land.s.toFixed(2), x: +baseline.land.x.toFixed(2), carX: +baseline.land.carX.toFixed(2) },
    promptTimeline: baseline.prompts,
  },
  literalPrompt: {
    outcome: literalBaseline.outcome,
    finish: literalBaseline.finish,
    launch: literalBaseline.launch,
    prompts: promptSummary(literalBaseline),
  },
  sweep,
  late,
  literalByFuel: Object.fromEntries(Object.keys(fuelModes).map(fm => {
    const r = runFrom830(stages[fm], { delayMs: 0, strategy: 'intercept', boostPolicy: 'literal' })
    return [fm, { outcome: r.outcome, launchV: r.launch ? +r.launch.v.toFixed(1) : null, finishS: +r.finish.s.toFixed(1), flickers: r.flickers }]
  })),
}

console.log(JSON.stringify(out, null, 2))
