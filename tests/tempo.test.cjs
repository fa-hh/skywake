'use strict'

const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const { readFileSync } = require('node:fs')
const { test } = require('node:test')
const { rules } = require('../scripts/build.cjs')
const { run } = require('./tempo-matrix.cjs')
const { decide } = require('./route-balance.cjs')
const {
  action, deckPreview, encode, hero, incomingDamage, incomingEffect, pack,
  projectedHarm, runIntent, tempoCandidates, tempoVoyage, turnPreview, unpack, voyageSeven
}=new Function(rules()+'\nreturn {action,deckPreview,encode,hero,incomingDamage,incomingEffect,pack,projectedHarm,runIntent,tempoCandidates,tempoVoyage,turnPreview,unpack,voyageSeven}')()

function open(seed,crew=[2,0],pace=1,local=0,edition=tempoVoyage){
  const s=edition([0,3,local,seed,...crew],pace)
  if(local)action(s,['ready'])
  action(s,['enter',0])
  return s
}

test('one speed-weighted draw schedules at most one bonus across heroes and foes',()=>{
  const count=new Map()
  for(let seed=0;seed<4096;seed++){
    const s=open(seed)
    if(seed===0)assert.equal(s.draws,open(seed,[2,0],1,0,voyageSeven).draws)
    const {line,foes,seats}=s.battle,extras=line.filter(v=>v.extra)
    assert.ok(extras.length<=1)
    const extra=extras[0]
    for(const entry of tempoCandidates(s)){
      const key=entry.kind==='hero'?s.party[entry.i].id:foes[entry.i].enemyId
      const tally=count.get(key)||{seen:0,won:0,chance:entry.chance}
      tally.seen++
      tally.won+=Number(extra?.kind===entry.kind&&extra.i===entry.i)
      count.set(key,tally)
    }
    if(!extra)continue
    const regular=line.findIndex(v=>v.kind===extra.kind&&v.i===extra.i)
    assert.ok(regular<line.indexOf(extra))
    assert.ok(line.slice(line.indexOf(extra)+1).every(v=>v.kind==='trap'))
    if(extra.kind==='foe'){
      const locked=extra.locked.slice()
      assert.equal(locked.length,1)
      const nextSeat=[0,1,2,3,4,5,6,7].find(q=>!seats.includes(q))
      action(s,['step',nextSeat])
      assert.deepEqual(extra.locked,locked)
      assert.deepEqual(unpack(pack(s)),s)
    }
  }
  const frequency=key=>100*count.get(key).won/count.get(key).seen
  for(const [key,{chance}] of count)assert.ok(Math.abs(frequency(key)-chance)<2.5,String(key))
  assert.ok(frequency(2)>frequency(0))
  assert.ok(frequency('lurewing')>frequency('riveter'))
})

test('all eight class and gear attacks share resistance-adjusted Plan turn forecasts with resolution',()=>{
  const expected=['steel','aether','pierce','storm','ember','storm','frost','aether']
  for(let id=0;id<8;id++){
    for(const op of ['skill','element']){
      let verified=false
      for(let seed=0;seed<24&&!verified;seed++){
        const s=open(seed,[id,(id+1)%8])
        const target=s.battle.target,e=s.battle.foes[target]
        e.max=e.hp=100
        const snapshot=structuredClone(s)
        const card=turnPreview(s,target).rows.find(row=>row.op===op)
        assert.deepEqual(s,snapshot)
        const kind=op==='skill'?expected[id]:['ember','frost','storm'][hero(s).gear[0]%3]
        assert.equal(card.direct.tuning.type,kind)
        assert.equal(card.direct.dmg,Math.round(card.direct.tuning.base*(100-card.direct.tuning.resistance)/100))
        const command=op==='element'&&kind==='frost'?[op,0]:[op]
        action(s,command)
        const fx=s.fx.find(cue=>cue.op===op)
        if(!fx.ok)continue
        assert.equal(fx.dmg,card.direct.dmg)
        assert.equal(e.hp,100-card.direct.dmg)
        if(card.direct.status){
          const roll=s.dice[0]
          assert.equal(roll.chance,card.direct.status.chance)
          if(card.direct.status.kind==='scorch')assert.equal(e.burn?.d,roll.ok?card.direct.status.damage:undefined)
          else assert.equal(e[card.direct.status.kind==='flux'?'mark':'quarry'],roll.ok?2:0)
        }
        verified=true
      }
      assert.equal(verified,true,`${id} ${op}`)
    }
  }
})

test('a successful Aim projects adjusted direct and linked damage without writing to the state',()=>{
  const s=open(0,[5,4])
  const f=s.battle,i=f.target,j=1-i
  f.foes[j].link=f.round
  f.foes[i].max=f.foes[i].hp=100
  const original=structuredClone(s)
  const card=turnPreview(s,i).rows.find(row=>row.op==='element')
  assert.deepEqual(s,original)
  assert.equal(card.direct.arcs.length,0)
  assert.equal(card.success.arcs[0].target,j)
  assert.equal(card.miss.arcs.length,0)
  action(s,['aim'])
  assert.equal(s.battle.side.ok,true)
  const damage=deckPreview(s,'element')
  assert.equal(card.success.dmg,damage.dmg)
  assert.deepEqual(card.success.arcs,damage.arcs)
  action(s,['element'])
  const fx=s.fx.find(cue=>cue.op==='element')
  assert.equal(fx.ok,true)
  assert.equal(fx.arcDamage,card.success.arcs[0].damage)

  const chain=open(0,[5,0,4]),foes=chain.battle.foes
  for(const foe of foes)foe.hp=foe.max=100
  foes.push({...foes[1],enemyId:'stormheart'})
  const target=chain.battle.target
  const branches=turnPreview(chain,target).rows.find(row=>row.op==='skill')
  assert.deepEqual(branches.direct.arcs.map(arc=>arc.damage),[5,4])
  action(chain,['skill'])
  const classHit=chain.fx.find(cue=>cue.op==='skill')
  assert.equal(classHit.ok,true)
  assert.deepEqual(classHit.chainDamage,{1:5,2:4})
  assert.deepEqual(foes.slice(1).map(foe=>foe.hp),[95,96])
})

