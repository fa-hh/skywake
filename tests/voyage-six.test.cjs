'use strict'

const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { readFileSync, readdirSync } = require('node:fs')
const { test } = require('node:test')
const { rules } = require('../scripts/build.cjs')
const { decide } = require('./route.cjs')
const { choose, simulate, crews } = require('./voyage-six-matrix.cjs')
const game = new Function(rules() + `
return {voyageSix,expedition,action,unpack,pack,encode,runIntent,
  encounterLineup,routeReward,stormPhase,voyageIntent,advanceDeck,
  deckPreview,threatens,hero,cap,gearReady,castElement,harmFoe}
`)()
const { voyageSix, action, unpack, pack, runIntent, voyageIntent, deckPreview, hero } = game

function inBattle(ids,pace=1,local=0,seed=13){
  const s=voyageSix([0,3,local,seed,...ids],pace,1)
  if(s.pass)action(s,['ready'])
  action(s,['enter',0])
  return s
}
function replay(s){
  const text=pack(s),copy=unpack(text)
  assert.deepEqual(copy,s)
  assert.equal(pack(copy),text)
  return copy
}
function primary(s){
  action(s,['strike'])
  if(s.waiting)action(s,['endTurn'])
  if(s.pass)action(s,['ready'])
}
function addFoe(s,id){
  const e=s.battle.foes[0]
  Object.assign(e,{enemyId:id,name:id,type:id==='stormheart'?2:0,boss:id==='stormheart',hp:30,max:30})
  const v=voyageIntent(s,0,s.party.map((_,i)=>i),0)
  s.battle.line=[s.battle.line[0],v,...s.battle.line.filter(x=>x.kind==='hero'&&x.i!==s.turn)]
  s.battle.target=0
  return {e,v}
}

