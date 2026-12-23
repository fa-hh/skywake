'use strict'

const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { readFileSync, readdirSync } = require('node:fs')
const { test } = require('node:test')
const { rules } = require('../scripts/build.cjs')
const { g, run, decide } = require('./route-balance.cjs')
const { encode, wreckCharge } = new Function(rules()+'\nreturn {encode,wreckCharge}')()
const { action,pack,unpack }=g
const saved=name=>readFileSync(__dirname+'/voyages/'+name+'.json','utf8')
function translate(text){
  const {data,version}=JSON.parse(text)
  assert.equal(version,11)
  assert.equal(data[11],1)
  data[11]=2
  return unpack(encode(data,11))
}

test('new Wreck prep grants capped Focus before combat, once, without changing loot or draws',()=>{
  const text=saved('wreck-gear-before-battle')
  const previous=unpack(text),candidate=translate(text),lookout=translate(text)
  const before=candidate.party.map(h=>h.focus)
  const expected=before.map(x=>Math.min(x+2,3))
  assert.ok(expected.some((x,i)=>x>before[i]))
  assert.equal(wreckCharge(candidate,1),2)
  assert.equal(wreckCharge(previous,1),0)
  const draws=candidate.draws
  action(previous,['roomLeave',1])
  action(candidate,['roomLeave',1])
  action(lookout,['roomLeave',0])
  assert.equal(candidate.phase,'landing')
  assert.equal(candidate.draws,draws)
  assert.deepEqual(candidate.bag,previous.bag)
  assert.deepEqual(candidate.party.map(h=>h.focus),expected)
  for(const s of [previous,lookout])assert.deepEqual(s.party.map(h=>h.focus),before)
  assert.throws(()=>action(candidate,['roomLeave',1]))
  assert.deepEqual(unpack(pack(candidate)),candidate)
})

test('the third departure still uses only the existing finale charge',()=>{
  for(const route of [0,1]){
    const s=translate(saved('finale-two-charts'))
    assert.equal(wreckCharge(s,1),0)
    const focus=s.party.map(h=>h.focus)
    action(s,['roomLeave',route])
    assert.deepEqual(s.party.map(h=>h.focus),focus.map(x=>Math.min(x+route,3)))
    assert.equal(s.focusLog.some(e=>e.source==='Wreck charge'),false)
    assert.deepEqual(unpack(pack(s)),s)
  }
  const s=g.voyageSeven([0,3,0,13,2,5],1,2)
  let steps=0
  while(s.floor!==3||s.phase!=='room'||!s.room.result){
    action(s,decide(s,'tactical','111'))
    assert.ok(++steps<300)
  }
  const focus=s.party.map(p=>p.focus),logs=s.focusLog.filter(e=>e.source==='Wreck charge').length
  action(s,['roomLeave',1])
  assert.equal(s.finale.support,2)
  assert.deepEqual(s.party.map(p=>p.focus),focus.map(n=>Math.min(n+2,3)))
  assert.equal(s.focusLog.filter(e=>e.source==='Wreck charge').length,logs)
  assert.deepEqual(unpack(pack(s)),s)
})

test('all seven shipped format-11 revision-1 replays remain byte-for-byte compatible',()=>{
  const pinned=execFileSync('git',['show','601e7744bcc3:Skywake-7.html'],
    {cwd:__dirname,encoding:'utf8',maxBuffer:2**21})
  const baseline=new Function(pinned.split('<script>')[1].split('var Fleet=')[0]+';return {action,unpack,pack}')()
  const paths=readdirSync(__dirname+'/voyages').filter(p=>p.endsWith('.json'))
  assert.equal(paths.length,7)
  let commands=0
  for(const name of paths){
    const text=readFileSync(__dirname+'/voyages/'+name,'utf8')
    const a=baseline.unpack(text),b=unpack(text)
    assert.deepEqual(b,a,name)
    assert.equal(pack(b),text,name)
    const route=/wreck|beacon|salvages/.test(name)?'111':'000'
    while(a.phase!=='end'){
      const step=decide(a,'tactical',route)
      baseline.action(a,step)
      action(b,step)
      assert.deepEqual(b,a,name)
      assert.equal(pack(b),baseline.pack(a),name)
      assert.ok(++commands<2000)
    }
  }
  assert.ok(commands>100)
})

test('new Wreck and mixed co-op voyages agree across turn styles and reload',()=>{
  for(const crew of ['nixYva','brinOrrisUna','kitPipTaoUna'])for(const seed of [13,41])for(const route of ['011','111']){
    const a=run(seed,crew,'tactical',route,2,0,1).s
    const b=run(seed,crew,'tactical',route,2,1,1).s
    assert.deepEqual(b.actions.filter(([op])=>op!=='endTurn'),a.actions)
    for(const key of ['result','party','wins','dice','draws','coins','tea','tonics','bag','routeLedger','finale'])
      assert.deepEqual(b[key],a[key],key)
    assert.deepEqual(unpack(pack(b)),b)
    assert.ok(b.actions.some(([op])=>op==='ready'))
  }
})
