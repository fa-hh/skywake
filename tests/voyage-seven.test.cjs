'use strict'

const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { readFileSync, readdirSync } = require('node:fs')
const { test } = require('node:test')
const { rules } = require('../scripts/build.cjs')
const { decide } = require('./route.cjs')
const { choose } = require('./voyage-six-matrix.cjs')
const { g, order, run } = require('./voyage-seven-matrix.cjs')
const { voyageFixtures } = require('./voyage-seven-fixtures.cjs')
const { action,unpack,pack,hero,voyageSeven }=g
const {encode,fairEnding}=new Function(rules()+'\nreturn {encode,fairEnding}')()
const saves=voyageFixtures()
const replay=s=>assert.deepEqual(unpack(pack(s)),s)

function opening(ids,se=13,pace=1){
  const s=voyageSeven([0,3,0,se,...ids],pace)
  action(s,['enter',0])
  return s
}

test('Center spends the primary and restores less Focus if the secondary is used',()=>{
  const start=saves['center-empty-focus']
  for (const spent of [false,true]){
    const s=unpack(start),h=hero(s)
    assert.equal(h.focus,0)
    if(spent)action(s,['aim'])
    const dice=s.draws,foes=s.battle.foes.map(v=>v.hp)
    action(s,['center'])
    assert.equal(s.draws,dice)
    assert.equal(h.focus,spent?1:2)
    assert.deepEqual(s.battle.foes.map(v=>v.hp),foes)
    assert.equal(s.waiting.op,'center')
    assert.throws(()=>action(s,['skill']))
    replay(s)
  }
})

test('Steady Strike only grants Focus on a landed unassisted attack and once per hero per battle',()=>{
  const hit=opening([6,2])
  const h=hero(hit)
  assert.equal(h.focus,2)
  action(hit,['strike'])
  assert.equal(hit.dice[0].ok,true)
  assert.equal(h.focus,3)
  assert.equal(hit.focusLog[0].source,'Steady Strike')
  assert.equal(hit.battle.steadied[0],true)
  replay(hit)
  const aimed=opening([6,2])
  action(aimed,['aim']);action(aimed,['strike'])
  assert.equal(aimed.dice[0].ok,true)
  assert.equal(hero(aimed).focus,2)
  assert.equal(aimed.battle.steadied[0],undefined)
  replay(aimed)
  h.focus=2
  assert.equal(g.steadyStrike(hit),false)
})

test('Disrupt spends one secondary and leaves the other beat, while forbidding Class and Center',()=>{
  let s=unpack(saves['disrupt-one-beat'])
  const f=s.battle,t=f.target,first=g.channelSlot(f,t)
  const next=f.line.find(v=>v.sequence===first.sequence&&v.beat===2)
  const dmg=g.deckPreview(s,'strike').dmg
  const draws=s.draws
  // Give the actor enough Focus to meet the ordinary Class cost after Disrupt.
  hero(s).focus=3
  action(s,['disrupt'])
  assert.equal(s.waiting,null)
  assert.equal(s.draws,draws)
  assert.equal(hero(s).focus,2)
  assert.equal(g.deckPreview(s,'strike').dmg,dmg-2)
  assert.equal(first.cancel,true)
  assert.equal(next.cancel,undefined)
  assert.equal(f.disrupted,true)
  for(const cmd of [['center'],['skill'],['aim'],['disrupt']])assert.throws(()=>action(s,cmd))
  action(s,['guard']);action(s,['endTurn'])
  action(s,['target',t])
  assert.equal(g.channelSlot(s.battle,t),next)
  assert.equal(g.mayDisrupt(s),false)
  s=unpack(saves['disrupt-one-beat'])
  action(s,['disrupt'])
  replay(s)
})

test('Foretell repays a low-Focus ally and stripping cover primes two later hits',()=>{
  const s=opening([1,6]),f=s.battle,t=f.target
  s.party[1].focus=1
  action(s,['talent']);action(s,['guard']);action(s,['endTurn'])
  action(s,['target',t])
  const e=f.foes[t]
  assert.equal(e.sight.by,0)
  action(s,['aim']);action(s,['strike'])
  assert.equal(s.dice[0].ok,true)
  assert.equal(s.party[1].focus,2)
  assert.equal(s.focusLog[0].source,'Foretell · Hit')

  const p=opening([3,5]),pFoe=p.battle.foes[p.battle.target]
  assert.equal(g.mayTalent(p),false)
  pFoe.fortified=true
  action(p,['talent'])
  assert.equal(pFoe.mark,2)
  assert.equal(pFoe.fortified,false)
  assert.equal(hero(p).focus,1)
})