test('new format only marks newly commissioned voyages and old saves continue byte-for-byte',()=>{
  const base=execFileSync('git',['show','e8802fb556dc:Skywake-5.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:2**21})
  const old=new Function(base.split('<script>')[1].split('var Fleet=')[0]+'\nreturn {unpack,pack,action}')()
  const files=readdirSync(__dirname+'/fixtures').filter(name=>name.endsWith('.json')&&
    JSON.parse(readFileSync(__dirname+'/fixtures/'+name,'utf8')).version<10)
  assert.ok(files.length>=14)
  for(const name of files){
    const text=readFileSync(__dirname+'/fixtures/'+name,'utf8')
    const a=old.unpack(text),b=unpack(text)
    assert.deepEqual(a,b,name)
    assert.equal(pack(b),old.pack(a),name)
    let turns=0
    while(a.phase!=='end'){
      const command=a.phase==='room'&&!a.pass&&a.room.result===null&&a.room.choice!==null
        ?['roomResolve',a.room.choice===2?a.party.findIndex(p=>p.hp>0&&p.hp<game.cap(a,p)):0]
        :decide(a)
      old.action(a,command)
      action(b,command)
      assert.deepEqual(b,a,name)
      assert.equal(pack(b),old.pack(a),name)
      assert.ok(++turns<400)
    }
  }
  const s=inBattle([2,5])
  const wire=JSON.parse(pack(replay(s)))
  assert.equal(wire.version,10)
  assert.deepEqual(wire.data.slice(8),[1,1,1])
  wire.data[10]=0
  assert.throws(()=>unpack(game.encode(wire.data,10)))
  assert.equal(JSON.parse(pack(game.expedition([0,3,0,13,2,5],1))).version,9)
})

test('Constrict locks both berths and can be evaded, warded or interrupted without Kit',()=>{
  for(const answer of ['step','guard','disrupt']){
    const s=inBattle([0,1]),{v}=addFoe(s,'coilwyrm')
    const f=s.battle,q=f.seats[s.turn]
    assert.equal(v.cue,'constrict')
    assert.equal(f.seats.filter(seat=>game.threatens(v,seat)).length,1)
    v.chance=100
    const hp=hero(s).hp
    if(answer==='step'){
      const safe=[0,1,2,3,4,5,6,7].find(n=>!f.seats.includes(n)&&!game.threatens(v,n))
      action(s,['step',safe])
      assert.equal(v.seat,q)
      const draws=s.draws
      runIntent(s,v)
      assert.equal(s.draws,draws)
    }else{
      const focus=hero(s).focus
      action(s,[answer])
      runIntent(s,v)
      if(answer==='disrupt'){
        assert.equal(hero(s).focus,focus-1)
        assert.equal(s.draws,0)
        assert.ok(v.cancel)
      }else assert.equal(s.draws,1)
    }
    assert.equal(hero(s).hp,hp)
  }
  const s=inBattle([1,5]),{v}=addFoe(s,'coilwyrm')
  const damage=deckPreview(s,'strike').dmg
  runIntent(s,{...v,chance:100})
  assert.equal(deckPreview(s,'strike').dmg,damage-2)
  s.battle.round+=2
  assert.equal(deckPreview(s,'strike').dmg,damage)
})

test('Riveter cover and Lurewing decoy expose different attack and setup counters',()=>{
  const s=inBattle([3,5]),{e,v}=addFoe(s,'riveter')
  const normal=deckPreview(s,'strike').dmg
  runIntent(s,v)
  assert.equal(s.draws,0)
  assert.ok(e.fortified&&s.battle.foes[1].fortified)
  assert.equal(deckPreview(s,'strike').dmg,normal-3)
  const start=s.battle.seats[0]
  s.battle.seats[0]=5
  assert.equal(deckPreview(s,'strike').dmg,normal+2)
  s.battle.seats[0]=start
  action(s,['talent'])
  assert.equal(e.fortified,false)
  assert.equal(deckPreview(s,'strike').dmg,normal+3)
  const l=inBattle([5,6]),decoy=addFoe(l,'lurewing')
  const before=deckPreview(l,'skill').dmg
  runIntent(l,decoy.v)
  assert.ok(decoy.e.decoy)
  assert.equal(deckPreview(l,'skill').dmg,before-4)
  action(l,['talent'])
  assert.equal(decoy.e.decoy,false)
  assert.equal(deckPreview(l,'skill').dmg,before+3)
  assert.equal(game.gearReady(l),false)
  assert.throws(()=>action(l,['element']))
  const arc=inBattle([5,7]),target=addFoe(arc,'lurewing')
  runIntent(arc,target.v)
  arc.battle.target=1
  for(const foe of arc.battle.foes)foe.link=arc.battle.round+1
  game.castElement(arc,{chain:[]})
  assert.equal(target.e.decoy,false)
})

test('Stormheart threshold announces its next phase while the current rows stay locked',()=>{
  const s=inBattle([2,7]),{e,v}=addFoe(s,'stormheart')
  assert.equal(v.cue,'staticWake')
  assert.equal(game.stormPhase(e),0)
  game.harmFoe(s,0,10)
  assert.equal(v.cue,'staticWake')
  assert.equal(game.stormPhase(e),1)
  assert.equal(s.fx.at(-1).cue,'phaseShift')
  assert.equal(s.fx.at(-1).phase,1)
  const next=voyageIntent(s,0,[0,1],0)
  assert.equal(next.cue,'doubleSurge')
  assert.equal(new Set(next.rows).size,2)
  game.harmFoe(s,0,10)
  const last=voyageIntent(s,0,[0,1],0)
  assert.equal(last.cue,'heartbreak')
  assert.ok(last.all)
  s.battle.line[1]=last
  action(s,['disrupt'])
  assert.ok(last.cancel)
  assert.equal(s.draws,0)
  assert.equal(s.fx[0].enemyId,'stormheart')
  assert.equal(s.fx[0].cue,'heartbreak')
})

test('all eight class talents apply individual costs and can hand off payoffs',()=>{
  const shelter=inBattle([0,1])
  action(shelter,['talent'])
  assert.equal(shelter.battle.shelter,4)
  const normal=deckPreview(inBattle([0,1]),'strike').dmg
  assert.equal(deckPreview(shelter,'strike').dmg,normal-2)
  assert.throws(()=>action(shelter,['talent']))
  replay(shelter)

  const foretell=inBattle([1,2]),e=foretell.battle.foes[0]
  action(foretell,['talent'])
  assert.equal(e.sight.by,0)
  foretell.turn=1;foretell.battle.side=null
  const chance=deckPreview(foretell,'strike').chance
  const sight=e.sight
  delete e.sight
  assert.equal(chance,Math.min(100,deckPreview(foretell,'strike').chance+12))
  e.sight=sight
  action(foretell,['strike'])
  assert.equal(e.sight,undefined)

  const lunge=inBattle([2,5]),outside=3
  const base=deckPreview(lunge,'strike')
  action(lunge,['talent',outside])
  assert.equal(lunge.battle.seats[0],outside)
  assert.equal(deckPreview(lunge,'strike').dmg,base.dmg+4)
  assert.equal(deckPreview(lunge,'strike').chance,base.chance-8)
  replay(lunge)

  const cutter=inBattle([4,7]),hook=addFoe(cutter,'coilwyrm')
  const hit=deckPreview(cutter,'strike').dmg
  action(cutter,['talent'])
  assert.ok(hook.v.cancel)
  assert.equal(hero(cutter).focus,2)
  assert.equal(deckPreview(cutter,'strike').dmg,hit-3)

  const pin=inBattle([6,2]),mark=pin.battle.foes[0]
  action(pin,['talent'])
  assert.equal(hero(pin).focus,1)
  const setup=mark.pin
  pin.turn=1;pin.battle.side=null
  const aided=deckPreview(pin,'strike').dmg
  delete mark.pin
  assert.equal(deckPreview(pin,'strike').dmg,aided-4)
  mark.pin=setup

  const note=inBattle([7,2],1,1)
  action(note,['talent',1])
  assert.deepEqual(note.party.map(p=>p.focus),[1,3])
  replay(note)
  primary(note)
  assert.equal(note.turn,1)
})

test('routes preview stable seeded lineups and deliver exactly one delayed reward',()=>{
  const seed=13
  const start=()=>voyageSix([0,3,1,seed,4,3,6,7],1,1)
  let room=start()
  while(room.phase!=='room')action(room,choose(room,'basic',0))
  if(room.pass)action(room,['ready'])
  action(room,['roomPick',0])
  room=replay(room)
  const taken=[]
  for(const n of [0,1]){
    let s=replay(room)
    const encounter=game.encounterLineup(s,null,n),reward=game.routeReward(s,n)
    action(s,['roomLeave',n])
    assert.throws(()=>action(s,['roomLeave',1-n]))
    s=replay(s)
    action(s,['enter',1])
    assert.deepEqual(s.battle.foes.map(v=>v.enemyId),encounter)
    while(s.phase==='battle'){
      action(s,choose(s,'counters',n))
      assert.ok(s.actions.length<200)
    }
    assert.equal(s.phase,'loot')
    assert.ok(s.log.some(line=>line.endsWith(reward.label+'.')))
    taken.push(s)
    replay(s)
  }
  assert.equal(taken[0].loot.length,2+Number(!!game.routeReward(room,0).gear))
  assert.equal(taken[1].loot.length,3+Number(!!game.routeReward(room,1).gear))
})

test('matched Quick and Turn-based runs keep combat, room rewards and handoffs synchronized',()=>{
  for(const ids of Object.values(crews))for(const route of [0,1])for(const seed of [13,41,97]){
    const a=simulate(seed,ids,'counters',route,0,1)
    const b=simulate(seed,ids,'counters',route,1,1)
    assert.equal(a.s.result,b.s.result)
    assert.equal(a.s.floor,b.s.floor)
    for(const key of ['party','coins','tea','tonics','bag','dice','draws','artifact','wins'])
      assert.deepEqual(a.s[key],b.s[key],key)
    assert.deepEqual(a.s.actions,b.s.actions.filter(([op])=>op!=='endTurn'))
    assert.ok(a.s.actions.some(([op])=>op==='ready'))
    replay(a.s);replay(b.s)
  }
})

test('new story voyages retain their map, beacon and final boss progression',()=>{
  for(const mode of [0,1,2])for(const story of [0,1,2]){
    const s=voyageSix([story,mode,0,13,4,5,6,7],0)
    let boss=false
    while(s.phase!=='end'){
      const e=s.battle?.foes[0]
      if(e?.boss){
        assert.equal(e.enemyId,'stormheart')
        boss=true
      }
      assert.notEqual(s.phase,'room')
      action(s,decide(s))
      assert.ok(s.actions.length<400)
    }
    assert.ok(boss)
    assert.equal(s.result,'won')
    replay(s)
  }
})

test('all seven Skywake 6 saves reproduce the fixture generator byte for byte',()=>{
  const examples=require('./voyage-six-fixtures.cjs').fixtures()
  assert.equal(Object.keys(examples).length,7)
  for(const [name,text] of Object.entries(examples)){
    assert.equal(readFileSync(__dirname+'/fixtures/'+name+'.json','utf8'),text)
    assert.equal(pack(unpack(text)),text)
  }
})
