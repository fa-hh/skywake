'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { api, choose } = require('./voyage-six-matrix.cjs')

function findInitial(ids,cue){
  for(let seed=1;seed<64;seed++){
    const s=api.voyageSix([0,3,0,seed,...ids],1,1)
    api.action(s,['enter',0])
    const slot=s.battle.line.find(v=>v.cue===cue)
    if(slot){
      api.action(s,['target',slot.i])
      return s
    }
  }
  assert.fail(cue)
}
function afterSupport(ids,cue,flag){
  const s=findInitial(ids,cue)
  for(let j=0;j<ids.length;j++){
    api.action(s,['guard'])
    api.action(s,['endTurn'])
  }
  const i=s.battle.foes.findIndex(v=>v[flag])
  assert.ok(i>=0)
  api.action(s,['target',i])
  return s
}
function findRoute(){
  const s=api.voyageSix([0,3,1,13,4,3,6,7],1,1)
  while(s.phase!=='room')api.action(s,choose(s,'basic',0))
  if(s.pass)api.action(s,['ready'])
  api.action(s,['roomPick',0])
  return s
}
function bossPhases(){
  const results={}
  for(let seed=1;seed<=64&&Object.keys(results).length<3;seed++){
    const s=api.voyageSix([0,3,0,seed,0,1,6],1,1)
    while(s.phase!=='end'&&s.actions.length<275){
      if(s.floor===3&&s.phase==='battle'&&!s.waiting){
        const intent=s.battle.line.find(v=>v.enemyId==='stormheart'&&!v.cancel)
        if(intent&&!results[intent.cue]){
          api.action(s,['target',intent.i])
          results[intent.cue]=api.pack(s)
        }
      }
      api.action(s,choose(s,'basic',seed%2))
    }
  }
  assert.deepEqual(Object.keys(results).sort(),['doubleSurge','heartbreak','staticWake'])
  return results
}

function fixtures(){
  return {
    'coilwyrm-constrict':api.pack(findInitial([0,1],'constrict')),
    'riveter-cover':api.pack(afterSupport([3,0],'buildCover','fortified')),
    'lurewing-decoy':api.pack(afterSupport([5,2],'castDecoy','decoy')),
    'room-route-choice':api.pack(findRoute()),
    ...Object.fromEntries(Object.entries(bossPhases()).map(([k,v])=>['stormheart-'+k,v]))
  }
}
if(require.main===module){
  const folder=path.resolve(process.argv[2]||'./replays-six')
  fs.mkdirSync(folder,{recursive:true})
  const saves=fixtures()
  for(const [name,text] of Object.entries(saves)){
    assert.equal(api.pack(api.unpack(text)),text)
    fs.writeFileSync(path.join(folder,name+'.json'),text)
  }
  console.log(`Wrote ${Object.keys(saves).length} deterministic replay saves.`)
}
module.exports={fixtures}
