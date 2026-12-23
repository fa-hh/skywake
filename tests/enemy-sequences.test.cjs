'use strict'

const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { readFileSync, readdirSync } = require('node:fs')
const { test } = require('node:test')
const { rules } = require('../scripts/build.cjs')
const { choose, simulate, crews } = require('./voyage-six-matrix.cjs')
const { sequenceReplays } = require('./enemy-sequence-replays.cjs')
const game=new Function(rules()+`
return {action,unpack,pack,encode,runIntent,threatens,berths,harmFoe,stormPhase,hero,projectedHarm}
`)()
const { action,unpack,pack,runIntent,threatens,berths }=game

const replays=sequenceReplays()
const names=['coilwyrm','riveter','lurewing','stormheart']
const variants={
  coilwyrm:['columnSnare','anchorBite','drawAcross'],
  riveter:['boltLine','markingShot','braceAfterShot'],
  lurewing:['diagonalDive','veilCast','returnSweep'],
  stormheart:['offsetPulse','chargeProbe','coreRelease']
}
const active=(s,id)=>s.battle.line.filter(v=>v.enemyId===id&&!v.cancel)
const area=v=>berths.filter(q=>threatens(v,q))
const roundtrip=s=>assert.deepEqual(unpack(pack(s)),s)

test('all four families have a different single shape and a two-beat sequence with intervening hero turns',()=>{
  for(const family of names){
    const one=unpack(replays[family+'-shape'])
    const [other]=active(one,family)
    const idx=one.battle.line.indexOf(other)
    assert.equal(other.variant,variants[family][0])
    assert.ok(idx>0)
    assert.equal(area(other).length,{coilwyrm:4,riveter:4,lurewing:2,stormheart:4}[family])
    const s=unpack(replays[family+'-stagger'])
    const [first,second]=active(s,family)
    assert.equal(first.variant,variants[family][1])
    assert.equal(second.variant,variants[family][2])
    assert.equal(first.sequence,second.sequence)
    assert.notEqual(first.intentId,second.intentId)
    assert.deepEqual([first.beat,second.beat],[1,2])
    assert.ok(s.battle.line.slice(s.battle.line.indexOf(first)+1,s.battle.line.indexOf(second)).some(v=>v.kind==='hero'))
    assert.equal(first.timing.durationMs/2,first.timing.impactMs)
    assert.equal(second.timing.durationMs/2,second.timing.impactMs)
    roundtrip(s)
  }
})

test('Disrupt cuts only the selected beat, and reloading preserves the delayed locked shape',()=>{
  for(const family of names){
    const s=unpack(replays[family+'-stagger'])
    const [first,second]=active(s,family)
    const nextArea=area(second)
    const before=s.draws
    action(s,['disrupt'])
    assert.ok(first.cancel)
    assert.ok(!second.cancel)
    assert.equal(s.draws,before)
    assert.equal(s.fx[0].intentId,first.intentId)
    assert.equal(s.fx[0].op,'interrupt')
    roundtrip(s)
    action(s,['endTurn'])
    assert.deepEqual(area(second),nextArea)
    assert.equal(active(s,family)[0].intentId,second.intentId)
    if(s.party.length===2)assert.equal(s.draws,before)
    roundtrip(s)
  }
})