test('incoming resistance changes harm and conditional Bind or Shove odds',()=>{
  let applied=0
  for(const [heroId,foeId,cue,kind,threshold,resistance] of [
    [6,'coilwyrm','constrict','bind',60,0],
    [2,'coilwyrm','constrict','bind',100,25],
    [0,'riveter','rivet','shove',60,20],
    [5,'stormheart','doubleSurge','shove',100,25]
  ]){
    for(let seed=0;seed<24;seed++){
      const s=open(seed,[heroId,(heroId+1)%8])
      const f=s.battle,seat=f.seats[0],p=s.party[0],hp=p.hp
      const v={kind:'foe',i:0,enemyId:foeId,cue,seat,locked:[seat],
        name:cue,raw:12,chance:100,push:kind==='shove'}
      const impact=incomingDamage(s,v,0)
      assert.equal(impact.resistance,resistance)
      const harm=projectedHarm(s,v,0)
      const result=incomingEffect(s,v,0,harm)
      assert.equal(result.kind,kind)
      assert.equal(result.chance,threshold)
      runIntent(s,v)
      assert.equal(hp-p.hp,harm)
      assert.equal(s.dice[0].chance,threshold)
      const changed=kind==='bind'?Boolean(f.gripped?.[seat]>=f.round):f.seats[0]!==seat
      assert.equal(changed,s.dice[0].ok)
      applied+=Number(changed)
    }
  }
  assert.ok(applied>0&&applied<96)
  const s=open(23),seat=s.battle.seats[0]
  const v={kind:'foe',i:0,enemyId:'lurewing',cue:'sweep',seat,locked:[seat],raw:4,push:true}
  s.battle.anchor[0]=true
  assert.equal(incomingEffect(s,v,0,3),null)
  s.battle.anchor[0]=false
  assert.equal(incomingEffect(s,v,0,0),null)
  assert.equal(incomingEffect(s,v,0,s.party[0].hp),null)
})

test('tempo round and status state replay through co-op in both turn styles',()=>{
  for(const crew of ['nixYva','brinOrrisUna','kitPipTaoUna']){
    const quick=run(0,crew,'tactical','111','tempo',{local:1,pace:0,reload:true})
    const turns=run(0,crew,'tactical','111','tempo',{local:1,pace:1,reload:true})
    assert.deepEqual(quick.s.actions,turns.s.actions.filter(([op])=>op!=='endTurn'))
    assert.deepEqual(quick.s.dice,turns.s.dice)
    assert.deepEqual(quick.s.party,turns.s.party)
    assert.deepEqual(quick.metrics,turns.metrics)
    assert.ok(turns.metrics.handoffs>0)
    const save=JSON.parse(pack(turns.s))
    assert.equal(save.version,13)
    assert.equal(save.data[12],0)
    assert.equal(save.data[13],1)
  }
  const s=open(23)
  action(s,['turnWeights',[92,100,0,0,0,0]])
  const text=pack(s),save=JSON.parse(text)
  assert.equal(save.data[12],1)
  assert.deepEqual(unpack(text),s)
  save.data[13]=2
  assert.throws(()=>unpack(encode(save.data,13)))
})

test('pinned format 11 and 12 saves retain original states and save bytes through endings',()=>{
  // Fingerprints from the planner baseline 5a9fdfc over exact save bytes and
  // state after every command, so the isolated Git object need not ship.
  const expected={
    11:'8af0528120fb3059003acc71e45d3955a5b75899f30c44f35f085480a96fa808',
    12:'11d9cc70b4de6755fdb2b4bcf559b0a4c9214475f3e7936ef50f5712cd9157a2'
  }
  const hashes={11:createHash('sha256'),12:createHash('sha256')}
  const logs=['center-empty-focus','disrupt-one-beat','finale-beacon-entered','finale-two-charts',
    'finale-two-salvages','finale-wheel-entered','wreck-gear-before-battle']
  const texts=[]
  for(const dir of ['voyages','departures']){
    const names=dir==='voyages'?logs:[...logs,'wreck-after-departure','wreck-at-cap'].sort()
    for(const name of names)texts.push(readFileSync(`${__dirname}/${dir}/${name}.json`,'utf8'))
  }
  for(const seed of [0,8]){
    const s=open(seed,[5,0,4,7],1,0,voyageSeven)
    action(s,['turnWeights',[100,100,0,0,0,0]])
    action(s,['aim'])
    texts.push(pack(s))
  }
  for(const text of texts){
    const s=unpack(text),hash=hashes[JSON.parse(text).version]
    const checkpoint=()=>hash.update(pack(s)+'\n'+JSON.stringify(s)+'\n')
    assert.equal(pack(s),text)
    checkpoint()
    let turns=0
    while(s.phase!=='end'){
      action(s,decide(s,'tactical','111'))
      checkpoint()
      assert.ok(++turns<550)
    }
  }
  for(const version of [11,12])assert.equal(hashes[version].digest('hex'),expected[version],`format ${version}`)
})
