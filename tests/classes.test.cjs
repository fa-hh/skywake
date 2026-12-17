'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {rules}=require('../scripts/build.cjs')
const {decide}=require('./route.cjs')
const {expedition,action,unpack,pack,encode,roll,ratings,deckPreview,projectedHarm,runIntent}=new Function(
 rules()+'\nreturn {expedition,action,unpack,pack,encode,roll,ratings,deckPreview,projectedHarm,runIntent}')()
const base=[
 // Strike, class, incoming foe guard, trap guard
 [82,79,2,0],[90,94,0,0],[86,76,0,0],[84,85,1,2],
 [88,81,0,4],[80,87,0,0],[96,89,0,1],[89,86,1,0]
]
const fixture=name=>readFileSync(__dirname+'/fixtures/'+name+'.json','utf8')
function start(id,seed=1){
 const s=expedition([0,3,0,seed,id,(id+1)%8,(id+2)%8,(id+3)%8],1,0)
 action(s,['enter',0])
 return s
}
// Select real first-draw seeds for the exact threshold and one point above.
const seeds=[]
for(let n=0;n<5000;n++){
 const s={seed:n,draws:0,dice:[],log:[]}
 roll(s,'seed',100)
 seeds[s.dice[0].value]=n
}
test('all primary roll boundaries use final ratings after evasion, equipment and position',t=>{
 let checks=0
 for(const [id,[strike,skill]] of base.entries())
 for(const op of ['strike','skill','element'])
 for(const enemy of [0,1,2])for(const boss of [true,false])
 for(const q of [0,1,3,6])for(const weapon of [9,1,2])
 for(const aimed of [false,true]){
  const accuracy=op==='strike'?strike:op==='skill'?skill:strike+[0,2,-2][weapon%3]
  const chance=Math.min(100,accuracy+(weapon===1?8:0)+(aimed?20:0)+(q===1?10:0)-[0,6,3][enemy]-(boss?4:0))
  for(const value of [chance,chance+1]){
   if(value>100)continue
   assert.ok(Number.isInteger(seeds[value]))
   const s=start(id,seeds[value]),f=s.battle
   f.seats[0]=q
   s.party[0].gear[0]=weapon
   Object.assign(f.foes[0],{type:enemy,boss})
   if(aimed)f.side={op:'aim',ok:true,aim:0}
   const shown=deckPreview(s,op)
   assert.equal(shown.chance,chance)
   action(s,op==='element'&&weapon===1?[op,0]:[op])
   const r=s.dice[0]
   assert.deepEqual([r.chance,r.value,r.ok],[chance,value,value<=chance])
   assert.equal(s.waiting.dmg,r.ok?shown.dmg:0)
   assert.equal(s.draws,1)
   checks++
  }
 }
 t.diagnostic(checks+' threshold rolls')
})

test('foe and trap protection stack with worn armor but never negate fatigue',()=>{
 for(const [id,[,,foe,hazard]] of base.entries()){
  for(const trap of [true,false]){
   const s=start(id),f=s.battle
   f.seats[0]=1
   const p=s.party[0],hp=p.hp
   p.gear[1]=5
   const v={kind:trap?'trap':'foe',seat:1,name:'Check',raw:12,i:0,move:0,chance:100}
   const expected=12-1-(trap?hazard+4:foe)
   assert.equal(projectedHarm(s,v,0),expected)
   runIntent(s,v)
   assert.equal(p.hp,hp-expected)
  }
  const s=start(id),hp=s.party[0].hp
  s.battle.blocks=2
  action(s,['guard'])
  assert.equal(s.party[0].hp,hp-3)
  assert.equal(s.draws,0)
 }
})

