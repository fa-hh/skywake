'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {rules}=require('../scripts/build.cjs')
const {decide}=require('./route.cjs')
const {expedition,action,unpack,pack,encode}=new Function(
 rules()+'\nreturn {expedition,action,unpack,pack,encode}'
)()
const fixture=name=>fs.readFileSync(__dirname+'/fixtures/'+name+'.json','utf8')

test('save selectors distinguish stories, fair combat and fair rooms',()=>{
 const story=JSON.parse(pack(expedition([0,0,0,13,0,1],1))).data
 assert.deepEqual(story.slice(7),[1,1,0])
 const fair=JSON.parse(fixture('trap-pending')).data
 assert.deepEqual(fair.slice(7),[1,1,1])
 for(const [data,combat,rooms] of [[story,1,1],[fair,0,1],[fair,1,0],[fair,1,2],[fair,2,1]]){
  assert.throws(()=>unpack(encode([...data.slice(0,8),combat,rooms],9)))
 }
})

test('bought weapon can move between two owners without reopening a stall',()=>{
 let s=unpack(fixture('trap-pending'))
 for(const cmd of [['roomBack'],['roomPick',0],['roomBuy',1],['swap',5],['transfer',4]]){
  action(s,cmd)
  const copy=unpack(pack(s))
  assert.deepEqual(copy,s)
  s=copy
 }
 assert.deepEqual([s.coins,s.draws,s.bag,s.party.map(p=>p.gear[0])],[2,15,[9,11],[2,1,10,10]])
 const saved=pack(s)
 for(const cmd of [['roomBuy',0],['roomBuy',1],['roomBack']]){
  assert.throws(()=>action(s,cmd))
  assert.equal(pack(s),saved)
 }
})

for(const [name,steps,draws] of [
 ['combat-only-siphon',76,86],['trap-pending',128,77],
 ['shop-purchased',102,77],['artifact-spent',102,76]
])test(name+' replay retains rules and resumes through victory',()=>{
 const text=fixture(name)
 let s=unpack(text)
 assert.equal(pack(s),text)
 const flags=JSON.parse(text).data.slice(7)
 for(let i=0;i<steps;i++){
  const pending=s.phase==='room'&&s.room.choice===1&&!s.room.result
  action(s,pending?['roomResolve',0]:decide(s))
  const bytes=pack(s)
  assert.deepEqual(JSON.parse(bytes).data.slice(7),flags)
  const copy=unpack(bytes)
  assert.deepEqual(copy,s)
  s=copy
 }
 assert.deepEqual([s.phase,s.result,s.draws],['end','won',draws])
})
