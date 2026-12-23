'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const { rules } = require('../scripts/build.cjs')
const { decide } = require('./route-balance.cjs')
const g=new Function(rules()+'\nreturn {action,cap,pack,tempoVoyage,unpack,voyageSeven}')()
const crews={nixYva:[2,5],brinOrrisUna:[0,1,7],kitPipTaoUna:[4,3,6,7]}
const primaries=new Set(['strike','skill','element','guard','center'])
const foeActions=new Set(['foe','evade','enemySupport','siphon'])

function run(seed,crew,style,route,edition,{pace=0,local=0,reload=false}={}){
  let s=(edition==='tempo'?g.tempoVoyage:g.voyageSeven)([0,3,local,seed,...crews[crew]],pace)
  let heroes=0,foes=0,heroExtras=0,foeExtras=0,handoffs=0
  const checkpoints={}
  while(s.phase!=='end'){
    assert.ok(s.actions.length<650,JSON.stringify({seed,crew,style,route,edition}))
    const cmd=decide(s,style,route)
    if(cmd[0]==='ready')handoffs++
    const primary=primaries.has(cmd[0])
    if(primary){
      heroes++
      if(s.battle.line[0]?.extra){
        heroExtras++
        checkpoints.hero ||= g.pack(s)
      }
    }
    if(!checkpoints.foe&&s.phase==='battle'&&s.battle.line.some(v=>v.kind==='foe'&&v.extra))checkpoints.foe=g.pack(s)
    g.action(s,cmd)
    if(primary||cmd[0]==='endTurn'){
      const resolved=s.fx.filter(v=>foeActions.has(v.op))
      foes+=resolved.length
      foeExtras+=resolved.filter(v=>v.variant==='rush').length
    }
    if(s.phase==='battle')assert.ok(s.battle.line.filter(v=>v.extra).length<=1)
    if(reload){
      const reopened=g.unpack(g.pack(s))
      assert.deepEqual(reopened,s)
      s=reopened
    }
  }
  const hp=100*s.party.reduce((n,p)=>n+p.hp,0)/s.party.reduce((n,p)=>n+g.cap(s,p),0)
  return {s,checkpoints,metrics:{seed,crew,style,route,edition,heroes,foes,heroExtras,foeExtras,handoffs,hp,win:Number(s.result==='won'),floor:s.floor+1}}
}

if(require.main===module){
  const count=Number(process.argv[3]||120)
  assert.ok(Number.isInteger(count)&&count>0)
  const rows=[]
  for(let i=0;i<count;i++){
    const seed=(Math.imul(i+1,0x9e3779b9)^0x179803)>>>0
    for(const crew of Object.keys(crews))for(const style of ['strikeBlock','tactical'])
      for(const route of ['000','111'])for(const edition of ['planner','tempo'])
        rows.push(run(seed,crew,style,route,edition).metrics)
  }
  const keys=Object.keys(rows[0])
  const csv=[keys.join(','),...rows.map(row=>keys.map(k=>row[k]).join(','))].join('\n')+'\n'
  if(process.argv[2])fs.writeFileSync(process.argv[2],csv)
  else process.stdout.write(csv)
  console.log(`Matched ${count} seeds × 3 crews × 2 policies × 2 routes × 2 revisions = ${rows.length} voyages.`)
}
module.exports={g,run}
