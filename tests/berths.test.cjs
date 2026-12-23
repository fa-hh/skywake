'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {rules}=require('../scripts/build.cjs')
const {action,expedition,pack,encode,unpack,berths,station,columnOf,seatName,
  paired,openSeats,risksAt,schedule,runIntent,projectedHarm,intentTargets}=new Function(
  rules()+'\nreturn {action,expedition,pack,encode,unpack,berths,station,columnOf,seatName,paired,openSeats,risksAt,schedule,runIntent,projectedHarm,intentTargets}')()
function begin(id=0,classic=false){
  const config=[0,3,0,13,id,(id+1)%8,(id+2)%8,(id+3)%8]
  const s=classic?unpack(encode([config,[],1,-1,-1,[-1,5]],5)):expedition(config,1)
  action(s,['enter',0])
  return s
}

test('four rows of two seats, all destinations playable with deterministic replay',()=>{
  assert.equal(new Set(berths.map(seatName)).size,8)
  for(const classic of [true,false])for(const q of berths){
    assert.equal(station(q),station(paired(q)))
    assert.equal(columnOf(q)+columnOf(paired(q)),1)
    assert.equal(paired(paired(q)),q)
    const s=begin(0,classic)
    for(const dest of [1,0,2,4]){
      if(openSeats(s.battle).includes(q))break
      action(s,['step',dest])
      action(s,['strike'])
      action(s,['endTurn'])
    }
    const before=s.draws
    for(const invalid of [-1,8,'7',null,...s.battle.seats])assert.throws(()=>action(s,['step',invalid]))
    action(s,['step',q])
    assert.equal(s.battle.seats[s.turn],q)
    assert.equal(s.draws,before)
    const saved=pack(s),o=JSON.parse(saved)
    assert.equal(o.version,!classic?9:q>=6?6:5)
    assert.deepEqual(unpack(saved),s)
    if(q>=6){
      assert.throws(()=>unpack(encode(o.data.slice(0,6),5)))
      o.data[6]++
      assert.throws(()=>unpack(encode(o.data,o.version)))
    }
    action(s,['strike'])
    assert.deepEqual(unpack(pack(s)),s)
  }
})

test('forecasts and damage agree on the fourth station for every trap, in either column',()=>{
  for(const classic of [true,false])for(const seat of [6,7])for(let floor=0;floor<4;floor++){
    const s=begin(0,classic),f=s.battle
    s.floor=floor
    f.seats=[paired(seat),1,2,seat]
    schedule(s)
    const trap=f.line.find(v=>v.kind==='trap')
    assert.equal(trap.seat,seat)
    assert.ok(risksAt(f,seat).includes(trap))
    assert.equal(risksAt(f,paired(seat)).includes(trap),floor%2===1)
    const list=intentTargets(s,trap).list
    assert.deepEqual(list,trap.all?[0,1,2,3]:[3])
    const health=s.party.map(h=>h.hp)
    const delta=health.map((_,j)=>list.includes(j)?projectedHarm(s,trap,j):0)
    assert.equal(delta[3],Math.max(0,trap.raw-4-(classic?0:2)))
    runIntent(s,{...trap,chance:100})
    assert.deepEqual(s.party.map((h,j)=>health[j]-h.hp),delta)
  }
})

test('Claw is single, Crush and Crosswind sweep both columns, anchors stop forced movement',()=>{
  for(const seat of [6,7])for(const move of [0,1,2]){
    const s=begin(),f=s.battle
    f.seats=[seat,paired(seat),4,5]
    f.anchor[0]=true
    const v={kind:'foe',i:0,seat,area:!!move,move,name:['Claw','Crosswind','Crush'][move],raw:8,chance:100}
    f.line=[v]
    assert.deepEqual(intentTargets(s,v).list,move?[0,1]:[0])
    runIntent(s,v)
    assert.equal(f.seats[0],seat)
    assert.equal(f.seats[1]!==paired(seat),move===1)
    assert.equal(new Set(f.seats).size,4)
  }
})

test('Lifeline tows, Watchkeeper intercepts, Warm lantern heals at Hold',()=>{
  for(const dest of [6,7]){
    const s=begin(6)
    s.party[0].path=0
    action(s,['step',dest])
    assert.ok(s.battle.seats.includes(paired(dest)))
    for(const id of [0,1]){
      const x=begin(id)
      x.battle.seats[1]=paired(dest)
      x.party[0].path=0
      x.party[1].hp=10
      action(x,['step',dest])
      if(id===1)assert.equal(x.party[1].hp,14)
      else assert.deepEqual(intentTargets(x,{kind:'foe',seat:paired(dest)}),{list:[0],intercepted:true})
    }
  }
})
