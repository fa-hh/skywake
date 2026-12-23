'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { rules } = require('../scripts/build.cjs')
const { g,run,crews } = require('./roles-matrix.cjs')
const { encode,intentTargets,openSeats,planSequence,projectedHarm,roleEdge,runIntent,threatens } = new Function(rules()+
  '\nreturn {encode,intentTargets,openSeats,planSequence,projectedHarm,roleEdge,runIntent,threatens}')()

function open(id,seed=140,edition=g.rolesVoyage){
  const s=edition([0,3,0,seed,id,(id+1)%8],1)
  g.action(s,['enter',0])
  return s
}

test('all eight role triggers appear in the shared forecast and change the matching order',()=>{
  const situations=[
    ['guard',3,s=>{
      const {line,seats}=s.battle
      line.splice(1,0,{kind:'foe',i:0,locked:[seats[1]],seat:seats[1],raw:8,chance:100})
    }],
    ['skill',10,s=>s.party[1].hp--],
    ['strike',16,s=>g.action(s,['step',openSeats(s.battle).find(q=>q===3)])],
    ['skill',8,s=>s.battle.foes[s.battle.target].fortified=true],
    ['skill',12,s=>{
      const f=s.battle
      f.line.splice(1,0,{kind:'foe',i:f.target,channel:true,name:'Special'})
    }],
    ['skill',8,s=>s.battle.foes[s.battle.target].link=s.battle.round],
    ['skill',8,s=>g.action(s,['step',1])],
    ['skill',10,s=>s.party[1].focus=1]
  ]
  for(const [id,[op,edge,prepare]] of situations.entries()){
    const s=open(id)
    const { battle:f }=s
    // Omit ambient specials and traps so each test turns on its own trigger.
    f.line.length=1
    f.foes[f.target].hp=f.foes[f.target].max=100
    assert.equal(roleEdge(s,op),null)
    prepare(s)
    const saved=structuredClone(s)
    const a=g.deckPreview(s,op)
    const neutral=g.deckPreview({...s,rolesRules:0},op)
    const card=g.turnPreview(s,f.target).rows.find(row=>row.op===op).direct
    assert.equal(card.role,a.role)
    assert.match(a.role,new RegExp('\\+'+edge+' (pp|ward)'))
    assert.deepEqual(s,saved)
    const applied=roleEdge(s,op)
    if(op==='guard'){
      assert.equal(a.ward-neutral.ward,edge)
      f.blocks=2
      assert.equal(g.deckPreview(s,op).role,undefined)
      f.blocks=0
    }else{
      assert.equal(applied.hit,edge)
      assert.equal(g.deckPreview({...s,rolesRules:1},op).chance,card.chance)
    }
    if(id===3){
      f.foes[f.target].fortified=false
      assert.equal(g.deckPreview(s,op).dmg,a.dmg)
      f.foes[f.target].fortified=true
    }
    if(id===7)s.party[1].hp=0
    const beforeDraws=s.draws
    g.action(s,[op])
    assert.equal(s.waiting?.op,op)
    if(op==='guard')assert.equal(f.cover,a.ward)
    else{
      const roll=s.dice[s.draws-beforeDraws-1]
      assert.equal(roll.chance,a.chance)
      assert.equal(s.waiting.dmg,roll.ok?a.dmg:0)
      if(id===7){
        assert.ok(roll.ok)
        assert.equal(s.party[1].hp,12)
      }
    }
  }
})

test('equipment gives real competing choices and format 13 keeps its original values',()=>{
  const s=open(5),h=s.party[0],base=g.ratings(s,h)
  const withItem=(id,state=s)=>g.ratings(state,{...h,gear:[id,null,null]})
  const steel=withItem(0),bow=withItem(1),rod=withItem(2)
  assert.equal(steel.strike-base.strike,3)
  assert.equal(steel.strikeHit-base.strikeHit,-4)
  assert.equal(bow.strike,base.strike)
  assert.equal(bow.strikeHit-base.strikeHit,10)
  assert.equal(bow.skillHit,base.skillHit)
  assert.equal(rod.skill-base.skill,4)
  assert.equal(rod.skillHit-base.skillHit,8)
  assert.equal(rod.strikeHit-base.strikeHit,-5)
  const legacy=open(5,140,g.tempoVoyage)
  assert.equal(withItem(0,legacy).strike-g.ratings(legacy,legacy.party[0]).strike,2)
  assert.equal(withItem(1,legacy).skillHit-g.ratings(legacy,legacy.party[0]).skillHit,8)
})

