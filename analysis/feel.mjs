// Playtest model for the three Exit Strategy levels.
// Run: node analysis/feel.mjs
//
// The physics, collisions, scoring, tracks and judges are imported unchanged
// from src/. The controller below only reads what a player can see in the
// current game state (chair pose, speed, fuel, hired chairs, visible crew and
// objects, and the current position/velocity of moving targets). It never reads
// a future simulation state. Human limits are modelled as 60 Hz input frames,
// a fixed input-lag FIFO, a decision cadence, steering gain (overshoot) and
// bounded steering noise.

import {step, idle} from '../src/sim.js'
import {freshAvenue, AVENUE_TRACK, carX, FRONT} from '../src/avenue.js'
import {freshDemo, DEMO_TRACK, GONG, gongX} from '../src/demoday.js'
import {fresh} from '../src/sim.js'
import {STEP, CREW, END, clamp, distX, ferryX} from '../src/course.js'

const DT = STEP
const DEBUG = process.argv.includes('--debug')
const FRAME = 2 // 60 Hz input frames on the 120 Hz fixed clock
const MAIN_CREW = CREW.map(([x, s], i) => ({x, s, index: i + 1}))

const LEVELS = {
  main: {
    name: 'Series A (original ferry run)',
    make: () => fresh(),
    x0: 0,
    crew: MAIN_CREW,
    finalS: END
  },
  seriesB: {
    name: 'Series B (last cable car)',
    make: () => freshAvenue(),
    x0: AVENUE_TRACK.x0,
    crew: AVENUE_TRACK.crew.map(([x, s], i) => ({x, s, index: i + 1})),
    finalS: FRONT
  },
  demoDay: {
    name: 'Demo Day (gongs)',
    make: () => freshDemo(),
    x0: DEMO_TRACK.x0,
    crew: DEMO_TRACK.crew.map(([x, s], i) => ({x, s, index: i + 1})),
    finalS: GONG
  }
}