test('early rewards are immediately usable, recorded once and never paid after a battle',()=>{
  const s=voyageSeven([0,3,0,13,4,5,6,7],1)
  while(s.phase!=='room')action(s,order(s,'basic','111'))
  action(s,['roomPick',0])
  const {coins,tea,tonics}=s,bag=s.bag.length
  const prize=g.departureGift(s,1)
  action(s,['roomLeave',1])
  assert.deepEqual(s.routeLedger,[1])
  assert.equal(s.coins,coins+(prize.gold||0))
  assert.equal(s.tea,tea+(prize.tea||0))
  assert.equal(s.tonics,tonics+(prize.tonic||0))
  assert.equal(s.bag.length,bag+Number(prize.item!==undefined))
  if(prize.item!==undefined)assert.equal(s.bag.at(-1),prize.item)
  assert.throws(()=>action(s,['roomLeave',1]))
  replay(s)
  action(s,['enter',1])
  while(s.phase==='battle')action(s,order(s,'basic','111'))
  assert.equal(s.phase,'loot')
  assert.equal(s.coins,coins+(prize.gold||0))
  assert.equal(s.loot.length,3)
  replay(s)
})

test('a seeded Wreck gear reward can be equipped and traded before its encounter',()=>{
  const s=unpack(saves['wreck-gear-before-battle'])
  const item=g.departureGift(s,1).item
  action(s,['roomLeave',1])
  const k=Math.floor(item/3),count=s.bag.length
  const total=()=>[...s.bag,...s.party.flatMap(p=>p.gear)].filter(id=>id===item).length
  const copies=total()
  action(s,['swap',4*(count-1)])
  assert.equal(s.party[0].gear[k],item)
  action(s,['transfer',16*k+1])
  assert.equal(s.party[1].gear[k],item)
  assert.equal(total(),copies)
  replay(s)
})

test('matching earlier paths change the final battle and the ending',()=>{
  for(const [name,earlier] of [['finale-two-charts',0],['finale-two-salvages',1]]){
    for(const n of [0,1]){
      const state=unpack(saves[name])
      assert.deepEqual(state.routeLedger,[earlier,earlier])
      const focus=state.party.map(p=>p.focus),coins=state.coins
      action(state,['roomLeave',n])
      const supports=earlier===n?2:0
      assert.equal(state.finale.support,supports)
      assert.equal(state.coins,coins)
      assert.deepEqual(state.party.map(p=>p.focus),focus.map(x=>Math.min(3,x+(n===0?0:supports||1))))
      replay(state)
      action(state,['enter',1])
      if(state.pass)action(state,['ready'])
      assert.equal(state.battle.shelter,n===0?3+2*supports:0)
      const base=Math.ceil((24+(n===1?2:0))*state.party.length*.6)
      assert.equal(state.battle.foes[0].max,base-(n===0?supports*4:0))
      while(state.phase!=='end'){
        action(state,order(state,'basic',`${earlier}${earlier}${n}`))
        assert.ok(state.actions.length<400)
      }
      assert.equal(state.result,'won')
      assert.equal(fairEnding(state).title,n===0?'The still wheel':'A beacon of our own')
      replay(state)
    }
  }
})

test('format 11 retains older replays and validates the new rules marker',()=>{
  const base=execFileSync('git',['show','816565d23400:Skywake-6.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:2**21})
  const old=new Function(base.split('<script>')[1].split('var Fleet=')[0]+'\nreturn {unpack,pack,action}')()
  const files=readdirSync(__dirname+'/fixtures').filter(name=>name.endsWith('.json'))
  for(const name of files){
    const text=readFileSync(__dirname+'/fixtures/'+name,'utf8')
    const a=old.unpack(text),b=unpack(text)
    let turns=0
    while(a.phase!=='end'){
      assert.deepEqual(b,a,name)
      const command=a.phase==='room'&&!a.pass&&!a.room.result&&a.room.choice===1?['roomResolve',0]:
        a.encounterRules?choose(a,'basic',0):decide(a)
      old.action(a,command)
      action(b,command)
      assert.equal(pack(b),old.pack(a),name)
      assert.ok(++turns<450,name)
    }
    assert.deepEqual(b,a,name)
  }
  const text=saves['finale-two-charts']
  const parsed=JSON.parse(text)
  assert.equal(parsed.version,11)
  assert.deepEqual(parsed.data.slice(8),[1,1,2,2])
  parsed.data[11]=0
  assert.throws(()=>unpack(encode(parsed.data,11)))
})

test('twenty-four Quick/Turn-based co-op pairs preserve economy, draws and handoffs',()=>{
  for(const ids of [[2,5],[0,1,7],[4,3,6,7]])for(const seed of [13,41,97,128])for(const route of ['000','111']){
    const a=run(seed,ids,'counter',route,7,{pace:0,local:1}).s
    const b=run(seed,ids,'counter',route,7,{pace:1,local:1}).s
    for(const key of ['result','party','wins','dice','draws','coins','tea','tonics','bag','routeLedger','finale'])
      assert.deepEqual(b[key],a[key],key)
    assert.deepEqual(b.actions.filter(([op])=>op!=='endTurn'),a.actions)
    assert.ok(a.actions.some(([op])=>op==='ready'))
    replay(a);replay(b)
  }
})

test('new story and Tempest/Hunt voyages reach their original endings',()=>{
  for(const mode of [0,1,2])for(const story of [0,1,2]){
    const s=voyageSeven([story,mode,0,13,4,5,6,7],0)
    while(s.phase!=='end'){
      assert.notEqual(s.phase,'room')
      action(s,decide(s))
      assert.ok(s.actions.length<400)
    }
    assert.equal(s.result,'won')
    replay(s)
  }
})