test('eight class traits, including conditions, caps and support on hit only',()=>{
 const good=id=>start(id,seeds[1])
 const brin=good(0)
 assert.equal(deckPreview(brin,'strike').dmg,7)
 action(brin,['step',1])
 assert.equal(deckPreview(brin,'strike').dmg,5)
 for(const hit of [true,false]){
  const orris=start(1,seeds[hit?1:100])
  orris.party[0].hp=1
  orris.party[1].hp=0
  orris.party[2].hp=29
  action(orris,['strike'])
  assert.deepEqual(orris.party.map(p=>p.hp),[1,0,hit?30:29,30])
  const una=start(7,seeds[hit?1:100])
  action(una,['strike'])
  assert.equal(una.battle.cover,hit?2:0)
 }
 const ward=good(7)
 ward.battle.cover=9
 action(ward,['strike'])
 assert.equal(ward.battle.cover,9)
 const nix=good(2)
 action(nix,['step',3])
 assert.equal(deckPreview(nix,'skill').chance,88)
 nix.party[0].path=0
 assert.equal(deckPreview(nix,'strike').dmg,11)
 const pip=good(3)
 assert.equal(deckPreview(pip,'element').dmg,7)
 assert.equal(deckPreview(pip,'strike').dmg,5)
 const kit=good(4)
 action(kit,['snip'])
 assert.equal(kit.dice[0].chance,100)
 assert.equal(deckPreview(kit,'strike').dmg,8)
 const yva=good(5)
 action(yva,['aim'])
 assert.equal(deckPreview(yva,'strike').dmg,10)
 action(yva,['target',1])
 assert.equal(deckPreview(yva,'strike').dmg,5)
 const tao=good(6)
 assert.equal(deckPreview(tao,'strike').dmg,8)
 tao.battle.foes[0].hp--
 assert.equal(deckPreview(tao,'strike').dmg,6)
})

test('new and old rule markers round-trip without a free roll or a silent switch',()=>{
 for(const name of ['lantern-pier','rocket-garden','storm-rod','hold-midturn','static','overload']){
  const text=fixture(name),s=unpack(text),v=JSON.parse(text).version
  assert.equal(pack(s),text)
  assert.equal(Boolean(s.classRules),v===7)
  const p=s.party[0]
  if(v<7)assert.equal(ratings(s,p).strikeHit,88+(p.gear.includes(6)?12:0)+(p.gear.includes(1)?8:0)+(p.gear.includes(4)?6:0))
 }
 const s=unpack(fixture('static'))
 action(s,['aim'])
 assert.equal(s.dice[0].value,25)
 const restored=unpack(pack(s))
 for(const v of [s,restored])action(v,['strike'])
 assert.deepEqual(s,restored)
 assert.deepEqual([s.waiting.dmg,s.dice[0].value,s.dice[0].chance],[13,14,100])
 const data=JSON.parse(pack(s)).data
 data[7]=2
 assert.throws(()=>unpack(encode(data,7)))
 const drop=unpack(fixture('overload'))
 action(drop,['collect',0])
 assert.deepEqual(unpack(pack(drop)),drop)
 assert.equal(drop.loot.length,0)
 assert.equal(drop.party[0].gear[0],2)
 assert.equal(drop.bag.filter(v=>v===1).length,1)
 assert.equal(ratings(drop,drop.party[0]).skill,14)
})

test('all 154 party combinations match across turn styles at the fair on three seeds',t=>{
 let wins=0,count=0
 for(const seed of [13,41,97])for(let mask=1;mask<256;mask++){
  const ids=base.flatMap((_,i)=>mask&(1<<i)?[i]:[])
  if(ids.length<2||ids.length>4)continue
  if(seed===41)ids.reverse()
  if(seed===97)ids.push(ids.shift())
  const outcomes=[0,1].map(pace=>{
   const s=expedition([0,3,(mask+(seed===41?1:0))%2,seed,...ids],pace)
   const rolls=[],handoffs=[]
   while(s.phase!=='end'){
    const a=decide(s),n=s.draws
    if(a[0]==='ready')handoffs.push(s.turn)
    action(s,a)
    assert.ok(s.actions.length<400)
    if(s.draws>n)rolls.push(...s.dice.slice(0,s.draws-n).reverse())
   }
   assert.deepEqual(unpack(pack(s)),s)
   return [s.result,s.floor,s.party,s.bag,rolls,handoffs]
  })
  assert.deepEqual(...outcomes)
  if(outcomes[0][0]==='won')wins++
  count++
 }
 assert.equal(count,154*3)
 t.diagnostic(wins+' of '+count+' paired runs won with the fixed policy')
})
