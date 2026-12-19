'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { api, choose } = require('./voyage-six-matrix.cjs')

function sequenceReplays(){
  const found={}
  const families=['coilwyrm','riveter','lurewing']
  for(let seed=1;seed<128&&(families.some(id=>!found[id+'-stagger']||!found[id+'-shape']));seed++){
    const s=api.voyageSix([0,3,0,seed,0,1],1)
    api.action(s,['enter',0])
    for(const slot of s.battle.line){
      if(!families.includes(slot.enemyId)||!slot.variant||slot.beat===2)continue
      const key=slot.enemyId+(slot.beat===1?'-stagger':'-shape')
      if(!found[key]){
        api.action(s,['target',slot.i])
        found[key]=api.pack(s)
      }
    }
  }
  for(let seed=1;seed<128&&(!found['stormheart-stagger']||!found['stormheart-shape']);seed++){
    const s=api.voyageSix([0,3,0,seed,0,1,6],1)
    while(s.phase!=='end'&&s.actions.length<275){
      const slot=s.battle?.line.find(v=>v.enemyId==='stormheart'&&v.variant&&!v.cancel&&v.beat!==2)
      if(slot&&!s.waiting&&(slot.beat!==1||s.party[s.turn].focus>0)){
        const key='stormheart'+(slot.beat===1?'-stagger':'-shape')
        if(!found[key]){
          api.action(s,['target',slot.i])
          found[key]=api.pack(s)
        }
      }
      api.action(s,choose(s,'basic',0))
    }
  }
  assert.equal(Object.keys(found).length,8)
  return found
}

if(require.main===module){
  const folder=path.resolve(process.argv[2]||'./sequence-replays')
  fs.mkdirSync(folder,{recursive:true})
  const files=sequenceReplays()
  for(const [name,text] of Object.entries(files)){
    assert.equal(api.pack(api.unpack(text)),text)
    fs.writeFileSync(path.join(folder,name+'.json'),text)
  }
  console.log(`Wrote ${Object.keys(files).length} format-10 revision-2 saves.`)
}
module.exports={sequenceReplays}
