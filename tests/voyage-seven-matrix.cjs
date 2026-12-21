'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const { rules } = require('../scripts/build.cjs')
const { choose, crews } = require('./voyage-six-matrix.cjs')
const g = new Function(rules() + `
return {voyageSeven,voyageSix,action,pack,unpack,hero,cap,alive,deckPreview,openSeats,
 maySkill,mayCenter,mayDisrupt,mayTalent,steadyStrike,channelSlot,threatens,projectedHarm,
 intentTargets,inactive,damagingFoe,affinity,gearReady,linkedOther,
 allyCanReceive,trapLive,artifactTarget,departureGift}
`)()
const routes=['000','001','110','111']
const coaches=['basic','focus','counter','frequent']

function cost(s,v,j,seat=s.battle.seats[j]){
  if(v.support||v.siphon||!g.threatens(v,seat))return 0
  const first=s.battle.line.find(x=>g.damagingFoe(x)&&!g.inactive(s.battle,x))
  const ward=v===first?s.battle.cover+(s.battle.shelter||0):0
  return g.projectedHarm(s,v,j,seat,ward)*v.chance/100
}
function risk(s,j,seat=s.battle.seats[j]){
  return s.battle.line.reduce((n,v)=>n+(v.kind==='hero'||g.inactive(s.battle,v)?0:cost(s,v,j,seat)),0)
}
function threat(s,v){
  if(!v)return 0
  if(v.support)return v.support==='decoy'?3:Math.min(5,3*v.protect.length)
  return g.intentTargets(s,v).list.reduce((total,j)=>total+cost(s,v,j),0)
}
function target(s){
  const f=s.battle,prior=f.target
  let best=prior,value=-Infinity
  for(const [i,e] of f.foes.entries()){
    if(!g.alive(e))continue
    f.target=i
    const preview=g.deckPreview(s,g.maySkill(s)?'skill':'strike')
    const finish=e.hp<=preview.dmg?7*preview.chance/100:0
    const rank=finish+threat(s,g.channelSlot(f,i))*.32-e.hp*.18
    if(rank>value){best=i;value=rank}
  }
  f.target=prior
  return best
}
function primary(s){
  const f=s.battle,h=g.hero(s),remaining=f.foes.reduce((sum,e)=>sum+e.hp,0)
  const strike=g.deckPreview(s,'strike')
  if(g.mayCenter(s)&&h.focus===0&&remaining>=19&&risk(s,s.turn)<2&&(!g.steadyStrike(s)||strike.chance<82)){
    return ['center']
  }
  const op=g.maySkill(s)&&f.foes[f.target].hp>strike.dmg?'skill':'strike'
  if(g.affinity(h)==null||!g.gearReady(s)||op==='skill')return [op]
  const aff=g.affinity(h),gear=g.deckPreview(s,'element')
  const extra=aff===2&&g.linkedOther(f)>=0?6:aff===0&&f.foes[f.target].hp>gear.dmg+1?3:0
  if((gear.dmg+extra)*gear.chance<strike.dmg*strike.chance+120)return [op]
  return aff===1?['element',s.turn]:['element']
}
function order(s,coach,route){
  const lane=Number(route[Math.max(0,s.floor-1)])
  if(coach==='basic'||s.phase!=='battle'||s.pass||s.waiting)return choose(s,'basic',lane)
  const {battle:f}=s,h=g.hero(s)
  if(f.side||s.used)return primary(s)
  const aim=target(s)
  if(aim!==f.target)return ['target',aim]
  const wounded=s.party.findIndex(p=>p.hp<=Math.max(9,g.cap(s,p)*.33))
  if(wounded>=0&&s.tonics)return ['drink',wounded]
  const slot=g.channelSlot(f,f.target),danger=threat(s,slot)
  const strike=g.deckPreview(s,'strike'),foe=f.foes[f.target]
  const cleanKill=foe.hp<=strike.dmg&&strike.chance>=82
  if(g.mayDisrupt(s)&&(coach==='frequent'||coach==='counter'&&!cleanKill&&danger>=6&&
     !(g.maySkill(s)&&h.id===4))){
    return ['disrupt']
  }
  const before=risk(s,s.turn)
  const open=g.openSeats(f)
  const destination=open.reduce((q,n)=>risk(s,s.turn,n)<risk(s,s.turn,q)?n:q,open[0])
  const save=before-risk(s,s.turn,destination)
  if(g.mayTalent(s)){
    if(h.id===0&&danger>=7&&save<3||h.id===1&&foe.hp>11&&s.party.some((p,i)=>i!==s.turn&&g.alive(p)&&p.focus<2)||
       h.id===3||h.id===4&&danger>=5&&!cleanKill||h.id===5&&f.foes.some(e=>e.decoy)||
       h.id===6&&foe.hp>=16){
      return ['talent']
    }
    if(h.id===2&&save>=3&&strike.chance>=83)return ['talent',destination]
    if(h.id===7&&h.focus===1){
      const partner=s.party.findIndex((p,i)=>g.allyCanReceive(s,i)&&p.focus===1)
      if(partner>=0)return ['talent',partner]
    }
  }
  if(save>=3)return ['step',destination]
  if(h.id===4&&g.trapLive(f))return ['snip']
  if(h.focus===0&&s.artifact===1&&g.artifactTarget(s,s.turn)&&!g.steadyStrike(s))return ['artifactUse',s.turn]
  if(h.focus===0&&s.tea&&!g.steadyStrike(s)&&s.floor>0&&!g.mayCenter(s))return ['tea',s.turn]
  if(!g.steadyStrike(s)&&!(h.focus===0&&primary(s)[0]==='center'))return ['aim']
  return primary(s)
}