test('Step leaves a locked shape; guard, miss and empty outcomes keep RNG and impact payloads exact',()=>{
  const save=replays['coilwyrm-stagger']
  const hit=unpack(save)
  const first=active(hit,'coilwyrm')[0]
  first.chance=100
  const locked=area(first)
  assert.equal(locked.length,1)
  assert.equal(hit.battle.seats[hit.turn],locked[0])
  action(hit,['guard'])
  const hp=game.hero(hit).hp
  const expected=game.projectedHarm(hit,first,hit.turn)
  action(hit,['endTurn'])
  const event=hit.fx.find(v=>v.intentId===first.intentId)
  assert.equal(event.struck[0][1],expected)
  assert.equal(hit.party[event.struck[0][0]].hp,hp-expected)
  assert.deepEqual(event.area,locked)
  const miss=unpack(save)
  const missSlot=active(miss,'coilwyrm')[0]
  runIntent(miss,{...missSlot,chance:0})
  assert.equal(miss.draws,1)
  assert.equal(miss.fx[0].ok,false)
  assert.deepEqual(miss.fx[0].struck,[])
  const empty=unpack(save)
  const next=active(empty,'coilwyrm')[0]
  action(empty,['step',berths.find(q=>!empty.battle.seats.includes(q)&&!threatens(next,q))])
  assert.deepEqual(area(next),locked)
  runIntent(empty,next)
  assert.equal(empty.draws,0)
  assert.equal(empty.fx.at(-1).op,'evade')
  assert.equal(empty.fx.at(-1).intentId,next.intentId)
  assert.deepEqual(empty.fx.at(-1).area,locked)
})

test('Stormheart phase changes keep both announced shapes and timings byte-for-byte',()=>{
  const s=unpack(replays['stormheart-stagger'])
  const [first,second]=active(s,'stormheart')
  const before=JSON.stringify([first,second])
  const e=s.battle.foes[first.i]
  assert.equal(game.stormPhase(e),1)
  game.harmFoe(s,first.i,e.hp-1)
  assert.equal(game.stormPhase(e),2)
  assert.equal(s.fx.at(-1).op,'phaseShift')
  assert.equal(JSON.stringify([first,second]),before)
})

test('the eight revision 2 fixtures reproduce exactly',()=>{
  assert.equal(Object.keys(replays).length,8)
  for(const [name,text] of Object.entries(replays)){
    assert.equal(text,readFileSync(__dirname+'/fixtures/'+name+'.json','utf8'))
    assert.equal(pack(unpack(text)),text)
  }
})

test('format 10 revision 1 replays preserve every action and draw through victory',()=>{
  const base=execFileSync('git',['show','22698e73179a:Skywake-6.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:2**21})
  const old=new Function(base.split('<script>')[1].split('var Fleet=')[0]+'\nreturn {unpack,pack,action}')()
  const paths=readdirSync(__dirname+'/fixtures').filter(name=>name.endsWith('.json'))
  const fixtures=paths.map(name=>readFileSync(__dirname+'/fixtures/'+name,'utf8')).filter(text=>{
    const {version,data}=JSON.parse(text)
    return version===10&&data[10]===1
  })
  assert.ok(fixtures.length>=9)
  for(const saved of fixtures){
    const a=old.unpack(saved),b=unpack(saved)
    let turns=0
    while(a.phase!=='end'){
      assert.deepEqual(b,a)
      const command=choose(a,'basic',0)
      old.action(a,command)
      action(b,command)
      assert.equal(pack(b),old.pack(a))
      assert.ok(++turns<400)
    }
    assert.deepEqual(b,a)
  }
  const changed=JSON.parse(replays['coilwyrm-stagger']).data
  assert.equal(changed[10],2)
  changed[10]=3
  assert.throws(()=>unpack(game.encode(changed,10)))
})

test('revision 2 stays deterministic in Quick and Turn-based with 2–4-player handoffs',()=>{
  for(const ids of [[0,1],[0,1,7],crews.kitPipTaoUna])for(const seed of [13,41,97])for(const route of [0,1]){
    const a=simulate(seed,ids,'counters',route,0,1,2).s
    const b=simulate(seed,ids,'counters',route,1,1,2).s
    for(const key of ['result','party','wins','dice','draws','coins','tea','tonics','bag']){
      assert.deepEqual(b[key],a[key],key)
    }
    assert.deepEqual(b.actions.filter(([op])=>op!=='endTurn'),a.actions)
    roundtrip(a);roundtrip(b)
  }
})
