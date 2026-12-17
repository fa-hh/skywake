'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { rules } = require('../scripts/build.cjs')
const { decide } = require('./route.cjs')
const { expedition, action, unpack, pack, encode, roomTrap, fairRoomRng, runIntent, cap, hero } = new Function(
  rules()+'\nreturn {expedition,action,unpack,pack,encode,roomTrap,fairRoomRng,runIntent,cap,hero}'
)()

function reload(s) {
  const copy = unpack(pack(s))
  assert.deepEqual(copy, s)
  return copy
}

function reachRoom({seed = 13, pace = 1, local = 1, crew = [4,5,6,7]} = {}) {
  const s = expedition([0,3,local,seed,...crew], pace)
  while (s.phase !== 'room') {
    action(s, decide(s))
    assert.ok(s.actions.length < 130)
  }
  assert.equal(s.floor, 1)
  assert.equal(s.pass, Boolean(local))
  if (s.pass) {
    assert.throws(() => action(s, ['roomPick',0]))
    action(s, ['ready'])
  }
  return s
}

function nextBattle(s) {
  action(s, ['roomLeave'])
  action(s, ['enter',1])
  if (s.pass) action(s, ['ready'])
}

test('safe choice, seeded shop purchase and exit are single-use across reload', () => {
  let s = reload(reachRoom())
  const stock = structuredClone(s.room.stock)
  assert.deepEqual(reachRoom({pace:0, local:0}).room.stock,stock)
  const offers = new Set([11,12,13,14,15,16].map(seed => JSON.stringify(reachRoom({seed}).room.stock)))
  assert.ok(offers.size>1)
  const oldGold = s.coins
  action(s, ['roomPick',0])
  s = reload(s)
  assert.equal(s.coins, oldGold+3)
  assert.throws(() => action(s, ['roomPick',0]))
  const gear = stock[1].gear, before = s.bag.filter(id=>id===gear).length
  action(s, ['roomBuy',1])
  s = reload(s)
  assert.deepEqual(s.room.stock,stock)
  assert.equal(s.coins,oldGold+3-stock[1].cost)
  assert.equal(s.bag.filter(id=>id===gear).length,before+1)
  assert.throws(() => action(s, ['roomBuy',0]))
  action(s, ['roomLeave'])
  assert.equal(s.room,null)
  assert.throws(() => action(s, ['roomLeave']))
  reload(s)
})

test('trap preview is committed on a separate stream and applies exactly once', () => {
  const observed = new Set()
  for (let seed=1; observed.size<2 && seed<=50; seed++) {
    let s = reachRoom({seed})
    action(s, ['roomPick',1])
    s = reload(s)
    const heroIndex = s.party.findIndex(p=>p.id===5)
    const {chance,harm} = roomTrap(s,s.party[heroIndex])
    assert.equal(chance,65)
    assert.equal(roomTrap(s,s.party[0]).chance,90)
    const draw = fairRoomRng(s,0x593af75b)(100)+1, hp = s.party[heroIndex].hp
    const before = {gold:s.coins,draws:s.draws,dice:structuredClone(s.dice)}
    action(s, ['roomBack'])
    action(s, ['roomPick',1])
    const retry = reload(s)
    action(s, ['roomResolve',heroIndex])
    action(retry, ['roomResolve',heroIndex])
    assert.deepEqual(retry,s)
    const ok = draw<=chance
    observed.add(ok)
    assert.equal(s.coins,before.gold+(ok?6:0))
    assert.equal(s.party[heroIndex].hp,hp-(ok?0:harm))
    assert.equal(s.draws,before.draws)
    assert.deepEqual(s.dice,before.dice)
    s = reload(s)
    assert.throws(() => action(s, ['roomResolve',heroIndex]))
  }
  assert.equal(observed.size,2)
})

test('bonus picker heals only the chosen standing hero and survives co-op reload', () => {
  let state
  for(let seed=1;seed<40&&!state;seed++){
    const s = reachRoom({seed})
    if(s.party.some(p=>p.hp<cap(s,p)))state=s
  }
  assert.ok(state)
  const i = state.party.findIndex(p=>p.hp<cap(state,p))
  const hp = state.party.map(p=>p.hp)
  action(state, ['roomPick',2])
  state = reload(state)
  action(state, ['roomResolve',i])
  hp[i] = Math.min(cap(state,state.party[i]),hp[i]+8)
  assert.deepEqual(state.party.map(p=>p.hp),hp)
  state = reload(state)
  assert.throws(() => action(state, ['roomResolve',i]))
})

test('both artifacts preserve their single charge and handoff across both turn styles', () => {
  for (const pace of [0,1]) for (const artifact of [0,1]) {
    let s = reachRoom({pace})
    action(s, ['roomPick',3])
    s = reload(s)
    action(s, ['roomResolve',artifact])
    assert.throws(() => action(s, ['roomResolve',1-artifact]))
    assert.throws(() => action(s, ['roomBuy',0]))
    nextBattle(s)
    const i = artifact===0?s.turn:s.party.findIndex(p=>p.focus<=1)
    assert.ok(i>=0)
    const focus = s.party[i].focus, draws = s.draws
    action(s, ['artifactUse',i])
    s = reload(s)
    assert.equal(s.artifact,null)
    assert.equal(s.draws,draws)
    assert.equal(s.used,true)
    if(artifact===0){
      assert.equal(s.battle.windward[i],true)
      const seat = s.battle.seats[i]
      const copy=reload(s)
      runIntent(copy,{kind:'foe',i:0,seat,area:true,name:'Crosswind',move:1,raw:12,chance:100})
      assert.equal(copy.battle.seats[i],seat)
      assert.ok(copy.party[i].hp<s.party[i].hp)
    }else assert.equal(s.party[i].focus,focus+2)
    assert.throws(() => action(s, ['artifactUse',i]))
    assert.throws(() => action(s, ['aim']))
    action(s, [hero(s).focus>=2?'skill':'strike'])
    if (s.waiting) action(s, ['endTurn'])
    assert.ok(s.pass)
    assert.equal(reload(s).artifact,null)
  }
})

test('combat-only version 9 replays continue with the same rules without rooms', () => {
  const config=[0,3,0,13,4,5,6]
  const value=JSON.parse(pack(expedition(config,1)))
  assert.deepEqual(value.data.slice(8),[1,1])
  value.data[9]=0
  const withoutRooms=unpack(encode(value.data,9))
  assert.equal(withoutRooms.roomRules,undefined)
  while(withoutRooms.phase!=='end'){
    assert.notEqual(withoutRooms.phase,'room')
    action(withoutRooms,decide(withoutRooms))
    assert.ok(withoutRooms.actions.length<350)
  }
  assert.equal(withoutRooms.result,'won')
  assert.deepEqual(JSON.parse(pack(reload(withoutRooms))).data.slice(8),[1,0])
})