function run(seed,ids,coach,route,edition=7,{keep=false,pace=0,local=0}={}){
  const s=(edition===7?g.voyageSeven:g.voyageSix)([0,3,local,seed,...ids],pace)
  const m={win:0,finishFloor:0,finalHP:0,primaries:0,finalePrimaries:0,finaleDamage:0,finaleEntryHP:0,
    finaleEntryFocus:0,finaleBossHP:0,centers:0,steady:0,foretell:0,skills:0,talents:0,disrupts:0,interrupts:0}
  const checkpoints={}
  while(s.phase!=='end'){
    assert.ok(s.actions.length<480,`seed ${seed}, crew ${ids}, ${coach}, route ${route}, edition ${edition}`)
    const a=order(s,coach,route)
    if(keep&&!s.pass&&s.phase==='room'&&s.room.result&&s.floor===3)checkpoints.finaleChoice ||= g.pack(s)
    if(keep&&!s.pass&&!s.waiting&&s.phase==='battle'){
      if(g.mayDisrupt(s)&&g.channelSlot(s.battle,s.battle.target).channel&&s.battle.line.filter(v=>v.beat).length===2)
        checkpoints.interrupt ||= g.pack(s)
      if(g.hero(s).focus===0&&g.mayCenter(s))checkpoints.center ||= g.pack(s)
    }
    const entering=s.floor===3&&s.phase==='landing'&&['enter','care'].includes(a[0])
    const inFinale=s.phase==='battle'&&s.floor===3
    g.action(s,a)
    if(entering){
      m.finaleEntryHP=s.party.reduce((n,p)=>n+p.hp,0)
      m.finaleEntryFocus=s.party.reduce((n,p)=>n+p.focus,0)
      m.finaleBossHP=s.battle.foes[0].max
      if(keep)checkpoints.finaleEntered=g.pack(s)
    }
    if(['strike','skill','element','guard','center'].includes(a[0])||edition===6&&a[0]==='disrupt'){
      m.primaries++
      if(inFinale)m.finalePrimaries++
    }
    m.centers+=Number(a[0]==='center')
    m.skills+=Number(a[0]==='skill')
    m.talents+=Number(a[0]==='talent')
    m.disrupts+=Number(a[0]==='disrupt')
    m.interrupts+=s.fx.filter(v=>v.op==='interrupt').length
    for(const entry of s.focusLog){
      if(entry.step!==s.actions.length)break
      if(entry.source==='Steady Strike')m.steady+=entry.delta
      if(entry.source==='Foretell · Hit')m.foretell+=entry.delta
    }
    if(inFinale)m.finaleDamage+=s.fx.reduce((sum,v)=>sum+(v.struck||[]).reduce((n,[,d])=>n+d,0),0)
  }
  m.win=Number(s.result==='won')
  m.finishFloor=s.floor+1
  m.finalHP=100*s.party.reduce((n,p)=>n+p.hp,0)/s.party.reduce((n,p)=>n+g.cap(s,p),0)
  return {s,m,checkpoints}
}

function matrix(count){
  const rows=[]
  const seeds=Array.from({length:count},(_,i)=>(Math.imul(i+1,0x9e3779b9)^0x7a179)>>>0)
  for(const seed of seeds)for(const [crew,ids] of Object.entries(crews))for(const route of routes){
    for(const coach of coaches)rows.push({seed,crew,heroes:ids.length,route,coach,edition:7,...run(seed,ids,coach,route).m})
    rows.push({seed,crew,heroes:ids.length,route,coach:'basic',edition:6,...run(seed,ids,'basic',route,6).m})
  }
  return rows
}

if(require.main===module){
  const count=Number(process.argv[3]||128)
  assert.ok(Number.isInteger(count)&&count>0)
  const rows=matrix(count),keys=Object.keys(rows[0])
  const csv=keys.join(',')+'\n'+rows.map(row=>keys.map(k=>row[k]).join(',')).join('\n')+'\n'
  if(process.argv[2])fs.writeFileSync(process.argv[2],csv)
  else process.stdout.write(csv)
  console.log(`Matched ${count} seeds × ${Object.keys(crews).length} crews × 4 route plans × 5 edition/coach settings = ${rows.length} voyages.`)
}
module.exports={g,run,order,risk,threat}