test('new patterns cover every family, lock their shapes, and use no combat rolls to schedule',()=>{
  const seen=new Set()
  for(let seed=0;seed<80;seed++){
    const s=open(0,seed),f=s.battle
    assert.equal(s.draws,0)
    for(let i=0;i<4;i++){
      const id=['coilwyrm','riveter','lurewing','stormheart'][i]
      f.foes[0].enemyId=id
      for(let round=0;round<4;round++){
        f.round=round
        const intents=planSequence(s,0,[0,1],0)
        const special=intents.find(v=>['pincerCoil','seamShot','lowPass','ventCycle'].includes(v.variant))
        if(!special)continue
        seen.add(id)
        assert.equal(special.timing.durationMs,2*special.timing.impactMs)
        assert.equal(special.channel,true)
        const berths=[0,1,2,3,4,5,6,7]
        const before=berths.filter(q=>threatens(special,q))
        assert.equal(before.length,[3,2,1,4][i])
        const old=f.seats[0]
        f.seats[0]=openSeats(f)[0]
        assert.deepEqual(berths.filter(q=>threatens(special,q)),before)
        f.seats[0]=old
      }
    }
    assert.equal(s.draws,0)
  }
  assert.equal(seen.size,4)
})

test('all four new locked patterns resolve their advertised odds and damage after a Step',()=>{
  const seen=new Set()
  for(let seed=0;seed<16;seed++)for(const id of ['coilwyrm','riveter','lurewing','stormheart']){
    const s=open(0,seed),f=s.battle
    f.foes[0].enemyId=id
    const variant=['pincerCoil','seamShot','lowPass','ventCycle']
    const rounds=[0,1,2,3].map(round=>{
      f.round=round
      return planSequence(s,0,[0,1],0).find(v=>variant.includes(v.variant))
    })
    f.round=rounds.findIndex(Boolean)
    const intent=rounds[f.round]
    assert.ok(intent)
    const vacant=id==='lurewing'?openSeats(f).find(q=>!threatens(intent,q)):openSeats(f).find(q=>threatens(intent,q))
    if(vacant!=null&&(id!=='lurewing'||seed%2===0))g.action(s,['step',vacant])
    const {list}=intentTargets(s,intent)
    const hp=s.party.map(h=>h.hp)
    const forecast=list.map(i=>[i,projectedHarm(s,intent,i)])
    const draws=s.draws
    runIntent(s,intent)
    const actual=s.fx.find(v=>v.intentId===intent.intentId)
    assert.equal(actual.variant,intent.variant)
    if(list.length){
      const roll=s.dice[s.draws-draws-1]
      assert.equal(roll.chance,intent.chance)
      assert.equal(actual.ok,roll.value<=intent.chance)
      assert.deepEqual(actual.struck,actual.ok?forecast:[])
      for(const [i,dmg] of forecast)assert.equal(hp[i]-s.party[i].hp,actual.ok?dmg:0)
      seen.add(id+(actual.ok?':hit':':miss'))
    }else{
      assert.equal(s.draws,draws)
      assert.equal(actual.op,'evade')
    }
  }
  for(const id of ['coilwyrm','riveter','lurewing','stormheart'])assert.ok(seen.has(id+':hit'))
})

test('format 14 reloads every choice and local handoff in both turn styles',()=>{
  for(const crew of Object.keys(crews)){
    const quick=run(0,crew,'tactical','011','roles',{pace:0,local:1,reload:true})
    const manual=run(0,crew,'tactical','011','roles',{pace:1,local:1,reload:true})
    assert.deepEqual(quick.s.actions,manual.s.actions.filter(([op])=>op!=='endTurn'))
    assert.deepEqual(quick.s.party,manual.s.party)
    assert.deepEqual(quick.s.dice,manual.s.dice)
    assert.ok(manual.metrics.handoffs>0&&manual.metrics.waits>0)
  }
  const s=open(5)
  g.action(s,['turnWeights',[100,0,0,0,100,0]])
  const saved=g.pack(s),o=JSON.parse(saved)
  assert.equal(o.version,14)
  assert.deepEqual(o.data.slice(12),[1,1,1])
  assert.deepEqual(g.weightedOrders(s,s.battle.target),{op:'element',aim:true})
  assert.deepEqual(g.unpack(saved),s)
  o.data[14]=0
  assert.throws(()=>g.unpack(encode(o.data,14)))
})
