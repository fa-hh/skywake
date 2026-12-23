'use strict'

const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { test } = require('node:test')
const { rules } = require('../scripts/build.cjs')
const { decide } = require('./route.cjs')
const api = new Function(rules() + `
return {expedition, action, unpack, pack, encode, deckPreview, station,
  runIntent, castElement, intentTargets, strikes:strikeGift, pairReceipts, roll, hero, schedule}
`)()
const { expedition, action, pack, unpack, runIntent, castElement, deckPreview } = api
const fixture = name => readFileSync(__dirname + '/fixtures/' + name + '.json', 'utf8')
function firstHit() {
  for (let seed = 0; seed < 1000; seed++) {
    const dice = { seed, draws: 0, dice: [], log: [] }
    if (api.roll(dice, 'test', 65) && api.roll(dice, 'test', 65)) return seed
  }
  assert.fail('No fixture seed')
}
function battle(ids, seed = firstHit()) {
  const s = expedition([0, 3, 0, seed, ...ids], 1)
  action(s, ['enter', 0])
  return s
}

test('new Aim is +10 pp and links without adding direct damage, with reload', () => {
  const s = battle([2, 5])
  const before = deckPreview(s, 'strike')
  action(s, ['aim'])
  const after = deckPreview(s, 'strike')
  assert.equal(after.chance, Math.min(100, before.chance + 10))
  assert.equal(after.dmg, before.dmg)
  assert.equal(s.battle.foes[0].link, s.battle.round + 1)
  assert.equal(JSON.parse(pack(s)).version, 9)
  assert.deepEqual(unpack(pack(s)),s)
  const bad = JSON.parse(pack(s)).data
  bad[8] = 2
  assert.throws(() => unpack(api.encode(bad, 9)))
})

test('plate applies to one landed hit and previews every bypass', () => {
  const s = battle([6, 2])
  const { battle: f } = s, target = f.foes[0]
  assert.equal(target.plate, true)
  const bare = deckPreview(s, 'strike').dmg
  target.mark = 1
  assert.equal(deckPreview(s, 'strike').dmg, bare + 6)
  target.mark = 0
  target.quarry = 1
  assert.equal(deckPreview(s, 'strike').dmg, bare + 7)
  target.quarry = 0
  action(s, ['step', 5])
  assert.equal(deckPreview(s, 'strike').dmg, bare + 5)
  action(s, ['strike'])
  assert.equal(target.plate, false)
  assert.equal(s.waiting.dmg, bare + 5)
})

test('Crosswind locks its station and Anchor prevents a push after damage', () => {
  const run = anchor => {
    const s = battle([2, 5, 6])
    const f = s.battle
    const v = f.line.find(l => l.name === 'Crosswind')
    assert.ok(v)
    v.chance = 100
    const [j] = api.intentTargets(s, v).list
    const before = s.party[j].hp, seat = f.seats[j]
    f.anchor[j] = anchor
    runIntent(s, v)
    assert.ok(s.party[j].hp < before)
    assert.equal(f.seats[j] === seat, anchor)
    assert.equal(v.seat, seat)
  }
  run(false)
  run(true)
})

test('Siphon heals to cap, consumes no roll, and stops on a linked Stormwire arc', () => {
  const s = battle([3, 5, 4])
  s.floor = 2
  const f = s.battle
  f.foes[0].type = 2
  api.schedule(s)
  const slot = f.line.find(v => v.siphon)
  assert.ok(slot)
  assert.equal(api.intentTargets(s, slot).list.length, 0)
  const target = f.foes[slot.i]
  target.hp = target.max - 4
  runIntent(s, slot)
  assert.equal(target.hp, target.max)
  assert.equal(s.draws, 0)
  const i = f.foes.findIndex(v => v !== target)
  f.target = i
  s.party[s.turn].gear[0] = 2
  target.link = f.foes[i].link = f.round + 1
  castElement(s, { chain: [] })
  assert.equal(slot.cancel, true)
  runIntent(s, slot)
  assert.equal(target.hp, target.max - 6)
  assert.equal(s.draws, 0)
})

test('pair reactions reward the named setup and give exact receipts', () => {
  const s = battle([0, 1, 2, 6])
  const f = s.battle, [brin, orris, nix] = s.party
  f.escort = { guard: 0, ally: 1 }
  const claw = { kind: 'foe', i: 0, seat: f.seats[1], move: 0, chance: 100, raw: 7, name: 'Claw' }
  runIntent(s, claw)
  const before = brin.hp
  assert.ok(f.daybreakGuard && before < 36)
  nix.hp = 5
  api.strikes(s, orris, {})
  assert.equal(brin.hp, before + 3)
  assert.equal(nix.hp, 5)
  assert.equal(f.daybreakGuard, false)
  f.foes[0].quarry = 2
  api.pairReceipts(s, 2, 0, 'strike')
  assert.match(s.log[0], /Tao \+ Nix · Quarry added 4/)
  const support = battle([3, 5, 4, 7])
  support.battle.foes[0].mark = 2
  api.pairReceipts(support, 1, 0, 'strike')
  assert.match(support.log[0], /Pip \+ Yva · Flux added 3/)
  support.turn = 2
  action(support, ['snip'])
  assert.ok(support.battle.kitSnipped)
  support.turn = 3
  action(support, ['skill'])
  assert.equal(support.battle.kitSnipped, false)
  assert.ok(support.log.some(line => line.includes('Kit + Una')))
})

// tests/previous.cjs compares the pre-revision engine with every old
// fixture. Keep this suite runnable from a source download without .git.
test('a combat-only voyage keeps its rules and serialized actions through victory', () => {
  const text = fixture('combat-only-siphon')
  const s = unpack(text)
  assert.equal(pack(s),text)
  assert.ok(s.battle.line.some(slot => slot.siphon))
  while(s.phase!=='end'){
    action(s,decide(s))
    assert.deepEqual(unpack(pack(s)),s)
    assert.deepEqual(JSON.parse(pack(s)).data.slice(8),[1,0])
    assert.ok(s.actions.length<350)
  }
  assert.equal(s.result,'won')
})
