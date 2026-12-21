'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { g, order, run } = require('./voyage-seven-matrix.cjs')

function voyageFixtures(){
  const saves={}
  const duel=g.voyageSeven([0,3,0,23,0,1],1)
  g.action(duel,['enter',0])
  const fight=duel.battle.line.find(v=>v.enemyId==='coilwyrm'&&v.beat===1)
  assert.ok(fight)
  g.action(duel,['target',fight.i])
  saves['disrupt-one-beat']=g.pack(duel)

  const settings={keep:true,pace:1,local:1}
  const quiet=run(13,[2,5,7],'counter','000',7,settings)
  const beacon=run(13,[2,5,7],'counter','111',7,settings)
  saves['center-empty-focus']=quiet.checkpoints.center
  saves['finale-two-charts']=quiet.checkpoints.finaleChoice
  saves['finale-two-salvages']=beacon.checkpoints.finaleChoice
  saves['finale-wheel-entered']=quiet.checkpoints.finaleEntered
  saves['finale-beacon-entered']=beacon.checkpoints.finaleEntered
  for(let seed=1;seed<32&&!saves['wreck-gear-before-battle'];seed++){
    const s=g.voyageSeven([0,3,1,seed,4,5,6,7],1)
    while(s.phase!=='room')g.action(s,order(s,'basic','111'))
    if(g.departureGift(s,1).item===undefined)continue
    if(s.pass)g.action(s,['ready'])
    g.action(s,['roomPick',0])
    saves['wreck-gear-before-battle']=g.pack(s)
  }
  assert.ok(saves['wreck-gear-before-battle'])
  for(const [name,text] of Object.entries(saves)){
    assert.ok(text,name)
    assert.equal(g.pack(g.unpack(text)),text)
  }
  return saves
}

if(require.main===module){
  const folder=path.resolve(process.argv[2]||'./voyage-seven-replays')
  fs.mkdirSync(folder,{recursive:true})
  const saves=voyageFixtures()
  for(const [name,text] of Object.entries(saves))fs.writeFileSync(path.join(folder,name+'.json'),text)
  console.log(`Wrote ${Object.keys(saves).length} format-11 replay saves.`)
}
module.exports={voyageFixtures}
