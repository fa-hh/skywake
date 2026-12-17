'use strict'

const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { build, output, rules } = require('../scripts/build.cjs')

// Evaluate the same classic scripts as the browser, up to the view layer.
const { expedition, action, pack, unpack, hero, slot, cap, trapLive } = new Function(
  "'use strict';\n" + rules() + '\nreturn {expedition, action, pack, unpack, hero, slot, cap, trapLive}'
)()

function reload(s) {
  const saved = pack(s)
  const restored = unpack(saved)
  assert.deepEqual(restored, s)
  assert.equal(pack(restored), saved)
  return restored
}

test('the offline file matches the build and carries both font licenses', () => {
  const file = readFileSync(output)
  assert.deepEqual(file, build())
  const html = file.toString()
  assert.equal(html.match(/data:font\/woff2;base64,/g).length, 4)
  assert.match(html, /The Cinzel Project Authors/)
  assert.match(html, /The DM Sans Project Authors/)
  assert.doesNotMatch(html, /<(?:script|img|link|iframe)\b[^>]*\b(?:src|href)\s*=\s*["'](?:https?:)?\/\//i)
})

test('Step, Strike, reload and handoff keep the first two heroes consecutive', () => {
  for (const local of [0, 1]) {
    let s = expedition([0, 3, local, 9923, 0, 4, 5, 7], 1)
    if (local) action(s, ['ready'])
    action(s, ['enter', 0])
    assert.deepEqual(s.battle.line.slice(0, 3).map(v => v.kind), ['hero', 'hero', 'foe'])
    action(s, ['step', 1])
    s = reload(s)
    assert.equal(s.battle.seats[0], 1)
    assert.throws(() => action(s, ['aim']))
    action(s, ['strike'])
    s = reload(s)
    assert.equal(s.waiting.op, 'strike')
    assert.equal(s.battle.foes[0].hp, 19)
    action(s, ['endTurn'])
    assert.equal(s.turn, 1)
    assert.equal(s.pass, Boolean(local))
    assert.equal(s.draws, 1)
    reload(s)
  }
})

test('v1–v4 synthetic mid-fight saves retain their old rules and transition to v5', () => {
  // Recorded using seed 5 in each historical engine after the first Strike.
  const saves = [
    [1, 3831441297, [['ready'], ['move', 14], ['strike'], ['ready']]],
    [2, 1195953121, [['ready'], ['move', 14], ['strike']], 1],
    [3, 3686084879, [['ready'], ['move', 14], ['strike']], 1, -1],
    [4, 15277441,   [['ready'], ['move', 14], ['strike']], 1, -1, -1]
  ]
  for (const [version, check, ...tail] of saves) {
    const data = [[0, 0, 1, 5, 0, 1, 2, 3], ...tail]
    const s = unpack(JSON.stringify({ game: 'Skywake', version, check, data }))
    assert.equal(s.battle.legacyVersion, version)
    assert.equal(s.deckAt, s.actions.length)
    assert.equal(JSON.parse(pack(s)).version, 5)
    assert.equal(s.turn, version === 1 ? 1 : 0)
    assert.equal(s.draws, version < 3 ? 0 : 1)
    assert.deepEqual(s.party.map(h => h.focus), version < 4 ? [2, 1, 1, 1] : [2, 2, 2, 2])
    assert.deepEqual(s.battle.foes.map(v => v.hp), version < 3 ? [27] : [14, 14])
    reload(s)
    while (s.phase === 'battle') {
      assert.ok(s.actions.length < 80)
      action(s, [s.pass ? 'ready' : s.waiting ? 'endTurn' : hero(s).focus >= 2 ? 'skill' : 'strike'])
    }
    while (s.phase === 'loot') action(s, decide(s))
    if (s.waiting) action(s, ['endTurn'])
    if (s.pass) action(s, ['ready'])
    action(s, ['move', 8])
    assert.ok(s.battle.line.length)
    reload(s)
  }
})

test('invalid or edited save data is rejected', () => {
  assert.throws(() => unpack('{}'))
  const json = JSON.parse(pack(expedition([0, 0, 0, 13, 0, 1], 0)))
  json.data[0][3]++
  assert.throws(() => unpack(JSON.stringify(json)))
})

// A fixed route and policy make both turn styles directly comparable.
function decide(s) {
  if (s.pass) return ['ready']
  if (s.waiting) return ['endTurn']
  switch (s.phase) {
    case 'map': {
      const route = s.mode === 2 ? [7, 8, 15, 16, 23, 17, 11, 18, 19] : [7, 8, 15, 16, 17, 11, 18, 19]
      return ['move', route[s.moves]]
    }
    case 'landing': return ['enter', s.floor ? 1 : 0]
    case 'loot': {
      if (!s.loot.length) return ['continue']
      const k = slot(s.loot[0].id)
      const recipient = s.party.findIndex(h => h.gear[k] == null || h.gear[k] >= 9)
      return ['collect', recipient < 0 ? 1 : recipient]
    }
    case 'research': return ['research', (s.turn + s.seed) % 2]
    case 'inn': {
      const wounded = s.party.findIndex(h => h.hp < cap(s, h))
      return wounded < 0 ? ['leave'] : ['care', wounded]
    }
    case 'shop': return ['take', s.coins >= 9 ? 0 : 3]
    case 'site':
    case 'cache': return ['take', 1]
    case 'battle': {
      if (s.battle.side || s.used) return [hero(s).focus >= 2 ? 'skill' : 'strike']
      const wounded = s.party.findIndex(h => h.hp <= 14)
      if (wounded >= 0 && s.tonics) return ['drink', wounded]
      if (trapLive(s.battle) && hero(s).id === 4) return ['snip']
      return ['aim']
    }
    default: assert.fail('Unexpected phase ' + s.phase)
  }
}

function play(config, pace) {
  let s = expedition(config, pace)
  const inputs = [], rolls = [], handoffs = []
  while (s.phase !== 'end') {
    assert.ok(s.actions.length < 350)
    const next = decide(s)
    if (next[0] === 'ready') handoffs.push(s.turn)
    if (next[0] !== 'endTurn') inputs.push(next)
    const draws = s.draws
    const turn = s.turn
    action(s, next)
    if (s.local && s.turn !== turn && s.phase !== 'end') assert.ok(s.pass)
    if (s.draws > draws) rolls.push(...s.dice.slice(0, s.draws - draws).reverse())
    if (next[0] === 'collect' || next[0] === 'research') s = reload(s)
  }
  assert.equal(s.result, 'won', JSON.stringify(config))
  if (s.mode === 3) {
    assert.equal(s.floor, 3)
    assert.equal(s.wins, 4)
  }
  reload(s)
  return { inputs, rolls, handoffs, party: s.party, bag: s.bag, marks: s.marks, wins: s.wins }
}

test('120 seeded endings agree across Quick play and Turn-based in 60 pairs', () => {
  for (const ids of [[4, 5], [0, 2, 7], [4, 5, 6, 7]]) {
    for (const local of [0, 1]) {
      for (const mode of [0, 1, 2, 3]) {
        for (const story of mode === 3 ? [0] : [0, 1, 2]) {
          const config = [story, mode, local, 13, ...ids]
          assert.deepEqual(play(config, 0), play(config, 1))
        }
      }
    }
  }
})
