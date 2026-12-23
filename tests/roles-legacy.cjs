'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { choose,crews } = require('./roles-matrix.cjs')

function readGame(file){
  const script=fs.readFileSync(file,'utf8').split('<script>')[1].split('var Fleet=')[0]
  return new Function(script+'\nreturn {action,encode,pack,tempoVoyage,unpack,rolesVoyage:typeof rolesVoyage==="function"?rolesVoyage:null}')()
}

const pinned=readGame(process.argv[2])
const candidate=readGame(path.join(__dirname,'..','Skywake-7.html'))
const texts=[]
const conf=[0,0,0,23,0,1],commandsV1=[['move',7]]
for(const [i,data] of [
  [conf,commandsV1],
  [conf,commandsV1,1],
  [conf,commandsV1,1,1],
  [conf,commandsV1,1,1,1]
].entries())texts.push(pinned.encode(data,i+1))
const sourceDirs=['fixtures','voyages','plans','initiative','departures']
if(pinned.rolesVoyage)sourceDirs.push('roles')
for(const dir of sourceDirs){
  for(const name of fs.readdirSync(path.join(__dirname,dir))){
    if(name.endsWith('.json'))texts.push(fs.readFileSync(path.join(__dirname,dir,name),'utf8'))
  }
}
for(const ids of Object.values(crews))for(const pace of [0,1])for(const local of [0,1]){
  for(const create of [pinned.tempoVoyage,pinned.rolesVoyage].filter(Boolean)){
    const s=create([0,3,local,23,...ids],pace)
    let tactics=0
    while(tactics<3){
      const cmd=choose(s,'tactical','011')
      if(cmd[0]==='aim'||cmd[0]==='step')tactics++
      pinned.action(s,cmd)
      if(s.phase==='battle'&&!s.pass&&!s.waiting&&!s.turnPlanRules)
        pinned.action(s,['turnWeights',[50,25,25,0,50,5]])
    }
    texts.push(pinned.pack(s))
  }
}

function drive(s){
  // The marker and replay state themselves are always compared. Complete
  // modern Night fair replays under a policy that also uses and swaps loot.
  return s.voyageRules&&s.mode===3&&s.phase!=='end'
}

let commands=0,saves=0
const formats={}
for(const text of texts){
  const data=JSON.parse(text)
  if(data.game!=='Skywake')continue
  const initial=pinned.unpack(text),reopened=candidate.unpack(text)
  assert.deepEqual(reopened,initial)
  assert.equal(candidate.pack(reopened),pinned.pack(initial))
  formats[data.version]=(formats[data.version]||0)+1
  saves++
  let steps=0
  while(drive(initial)){
    const cmd=choose(initial,'tactical','011')
    pinned.action(initial,cmd)
    candidate.action(reopened,cmd)
    assert.deepEqual(reopened,initial)
    assert.equal(candidate.pack(reopened),pinned.pack(initial))
    assert.ok(++steps<650)
  }
  commands+=steps
}
console.log(JSON.stringify({saves,commands,formats}))
