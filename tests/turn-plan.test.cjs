'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { rules } = require('../scripts/build.cjs')

const {
  action, canPlanTurn, deckPreview, encode, gear, hero, pack,
  plannedPrimary, turnPreview, unpack, voyageSeven, weightedOptions, weightedOrders
}=new Function(rules()+'\nreturn {action,canPlanTurn,deckPreview,encode,gear,hero,pack,plannedPrimary,turnPreview,unpack,voyageSeven,weightedOptions,weightedOrders}')()

function battle({seed=23,pace=1,local=0,crew=[2,5]}={}){
  const s=voyageSeven([0,3,local,seed,...crew],pace)
  if(local)action(s,['ready'])
  action(s,['enter',0])
  return s
}
const preview=(s,target,op)=>turnPreview(s,target).rows.find(row=>row.op===op)
const weights=(aim,strike=0,block=0,skill=0,gear=0,center=0)=>['turnWeights',[aim,strike,block,skill,gear,center]]

function playPlan(s,target){
  const {op,aim}=weightedOrders(s,target)
  if(target!==s.battle.target)action(s,['target',target])
  if(aim)action(s,['aim'])
  action(s,plannedPrimary(s,target,op))
}

for(const [seed,aimRoll,strikeRoll,threshold,damage] of [[0,50,20,85,8],[8,93,31,75,5]]){
  test(`Yva's Lurewing forecast and committed rolls match research seed ${seed}`,()=>{
    const s=battle({seed,crew:[5,0,4,7]})
    assert.equal(s.battle.foes[0].enemyId,'lurewing')
    const result=preview(s,0,'strike')
    const detail=v=>[v.chance,v.dmg]
    assert.deepEqual(detail(result.direct),[75,5])
    assert.deepEqual(detail(result.success),[85,8])
    assert.deepEqual(detail(result.miss),[75,5])
    if(s.battle.target!==0)action(s,['target',0])
    action(s,['aim'])
    assert.deepEqual([s.dice[0].value,s.dice[0].chance],[aimRoll,92])
    const reloaded=unpack(pack(s))
    for(const run of [s,reloaded]){
      action(run,['strike'])
      assert.deepEqual([run.dice[0].value,run.dice[0].chance],[strikeRoll,threshold])
      assert.equal(run.fx.find(cue=>cue.op==='strike').dmg,damage)
    }
    assert.equal(pack(reloaded),pack(s))
  })
}

test('scouting another target predicts the actual Aim success and miss branches without committing',()=>{
  const seen=new Set()
  for(let seed=1;seed<64&&seen.size<2;seed++){
    const s=battle({seed})
    const target=1-s.battle.target
    const before=structuredClone(s)
    const plan=preview(s,target,'strike')
    assert.deepEqual(s,before)
    assert.ok(plan.success.chance>=plan.direct.chance)
    assert.deepEqual(plan.miss,plan.direct)
    const solo=unpack(pack(s))
    action(solo,['target',target])
    assert.equal(plan.direct.dmg,deckPreview(solo,'strike').dmg)
    assert.equal(plan.direct.chance,deckPreview(solo,'strike').chance)
    action(solo,['aim'])
    const ok=solo.battle.side.ok
    const branch=ok?plan.success:plan.miss
    seen.add(ok)
    assert.equal(branch.dmg,deckPreview(solo,'strike').dmg)
    assert.equal(branch.chance,deckPreview(solo,'strike').chance)
    assert.equal(plan.combined,(92*plan.success.chance+8*plan.miss.chance)/100)
    assert.equal(turnPreview(solo,target).aim,null)
    action(solo,['strike'])
    assert.equal(solo.dice[0].chance,branch.chance)
  }
  assert.equal(seen.size,2)
})

