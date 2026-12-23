'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const { rules } = require('../scripts/build.cjs')
const { g, order, threat } = require('./voyage-seven-matrix.cjs')
const { gear, slot } = new Function(rules()+'\nreturn {gear,slot}')()
const crews={
  nixYva:[2,5],
  brinOrrisUna:[0,1,7],
  kitPipTaoUna:[4,3,6,7]
}
const styles=['strikeBlock','classCombos','tactical','interruptEveryChance']
const routes=Array.from({length:8},(_,i)=>i.toString(2).padStart(3,'0'))
const primaries=new Set(['strike','skill','element','guard','center'])

function itemValue(id){
  if(id==null||id>=9)return 0
  const {pow=0,def=0,acc=0,skill=0,heal=0,rip=0,trap=0,finisher=0}=gear[id]
  return pow*1.1+def*1.3+acc*.13+skill*.45+heal*.2+rip*.15+trap*.3+finisher
}
function gearUpgrade(s){
  let best=0,move=null
  for(const [j,item] of s.bag.entries())for(const [i,p] of s.party.entries()){
    const gain=itemValue(item)-itemValue(p.gear[slot(item)])
    if(gain>best){
      best=gain
      move=['swap',j*4+i]
    }
  }
  return move
}
function strikeBlock(s,route){
  const command=order(s,'basic',route)
  if(command[0]==='tea')return ['aim']
  if(!['strike','skill'].includes(command[0]))return command
  const f=s.battle
  const next=f.line.find(v=>g.damagingFoe(v)&&!g.inactive(f,v))
  const damage=next?threat(s,next):0
  const attack=g.deckPreview(s,'strike'),block=g.deckPreview(s,'guard')
  if(!f.cover&&block.ward&&damage>=8&&attack.dmg<f.foes[f.target].hp)return ['guard']
  return ['strike']
}
function decide(s,style,route){
  if(s.phase==='landing'&&!s.pass){
    const change=gearUpgrade(s)
    if(change)return change
  }
  if(style==='strikeBlock')return strikeBlock(s,route)
  if(style==='interruptEveryChance'&&s.phase==='battle'&&!s.pass&&!s.waiting){
    const f=s.battle
    if(!f.side&&!s.used&&!f.disrupted&&g.hero(s).focus>0){
      const next=f.line.find(v=>v.channel&&!g.inactive(f,v))
      if(next)return f.target===next.i?['disrupt']:['target',next.i]
    }
  }
  return order(s,style==='classCombos'?'focus':style==='interruptEveryChance'?'frequent':'counter',route)
}
function run(seed,crew,style,route,revision,pace=0,local=0){
  const s=g.voyageSeven([0,3,local,seed,...crews[crew]],pace,revision)
  let turns=0,finaleTurns=0,focus=0,skills=0,interrupts=0
  while(s.phase!=='end'){
    assert.ok(s.actions.length<550,`${seed} ${crew} ${style} ${route} rev ${revision}`)
    const cmd=decide(s,style,route)
    const primary=primaries.has(cmd[0])
    turns+=Number(primary)
    finaleTurns+=Number(primary&&s.floor===3)
    skills+=Number(cmd[0]==='skill')
    interrupts+=Number(cmd[0]==='disrupt')
    g.action(s,cmd)
    if(cmd[0]==='roomLeave')for(const e of s.focusLog){
      if(e.step!==s.actions.length)break
      if(e.source==='Wreck charge')focus+=e.delta
    }
  }
  const total=s.party.reduce((sum,p)=>sum+g.cap(s,p),0)
  return {s,metrics:{turns,finaleTurns,hp:100*s.party.reduce((sum,p)=>sum+p.hp,0)/total,
    win:Number(s.result==='won'),focus,skills,interrupts}}
}
function matrix(count){
  const seeds=Array.from({length:count},(_,i)=>(Math.imul(i+1,0x9e3779b9)^0x601e77)>>>0)
  const rows=[]
  for(const [i,seed] of seeds.entries())for(const crew of Object.keys(crews))for(const style of styles)
    for(const route of routes)for(const revision of [1,2]){
      rows.push({cohort:i<120?'first':'holdout',seed,crew,style,route,revision,...run(seed,crew,style,route,revision).metrics})
    }
  return rows
}
if(require.main===module){
  const count=Number(process.argv[3]||240)
  assert.ok(Number.isInteger(count)&&count>0)
  const rows=matrix(count),keys=Object.keys(rows[0])
  const csv=keys.join(',')+'\n'+rows.map(row=>keys.map(k=>row[k]).join(',')).join('\n')+'\n'
  if(process.argv[2])fs.writeFileSync(process.argv[2],csv)
  else process.stdout.write(csv)
  console.log(`Matched ${count} seeds × 3 crews × 4 styles × 8 routes × 2 revisions = ${rows.length} voyages.`)
}
module.exports={g,run,decide}
