import test from 'node:test'
import assert from 'node:assert/strict'
import {KEYS, keysToInput, simulate, replayRecord, runSuite, promptDistances} from '../analysis/whip.mjs'
import {QUOTA} from '../src/demoday.js'

test('driver uses only the four human keys with input.js semantics', () => {
  assert.deepEqual([...KEYS].sort(), ['ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUp'])
  assert.deepEqual(keysToInput(new Set(['ArrowRight', 'ArrowUp'])), {steer: 1, boost: true, brake: false})
  assert.deepEqual(keysToInput(new Set(['ArrowLeft', 'ArrowDown'])), {steer: -1, boost: false, brake: true})
  const r = simulate({seed: 1})
  for (const e of r.log) for (const key of e.keys.split(',')) if (key) assert.ok(KEYS.includes(key))
})

test('clean 10 Hz, 120 ms pilot slingshots to a landed Demo Day', () => {
  const r = simulate({seed: 1, hz: 10, reactionMs: 120})
  assert.equal(r.outcome, 'landed')
  assert.ok(r.gongs >= QUOTA && r.line >= 3)
  const g = replayRecord(r.record)
  assert.equal(g.outcome, r.outcome)
  assert.equal(g.gongs, r.gongs)
  assert.equal(g.score, r.score)
  assert.equal(g.time, r.time)
})

test('steering into a gong only brushes it; a clean slingshot scores clearly more', () => {
  const brush = simulate({seed: 1, strategy: 'hug'})
  const clean = simulate({seed: 1})
  assert.ok(brush.gongs > 0)
  assert.notEqual(brush.outcome, 'landed')
  assert.ok(clean.gongs >= QUOTA && clean.outcome === 'landed')
  assert.ok(clean.score > brush.score * 2, `${clean.score} vs ${brush.score}`)
})

test('imperfect pilot wins most of 40 seeded runs', () => {
  const s = runSuite({runs: 40})
  assert.ok(s.wins >= 30, `${s.wins}/${s.runs}`)
  assert.ok(s.fullGongRuns > 0)
})

test('prompt distances grow with speed', () => {
  const a = promptDistances(20)
  const b = promptDistances(35)
  assert.ok(b.turn > a.turn && b.drift > a.drift && b.release > a.release)
  assert.ok(b.turn > b.drift && b.drift > b.release)
})