test('conditional previews respect decoy, Quarry, class links and hard hit bounds',()=>{
  const s=battle({crew:[6,5]})
  const target=s.battle.target
  const foe=s.battle.foes[target]
  hero(s).path=1
  foe.decoy=true
  s.battle.seats[s.turn]=1
  const plausible=preview(s,target,'strike')
  assert.equal(plausible.success.chance,100)
  assert.ok(plausible.success.dmg>plausible.direct.dmg)
  assert.equal(plausible.miss.dmg,plausible.direct.dmg)
  assert.equal(foe.decoy,true)
  assert.equal(foe.quarry,0)
  const index=gear.push({name:'Test gear',acc:-200})-1
  try{
    hero(s).gear[1]=index
    const impaired=preview(s,target,'strike')
    assert.equal(impaired.direct.chance,0)
    assert.equal(impaired.combined,0)
  }finally{gear.pop()}
  const arc=battle({crew:[5,2]})
  const j=arc.battle.target,k=1-j
  arc.battle.foes[k].link=arc.battle.round
  const gearPlan=preview(arc,j,'element')
  assert.equal(gearPlan.direct.arc,undefined)
  assert.deepEqual(gearPlan.success.arc,{target:k,dmg:6})
})

test('legal options filter dead targets, spent secondary, unavailable Class, Center and Gear',()=>{
  const s=battle()
  const target=s.battle.target
  hero(s).focus=1
  assert.equal(preview(s,target,'skill'),undefined)
  assert.equal(preview(s,target,'center').direct.focus,2)
  assert.equal(preview(s,target,'center').success.focus,1)
  hero(s).focus=3
  s.battle.cooled[s.turn]=s.battle.round
  assert.ok(preview(s,target,'skill'))
  assert.equal(preview(s,target,'center'),undefined)
  assert.equal(preview(s,target,'element'),undefined)
  s.battle.side={op:'disrupt',ok:true}
  assert.equal(turnPreview(s,target).aim,null)
  assert.equal(preview(s,target,'skill'),undefined)
  assert.equal(turnPreview(s,-1),null)
  assert.equal(turnPreview(s,'0'),null)
  s.battle.foes[target].hp=0
  assert.equal(turnPreview(s,target),null)
})

test('weights are opt-in, filter illegal moves, and respect 0 and 100 without affecting hit odds',()=>{
  const s=battle(),target=s.battle.target
  assert.equal(weightedOrders(s,target),null)
  const before=structuredClone(s)
  for(const order of [['weightedTurn',target],weights(-1),weights(0,101),['turnWeights',[100]],['turnWeights',[0,0,0,0,0,'10']]]){
    assert.throws(()=>action(s,order),/Invalid voyage/)
    assert.deepEqual(s,before)
  }
  hero(s).focus=1
  action(s,weights(100,0,0,100))
  assert.deepEqual(weightedOptions(s,target),[])
  assert.throws(()=>action(s,['weightedTurn',target]))
  action(s,weights(0,100,0,100))
  assert.deepEqual(weightedOptions(s,target),[{op:'strike',weight:100}])
  assert.deepEqual(weightedOrders(s,target),{op:'strike',aim:false})
  assert.equal(s.draws,before.draws)
  const strike=preview(s,target,'strike').direct
  playPlan(s,target)
  assert.equal(s.draws,before.draws+1)
  assert.equal(s.dice[0].chance,strike.chance)
  assert.ok(strike.chance<100)

  const aimed=battle(),j=1-aimed.battle.target
  action(aimed,weights(100,100))
  assert.deepEqual(weightedOrders(aimed,j),{op:'strike',aim:true})
  const initial=aimed.draws
  playPlan(aimed,j)
  assert.equal(aimed.draws,initial+2)
  assert.equal(aimed.dice[1].label,'Aim')
  assert.ok(aimed.fx.some(cue=>cue.op==='strike'&&cue.i===j))
  assert.deepEqual(unpack(pack(aimed)),aimed)

  const block=battle(),i=block.battle.target,draws=block.draws
  action(block,weights(100,0,100))
  assert.deepEqual(weightedOrders(block,i),{op:'guard',aim:false})
  playPlan(block,i)
  assert.equal(block.waiting.op,'guard')
  assert.equal(block.draws,draws)
})

