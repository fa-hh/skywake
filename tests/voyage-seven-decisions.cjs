'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const { crews } = require('./voyage-six-matrix.cjs')
const { g, order, risk, threat } = require('./voyage-seven-matrix.cjs')
const route='011'
const alternatives={
  dangerous:{alternative:['disrupt','strike'],comparison:['strike']},
  light:{alternative:['disrupt','strike'],comparison:['strike']},
  center:{alternative:['center'],comparison:['strike']},
  foretell:{alternative:['talent','strike'],comparison:['aim','strike']}
}
const primary=new Set(['strike','skill','element','guard','center'])

function fork(text,actions,i){
  const s=g.unpack(text),battle=s.battle,h=s.turn
  const round=battle.round
  const foeHP=battle.foes.reduce((sum,p)=>sum+p.hp,0)
  let incoming=0,primaries=0,classMoves=0
  function apply(a){
    g.action(s,a)
    if(primary.has(a[0]))primaries++
    if(a[0]==='skill')classMoves++
    for(const cue of s.fx)for(const [,d] of cue.struck||[])incoming+=d
  }
  if(i!==battle.target)apply(['target',i])
  for(const a of actions)apply([a])
  let limit=0
  while(s.battle===battle&&(battle.round===round||primaries<2)){
    assert.ok(++limit<50)
    apply(order(s,'focus',route))
  }
  return {incoming,foeLoss:foeHP-battle.foes.reduce((sum,p)=>sum+p.hp,0),
    actorFocus:s.party[h].focus,teamFocus:s.party.reduce((sum,p)=>sum+p.focus,0),classMoves,primaries}
}

function collect(count){
  const rows=[]
  const seeds=Array.from({length:count},(_,i)=>(Math.imul(i+1,0x9e3779b9)^0x7a179)>>>0)
  for(const seed of seeds)for(const [crew,ids] of Object.entries(crews)){
    const s=g.voyageSeven([0,3,0,seed,...ids],0)
    const found=new Set()
    function pair(kind,i,value){
      if(found.has(kind))return
      found.add(kind)
      const {alternative,comparison}=alternatives[kind]
      const snap=g.pack(s)
      for(const [choice,actions] of Object.entries({alternative,comparison})){
        rows.push({seed,crew,kind,choice,floor:s.floor+1,forecast:value,...fork(snap,actions,i)})
      }
    }
    while(s.phase!=='end'&&s.floor<3&&found.size<4){
      const f=s.battle
      if(f&&!s.used&&!f.side&&!s.waiting&&!s.pass){
        const actor=g.hero(s),remaining=f.foes.reduce((sum,e)=>sum+e.hp,0)
        const forecast=f.line.filter(v=>v.channel&&g.damagingFoe(v)&&!g.inactive(f,v)&&g.channelSlot(f,v.i)===v)
        if(actor.focus&& !f.disrupted)for(const v of forecast){
          const value=threat(s,v)
          if(f.foes[v.i].hp>=12&&value>=7)pair('dangerous',v.i,value)
          if(f.foes[v.i].hp>=12&&value<=3)pair('light',v.i,value)
        }
        if(actor.focus===0&&!g.steadyStrike(s)&&g.mayCenter(s)&&remaining>=19&&risk(s,s.turn)<2)
          pair('center',f.target,risk(s,s.turn))
        if(actor.id===1&&g.mayTalent(s)&&f.foes[f.target].hp>=13&&s.party.some((p,i)=>i!==s.turn&&g.alive(p)&&p.focus<2))
          pair('foretell',f.target,0)
      }
      action(s,order(s,'focus',route))
    }
  }
  return rows
}
const { action }=g
if(require.main===module){
  const count=Number(process.argv[3]||128)
  assert.ok(Number.isInteger(count)&&count>0)
  const rows=collect(count),keys=Object.keys(rows[0])
  const csv=keys.join(',')+'\n'+rows.map(row=>keys.map(k=>row[k]).join(',')).join('\n')+'\n'
  if(process.argv[2])fs.writeFileSync(process.argv[2],csv)
  else process.stdout.write(csv)
  console.log(`Matched ${rows.length/2} pre-finale decision points.`)
}