function rng(seed) {
  let a = (seed >>> 0) || 1
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function mover(fn, time) {
  const x = fn(time)
  const vx = (x - fn(time - DT)) / DT
  return {x, vx}
}

function predict(m, timeTo, limit = 2.2) {
  return m.x + m.vx * clamp(timeTo, 0, limit)
}

// Deterministic steering wobble: slow phase drift plus a faster component.
function wobble(profile, time, phases) {
  if (!profile.noise) return 0
  const a = Math.sin(time * 2 * Math.PI * 0.42 + phases[0])
  const b = Math.sin(time * 2 * Math.PI * 0.93 + phases[1])
  return profile.noise * (0.7 * a + 0.3 * b)
}

// Compute the desired input strictly from the current observable state.
function observeInput(levelKey, g, profile, memory, phases) {
  const a = g.lead
  const x0 = LEVELS[levelKey].x0
  const crew = LEVELS[levelKey].crew
  const nextCrew = crew.find(c => c.index && c.s > a.s - 1 && !g.line.some(l => l.index === c.index))
  const look = levelKey === 'demoDay' ? Math.min(profile.lookahead, 82) : profile.lookahead
  let aim = x0
  let brake = false
  let boost = false
  let targetId = 'center'
  let gongSide = 0

  if (levelKey === 'main') {
    if (a.s > END - 18) {
      const m = mover(ferryX, g.time)
      const timeTo = Math.max(0, END + 40 - a.s) / Math.max(a.v, 18)
      aim = predict(m, timeTo)
      targetId = 'ferry'
    } else if (nextCrew && nextCrew.s - a.s < look) {
      aim = nextCrew.x
      targetId = 'crew' + nextCrew.index
    }
    const late = a.s > 1000
    const reserve = profile.reserve
    boost = late || (a.s < 950 && g.fuel > reserve && a.s > 240)
  } else if (levelKey === 'seriesB') {
    if (a.s > 930) {
      const m = mover(carX, g.time)
      const timeTo = Math.max(0, FRONT + 9 - a.s) / Math.max(a.v, 18)
      aim = predict(m, timeTo)
      targetId = 'car'
    } else if (nextCrew && nextCrew.s - a.s < look) {
      aim = nextCrew.x
      targetId = 'crew' + nextCrew.index
    }
    const save = !nextCrew || a.s > 900 || g.fuel > profile.reserve + 20
    boost = save || a.s > 930
  } else {
    const gong = g.objects.find(o => o.kind === 'gong' && !g.taken.has(o.id) && o.s > a.s - 4)
    const nearCrew = nextCrew && nextCrew.s - a.s < look
    if (a.s > 880) {
      const m = mover(gongX, g.time)
      const timeTo = Math.max(0, GONG - a.s) / Math.max(a.v, 18)
      aim = predict(m, timeTo)
      targetId = 'bigGong'
    } else {
      if (nearCrew) {
        aim = nextCrew.x
        targetId = 'crew' + nextCrew.index
      }
      const crewBeforeGong = nextCrew && nextCrew.s < gong?.s - 10
      if (gong && g.line.length && gong.s - a.s < profile.whipStart &&
          gong.s - a.s < look && !crewBeforeGong) {
        gongSide = Math.sign(gong.x - x0) || 1
        aim = x0 + gongSide * 7.6
        brake = gong.s - a.s > profile.brakeLead
        targetId = 'gong' + gong.id
      }
    }
    const save = a.s < 760 || a.s > 925 || g.fuel > profile.reserve + 20
    boost = !brake && save
    if (brake && Math.abs(a.x - aim) < 0.6 && gongSide) targetId = 'gong' + gong.id
  }

  let steer = clamp((aim - a.x) / 2.2 - a.vx / 14, -1, 1)
  if (levelKey === 'demoDay' && brake && Math.abs(steer) < 0.25 && gongSide) steer = 0.25 * gongSide
  steer *= profile.gain
  steer += wobble(profile, g.time, phases)
  steer = clamp(steer, -1, 1)

  return {input: {steer, boost: !!boost, brake: !!brake}, targetId}
}

// Return a human-readable driver profile. Ranges are sampled per trial by
// buildProfile so the win rates are over a spread of similar players.
function buildProfile(kind, trialSeed) {
  const r = rng(trialSeed * 2654435761 + 17)
  const pick = (lo, hi) => lo + (hi - lo) * r()
  if (kind === 'skilled') {
    return {
      kind,
      lagFrames: Math.round(pick(0, 1)),
      decisionFrames: 1,
      lookahead: pick(115, 140),
      gain: pick(0.96, 1.04),
      noise: pick(0, 0.018),
      reserve: pick(30, 44),
      brakeLead: pick(18, 21),
      whipStart: pick(28, 32)
    }
  }
  if (kind === 'beginner') {
    return {
      kind,
      lagFrames: Math.round(pick(3, 6)),
      decisionFrames: Math.round(pick(2, 4)),
      lookahead: pick(42, 70),
      gain: pick(0.72, 0.98),
      noise: pick(0.07, 0.16),
      reserve: pick(0, 35),
      brakeLead: pick(11, 18),
      whipStart: pick(18, 27)
    }
  }
  // Explicit fixed setting for lag/overshoot sweeps.
  return {kind: 'fixed', lagFrames: kind.lagFrames ?? 0, decisionFrames: 1,
    lookahead: 130, gain: kind.gain ?? 1, noise: kind.noise ?? 0.025,
    reserve: 36, brakeLead: 20, whipStart: 30}
}

function runTrial(levelKey, profile, trialSeed) {
  const g = LEVELS[levelKey].make()
  const phases = [rng(trialSeed * 7919 + 3)() * 6.28, rng(trialSeed * 104729 + 9)() * 6.28]
  const memory = {}
  const queue = []
  let applied = idle
  let desired = idle
  let frame = 0
  let prevSteer = 0
  let prevTarget = null
  let prevV = g.lead.v

  const m = {
    outcome: g.outcome,
    time: 0,
    firstReward: null,
    firstRewardKind: null,
    firstHire: null,
    meaningful: 0,
    events: 0,
    misses: 0,
    hits: 0,
    walls: 0,
    hitsDetail: 0,
    steerDecisions: 0,
    targetSwitches: 0,
    boostToggle: 0,
    stallTime: 0,
    longestGap: 0,
    recTimes: [],
    recOpen: null,
    recCensored: 0,
    missRecTimes: [],
    lastMiss: null,
    prevMeaningfulT: 0,
    finishS: 0,
    finishV: 0,
    gongs: 0,
    team: 0,
    gongLog: [],
    eventLog: [],
    missedAt: []
  }
  let seen = 0
  let prevBoost = false

  while (g.phase === 'run') {
    if (g.tick % FRAME === 0) {
      frame++
      if (!memory.nextDecision || frame >= memory.nextDecision) {
        const obs = observeInput(levelKey, g, profile, memory, phases)
        desired = obs.input
        if (prevTarget !== null && obs.targetId !== prevTarget) m.targetSwitches++
        prevTarget = obs.targetId
        memory.nextDecision = frame + profile.decisionFrames
      }
      queue.push(desired)
      if (queue.length > profile.lagFrames) applied = queue.shift()
      else if (profile.lagFrames > 0) applied = idle

      // Count deliberate steering inputs on the 60 Hz control frames: leaving
      // centre or changing direction once outside the deadzone.
      const s = applied.steer
      if (Math.abs(s) > 0.12 && (Math.abs(prevSteer) <= 0.12 || Math.sign(s) !== Math.sign(prevSteer))) {
        m.steerDecisions++
      }
      prevSteer = s
      if (applied.boost !== prevBoost) { m.boostToggle++; prevBoost = applied.boost }
    }

    step(g, applied)

    while (seen < g.events.length) {
      const e = g.events[seen++]
      m.events++
      if (DEBUG && levelKey === 'demoDay') m.eventLog.push([+e.t.toFixed(2), e.kind, e.part || '', +e.s.toFixed(0), +(e.x ?? 0).toFixed(1)])
      if (e.value > 0 && !m.firstReward && e.kind !== 'fuel' && e.kind !== 'land') {
        m.firstReward = e.t
        m.firstRewardKind = e.kind
      }
      if (e.kind === 'hire') {
        m.meaningful++
        if (m.firstHire === null) m.firstHire = e.t
        if (m.lastMiss !== null) { m.missRecTimes.push(e.t - m.lastMiss); m.lastMiss = null }
        if (e.t - m.prevMeaningfulT > m.longestGap) m.longestGap = e.t - m.prevMeaningfulT
        m.prevMeaningfulT = e.t
      } else if (e.kind === 'smash') {
        m.meaningful++
        if (e.part === 'gong') { m.gongs++; m.gongLog.push(+e.t.toFixed(2)) }
        if (e.t - m.prevMeaningfulT > m.longestGap) m.longestGap = e.t - m.prevMeaningfulT
        m.prevMeaningfulT = e.t
      } else if (e.kind === 'near' || e.kind === 'pivot') {
        m.meaningful++
        if (e.t - m.prevMeaningfulT > m.longestGap) m.longestGap = e.t - m.prevMeaningfulT
        m.prevMeaningfulT = e.t
      } else if (e.kind === 'hit' || e.kind === 'wall') {
        const leadHit = e.kind === 'wall' || e.actor === 0
        if (e.kind === 'hit') m.hits++; else m.walls++
        if (leadHit && !m.recOpen) {
          m.recOpen = {start: e.t, target: Math.max(14, 0.85 * prevV)}
          m.recPre = prevV
        }
      } else if (e.kind === 'miss') {
        m.misses++
        m.lastMiss = e.t
      }
    }

    if (m.recOpen && g.lead.v >= m.recOpen.target) {
      m.recTimes.push(g.time - m.recOpen.start)
      m.recOpen = null
    }
    // Exclude the opening launch/acceleration from "stalled" time.
    if (g.time > 0.7 && g.lead.v < 12) m.stallTime += DT
    prevV = g.lead.v
  }

  m.outcome = g.outcome
  m.time = g.time
  m.finishS = g.lead.s
  m.finishV = g.lead.v
  m.gongs = g.gongs ?? m.gongs
  m.team = g.line.length
  m.score = g.score
  m.fuel = g.fuel
  if (m.recOpen) m.recCensored++
  // A trailing gap with no further meaningful event is also a stall until run end.
  if (m.lastMiss !== null) m.missRecTimes.push(g.time - m.lastMiss)
  if (g.time - m.prevMeaningfulT > m.longestGap) m.longestGap = g.time - m.prevMeaningfulT
  m.win = g.outcome === 'landed'
  return m
}

function mean(xs) {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null
}
function median(xs) {
  if (!xs.length) return null
  const s = [...xs].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

function summarize(levelKey, kind, trials = 80) {
  const runs = []
  for (let i = 0; i < trials; i++) {
    const profile = buildProfile(kind, i + 1 + (levelKey === 'seriesB' ? 1000 : levelKey === 'demoDay' ? 2000 : 0))
    runs.push(runTrial(levelKey, profile, i + 1 + (levelKey === 'seriesB' ? 500 : levelKey === 'demoDay' ? 900 : 0)))
  }
  const wins = runs.filter(r => r.win)
  const outcomes = {}
  for (const r of runs) outcomes[r.outcome] = (outcomes[r.outcome] || 0) + 1
  const rewards = runs.map(r => r.firstReward).filter(x => x != null)
  const hires = runs.map(r => r.firstHire).filter(x => x != null)
  const rec = runs.flatMap(r => r.recTimes)
  const missRec = runs.flatMap(r => r.missRecTimes)
  return {
    level: levelKey,
    kind,
    trials,
    winRate: wins.length / trials,
    outcomes,
    firstRewardMedian: median(rewards),
    firstRewardMean: mean(rewards),
    firstHireMedian: median(hires),
    meaningfulPerRun: mean(runs.map(r => r.meaningful)),
    meaningfulPerMin: mean(runs.map(r => r.meaningful / (r.time / 60))),
    eventsPerMin: mean(runs.map(r => r.events / (r.time / 60))),
    steerDecisionsPerRun: mean(runs.map(r => r.steerDecisions)),
    steerDecisionsPerMin: mean(runs.map(r => r.steerDecisions / (r.time / 60))),
    targetSwitchesPerRun: mean(runs.map(r => r.targetSwitches)),
    boostTogglesPerRun: mean(runs.map(r => r.boostToggle)),
    missesPerRun: mean(runs.map(r => r.misses)),
    hitsPerRun: mean(runs.map(r => r.hits + r.walls)),
    hitRuns: runs.filter(r => r.hits + r.walls > 0).length,
    stallTimeMean: mean(runs.map(r => r.stallTime)),
    stallTimeMedian: median(runs.map(r => r.stallTime)),
    longestGapMedian: median(runs.map(r => r.longestGap)),
    longestGapMean: mean(runs.map(r => r.longestGap)),
    recoveryMedian: median(rec),
    recoveryMean: mean(rec),
    recoverySamples: rec.length,
    recoveryCensored: runs.reduce((a, r) => a + r.recCensored, 0),
    missRecoveryMedian: median(missRec),
    missRecoverySamples: missRec.length,
    winTimeMedian: median(wins.map(r => r.time)),
    winScoreMedian: median(wins.map(r => r.score)),
    winTeamMedian: median(wins.map(r => r.team))
  }
}

function sweep() {
  const table = {}
  for (const levelKey of Object.keys(LEVELS)) {
    table[levelKey] = []
    for (const lag of [0, 2, 4, 6, 9]) {
      for (const gain of [1.0, 1.5, 2.0]) {
        let wins = 0
        const n = 12
        for (let i = 0; i < n; i++) {
          const profile = buildProfile({lagFrames: lag, gain, noise: 0.025}, i + 1)
          const r = runTrial(levelKey, profile, i + 1)
          if (r.win) wins++
        }
        table[levelKey].push({lag, gain, winRate: wins / n})
      }
    }
  }
  return table
}

// Demo Day release-timing tolerance: fix every other skill variable and only
// vary brakeLead (metres before the gong at which the drift is released).
function gongReleaseScan() {
  const rows = []
  for (let brakeLead = 10; brakeLead <= 24; brakeLead += 1) {
    let wins = 0, gongs = 0
    const n = 20
    for (let i = 0; i < n; i++) {
      const p = buildProfile({lagFrames: 0, gain: 1, noise: 0.025}, i + 1)
      p.brakeLead = brakeLead
      const r = runTrial('demoDay', p, i + 1)
      if (r.win) wins++
      gongs += r.gongs
    }
    rows.push({brakeLead, winRate: wins / n, gongsMean: gongs / n})
  }
  return rows
}

// Same gong timing, but a driver whose release sits near the late edge of the
// window (13 m). Fixed lag then pushes the applied release past the cliff.
function timingLagScan() {
  const rows = []
  for (const lagFrames of [0, 1, 2, 3, 4, 5, 6]) {
    let wins = 0, gongs = 0
    const n = 20
    for (let i = 0; i < n; i++) {
      const p = buildProfile({lagFrames, gain: 1, noise: 0.025}, i + 1)
      p.brakeLead = 13
      const r = runTrial('demoDay', p, i + 1)
      if (r.win) wins++
      gongs += r.gongs
    }
    rows.push({lagFrames, winRate: wins / n, gongsMean: gongs / n})
  }
  return rows
}

if (process.argv.includes('--debug')) {
  for (const lvl of ['main','sub','demoDay']) {
    const levelKey = lvl === 'sub' ? 'seriesB' : lvl
    const r = runTrial(levelKey, buildProfile('skilled', 1), 1)
    console.log('DEBUG', lvl, JSON.stringify(r))
    if (levelKey === 'demoDay') {
      const g = LEVELS.demoDay.make()
      const prof = buildProfile('skilled', 1)
      // Replay without console using same machinery is complex; instead show profile
      console.log('  profile', JSON.stringify(prof))
      console.log('  events', JSON.stringify(r.eventLog))
    }
  }
  process.exit(0)
}
const results = {
  profiles: [],
  sweep: sweep(),
  gongRelease: gongReleaseScan(),
  timingLag: timingLagScan()
}
for (const levelKey of Object.keys(LEVELS)) {
  for (const kind of ['skilled', 'beginner']) {
    results.profiles.push(summarize(levelKey, kind, 80))
  }
}

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(results, null, 2))
} else {
  for (const r of results.profiles) {
    console.log(
      `${r.level.padEnd(8)} ${r.kind.padEnd(8)} win ${(r.winRate * 100).toFixed(0).padStart(3)}%` +
      `  firstReward ${r.firstRewardMedian?.toFixed(2) ?? '-'}s` +
      `  hire ${r.firstHireMedian?.toFixed(2) ?? '-'}s` +
      `  meaningful ${r.meaningfulPerRun.toFixed(2)}/run ${r.meaningfulPerMin.toFixed(2)}/min` +
      `  steer ${r.steerDecisionsPerRun.toFixed(1)}/${r.steerDecisionsPerMin.toFixed(1)}pm` +
      `  hit ${r.hitsPerRun.toFixed(2)} miss ${r.missesPerRun.toFixed(2)}` +
      `  stall ${r.stallTimeMean.toFixed(2)}s` +
      `  rec ${r.recoveryMedian == null ? 'n/a' : r.recoveryMedian.toFixed(2) + 's(n' + r.recoverySamples + ')'}`
    )
    console.log('   outcomes', JSON.stringify(r.outcomes))
  }
  console.log('\nlag/overshoot win rates')
  for (const [k, rows] of Object.entries(results.sweep)) {
    console.log(k, rows.map(r => `lag${r.lag}/g${r.gain}=${(r.winRate * 100).toFixed(0)}%`).join(' '))
  }
  console.log('\ngong release timing (Demo Day, metres before gong)')
  console.log(results.gongRelease.map(r => `${r.brakeLead}m:${(r.winRate * 100).toFixed(0)}%/${r.gongsMean.toFixed(1)}g`).join(' '))
  console.log('\nDemo Day release at 13 m under input lag (frames, 60 Hz)')
  console.log(results.timingLag.map(r => `lag${r.lagFrames}:${(r.winRate * 100).toFixed(0)}%/${r.gongsMean.toFixed(1)}g`).join(' '))
}