test('weighted choices are reproducible, both positive choices can win, and a manual override is honored',()=>{
  const picked=new Set()
  for(let seed=1;seed<=60;seed++){
    const s=battle({seed}),target=s.battle.target
    action(s,weights(33,25,75))
    const stored=pack(s)
    const planned=weightedOrders(s,target)
    const restored=unpack(stored)
    assert.deepEqual(weightedOrders(restored,target),planned)
    assert.equal(pack(s),stored)
    playPlan(s,target)
    playPlan(restored,target)
    assert.deepEqual(restored,s)
    picked.add(planned.op)
  }
  assert.deepEqual(picked,new Set(['strike','guard']))
  const s=battle()
  action(s,weights(100,100))
  action(s,['guard'])
  assert.equal(s.waiting.op,'guard')
  assert.equal(s.dice[0],undefined)
  assert.equal(weightedOrders(s,s.battle.target),null)
})

test('assisted and manual orders replay the same combat and recheck eligibility after Aim',()=>{
  const manual=battle({crew:[1,5,0]})
  const target=1-manual.battle.target
  action(manual,weights(100,0,0,0,100))
  const assisted=unpack(pack(manual))
  assert.deepEqual(weightedOptions(assisted,target),[{op:'element',weight:100}])
  assert.deepEqual(plannedPrimary(assisted,target,'element'),['element',assisted.turn])
  playPlan(assisted,target)
  action(manual,['target',target])
  action(manual,['aim'])
  const reloaded=unpack(pack(manual))
  assert.notEqual(turnPreview(reloaded,target).rows.length,0)
  assert.equal(turnPreview(reloaded,target).aim,null)
  const wrapped=reloaded.battle.cooled[reloaded.turn]
  reloaded.battle.cooled[reloaded.turn]=reloaded.battle.round
  assert.equal(plannedPrimary(reloaded,target,'element'),null)
  reloaded.battle.cooled[reloaded.turn]=wrapped
  action(reloaded,['element',0])
  assert.deepEqual(assisted,reloaded)
})

test('pass-and-play requires Ready and a separate active hero choice in either turn style',()=>{
  for(const pace of [0,1]){
    const s=battle({pace,local:1})
    action(s,weights(0,0,100))
    playPlan(s,s.battle.target)
    if(pace)action(s,['endTurn'])
    assert.equal(s.pass,true)
    assert.equal(s.turn,1)
    const restored=unpack(pack(s))
    assert.deepEqual(restored,s)
    assert.equal(canPlanTurn(restored),false)
    assert.throws(()=>action(restored,weights(100,100)))
    assert.equal(weightedOrders(restored,restored.battle.target),null)
    action(restored,['ready'])
    assert.equal(weightedOrders(restored,restored.battle.target),null)
    action(restored,weights(100,100))
    assert.deepEqual(restored.turnWeights,[[0,0,100,0,0,0],[100,100,0,0,0,0]])
    assert.deepEqual(unpack(pack(restored)),restored)
  }
})

test('a configured save adds its own format marker, and manual voyages keep original save bytes',()=>{
  const s=battle()
  const original=pack(s)
  const manual=JSON.parse(original)
  assert.equal(manual.version,11)
  assert.equal(pack(unpack(original)),original)
  action(s,weights(0,100))
  const active=JSON.parse(pack(s))
  assert.equal(active.version,12)
  assert.equal(active.data[11],manual.data[11])
  assert.equal(active.data[12],1)
  assert.deepEqual(unpack(pack(s)),s)
  assert.throws(()=>unpack(encode(active.data.slice(0,12),11)))
  active.data[12]=2
  assert.throws(()=>unpack(encode(active.data,12)))
})
