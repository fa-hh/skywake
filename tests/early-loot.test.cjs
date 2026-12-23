'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { rules } = require('../scripts/build.cjs')
const { choose } = require('./roles-matrix.cjs')
const {
  action, battleDrops, departureGift, earlyGearDrop, encode, lootVoyage, pack,
  rolesVoyage, unpack
} = new Function(rules()+
  '\nreturn {action,battleDrops,departureGift,earlyGearDrop,encode,lootVoyage,pack,rolesVoyage,unpack}')()

test('opening gear weights favor new upgrades while a second copy can outfit another hero',()=>{
  const s=lootVoyage([0,3,0,23,4,3],1)
  s.earlyGear=[3,4]
  s.party[0].gear[1]=3
  s.bag.push(4)
  const all=Array.from({length:16},(_,i)=>earlyGearDrop(s,n=>{
    assert.equal(n,16)
    return i
  },1))
  assert.deepEqual(all,[3,3,3,4,...Array(12).fill(5)])
  s.party[1].gear[1]=3
  const unavailable=Array.from({length:14},(_,i)=>earlyGearDrop(s,n=>{
    assert.equal(n,14)
    return i
  },1))
  assert.deepEqual(unavailable,[3,4,...Array(12).fill(5)])
})

test('the first battle uses the original category and draw count, and later drops keep their old draws',()=>{
  function offer(create,wins){
    const s=create([0,3,0,23,4,3],1)
    action(s,['enter',0])
    s.wins=wins
    const bounds=[]
    const drops=battleDrops(s,n=>{
      bounds.push(n)
      return Math.floor(n*.72)
    })
    return {drops,bounds,early:s.earlyGear}
  }
  const original=offer(rolesVoyage,0)
  const opening=offer(lootVoyage,0)
  assert.deepEqual(opening.drops,original.drops)
  assert.deepEqual(opening.early,opening.drops.map(x=>x.id))
  assert.equal(opening.bounds.length,original.bounds.length)
  const late=offer(lootVoyage,2)
  assert.deepEqual(late.drops,offer(rolesVoyage,2).drops)
  assert.deepEqual(late.bounds,original.bounds)
  assert.deepEqual(late.early,[])
})

test('format 15 replays the same early offers and awards once across both co-op turn styles',()=>{
  function finish(pace){
    let s=lootVoyage([0,3,1,23,4,3,6,7],pace)
    const claims=[]
    let passes=0,stashed=false
    while(s.phase!=='end'){
      const desired=choose(s,'tactical','100')
      const cmd=desired[0]==='collect'&&!stashed?['collect',s.party.length]:desired
      if(cmd[0]==='collect'){
        const id=s.loot[0].id
        if(!stashed)stashed=true
        claims.push([s.wins,id,cmd[1]])
      }
      if(cmd[0]==='ready')passes++
      const before=s.draws
      const gift=s.phase==='room'&&cmd[0]==='roomLeave'&&s.floor<3?departureGift(s,cmd[1]):null
      const copies=gift?.item===undefined?null:s.bag.filter(id=>id===gift.item).length
      action(s,cmd)
      if(cmd[0]==='collect'||cmd[0]==='ready')assert.equal(s.draws,before)
      if(copies!==null)assert.equal(s.bag.filter(id=>id===gift.item).length,copies+1)
      if(cmd[0]==='collect'||cmd[0]==='ready'||cmd[0]==='roomLeave'||s.loot.length){
        const restored=unpack(pack(s))
        assert.deepEqual(restored,s)
        s=restored
      }
      assert.ok(s.actions.length<650)
    }
    assert.ok(passes>0)
    assert.equal(s.result,'won')
    assert.deepEqual(s.earlyGear,claims.filter(([win])=>win<=2).map(([,id])=>id))
    const saved=JSON.parse(pack(s))
    assert.equal(saved.version,15)
    assert.equal(saved.data[15],1)
    saved.data[15]=0
    assert.throws(()=>unpack(encode(saved.data,15)))
    return {claims,gear:s.party.map(h=>h.gear),actions:s.actions.filter(([op])=>op!=='endTurn')}
  }
  assert.deepEqual(finish(0),finish(1))
})
