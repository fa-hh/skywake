'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const { rules } = require('../scripts/build.cjs')
const { decide } = require('./route.cjs')
const api = new Function(rules() + `
return {voyageSix, expedition, action, unpack, pack, cap, hero, alive,
  affinity, gearReady, openSeats, risk:risksAt, trapLive, deckPreview,
  intentTargets, projectedHarm, mayTalent, mayDisrupt, allyCanReceive,
  channelSlot, linkedOther, artifactTarget, station, threatens}
`)()
const crews = {
  nixYva: [2,5],
  brinOrris: [0,1],
  taoPipNix: [6,3,2],
  brinOrrisUna: [0,1,7],
  kitPipTaoUna: [4,3,6,7],
  brinNixYvaUna: [0,2,5,7]
}
const plans = ['aimStrike','basic','counters']

function pressure(s,heroIndex,seat=s.battle.seats[heroIndex]){
  let total=0
  for(const v of api.risk(s.battle,seat)){
    const harm=api.projectedHarm(s,v,heroIndex,seat,0)
    total+=harm*v.chance/100
  }
  return total
}
function slotValue(s,v){
  if(!v)return 0
  if(v.support)return v.support==='decoy'?3:Math.min(5,3*v.protect.length)
  return api.intentTargets(s,v).list.reduce((sum,j)=>sum+
    api.projectedHarm(s,v,j,s.battle.seats[j],0)*v.chance/100,0)
}
function targetScore(s,i,plan){
  const f=s.battle,e=f.foes[i]
  if(!api.alive(e))return -Infinity
  if(plan==='basic')return -e.hp
  const v=api.channelSlot(f,i)
  const overkill=e.hp<=api.hero(s).hp/3?2:0
  return 0.6*slotValue(s,v)+overkill-e.hp*0.12+(e.mark||e.quarry?1.5:0)
}
function choose(s,plan,route){
  const {battle:f}=s
  if(s.pass||s.waiting)return decide(s)
  if(s.phase==='room'){
    if(s.room.result!==null)return ['roomLeave',route]
    if(s.room.choice===2){
      const needs=s.party.map(p=>api.cap(s,p)-p.hp)
      return ['roomResolve',needs.indexOf(Math.max(...needs))]
    }
    if(s.room.choice===3)return ['roomResolve',1]
    if(plan==='aimStrike')return ['roomPick',0]
    if(s.party.some(p=>api.alive(p)&&api.cap(s,p)-p.hp>=6))return ['roomPick',2]
    return s.artifact==null&&plan==='counters'?['roomPick',3]:['roomPick',0]
  }
  if(s.phase!=='battle')return decide(s)
  if(plan==='aimStrike')return !f.side&&!s.used?['aim']:['strike']
  const h=api.hero(s)
  const canSide=!f.side&&!s.used
  if(canSide){
    const targets=f.foes.map((_,i)=>targetScore(s,i,plan))
    const best=targets.indexOf(Math.max(...targets))
    if(best!==f.target)return ['target',best]
    const wounded=s.party.findIndex(p=>p.hp<=Math.max(9,api.cap(s,p)*.35))
    if(wounded>=0&&s.tonics)return ['drink',wounded]
    const risk=pressure(s,s.turn),v=api.channelSlot(f,f.target)
    const free=api.openSeats(f)
    const steps=free.map(q=>pressure(s,s.turn,q))
    const fit=steps.map((d,i)=>d-(plan==='counters'?api.station(free[i])===2?.5:0:0))
    const dest=free[fit.indexOf(Math.min(...fit))]
    if(plan==='counters'&&api.mayTalent(s)){
      if(h.id===0&&risk>=4||h.id===1&&f.foes[f.target].hp>=13||
         h.id===3&&f.foes[f.target].fortified||h.id===4&&slotValue(s,v)>=4||
         h.id===5&&f.foes.filter(api.alive).length>=2||h.id===6&&f.foes[f.target].hp>=16){
        return ['talent']
      }
      if(h.id===2&&risk-pressure(s,s.turn,dest)>=3)return ['talent',dest]
      if(h.id===7){
        const ally=s.party.findIndex((p,i)=>api.allyCanReceive(s,i)&&p.focus===1)
        if(ally>=0)return ['talent',ally]
      }
    }
    if(risk-pressure(s,s.turn,dest)>=3)return ['step',dest]
    if(api.trapLive(f)&&h.id===4)return ['snip']
    if(h.focus===0&&plan==='counters'&&s.artifact===1&&api.artifactTarget(s,s.turn))return ['artifactUse',s.turn]
    if(h.focus===0&&s.floor>=1&&s.tea)return ['tea',s.turn]
    return ['aim']
  }
  const enemy=f.foes[f.target],v=api.channelSlot(f,f.target)
  if(plan==='counters'&&api.mayDisrupt(s)&&slotValue(s,v)>=9&&api.deckPreview(s,'strike').dmg<enemy.hp&&!(h.id===4&&h.focus>=2)){
    return ['disrupt']
  }
  let primary=h.focus>=2?'skill':'strike'
  if(plan==='counters'&&api.affinity(h)!=null&&api.gearReady(s)){
    const gear=api.deckPreview(s,'element'),base=api.deckPreview(s,primary)
    const aff=api.affinity(h),value=gear.chance*(gear.dmg+(aff===2&&api.linkedOther(f)>=0?6:aff===0?3:1))
    if(value>base.chance*base.dmg+80)primary='element'
  }
  return primary==='element'&&api.affinity(h)===1?[primary,s.turn]:[primary]
}

function simulate(seed,ids,plan,route,pace=0,local=0,revision=1){
  let s=api.voyageSix([0,3,local,seed,...ids],pace,revision)
  const result={win:0,finishFloor:0,finalHP:0,primaries:0,talents:0,interrupts:0,specials:0,traps:0,aims:0,skills:0,tonics:0,down:0}
  while(s.phase!=='end'){
    assert.ok(s.actions.length<400,`seed ${seed}, ${ids}, ${plan}, route ${route}`)
    const a=choose(s,plan,route)
    const before=s.party.map(p=>p.hp)
    api.action(s,a)
    result.down+=s.party.filter((p,i)=>before[i]>0&&!api.alive(p)).length
    result.talents+=Number(a[0]==='talent')
    result.aims+=Number(a[0]==='aim')
    result.skills+=Number(a[0]==='skill')
    result.tonics+=Number(a[0]==='drink')
    result.primaries+=Number(['strike','skill','element','disrupt','guard'].includes(a[0]))
    result.interrupts+=s.fx.filter(v=>v.op==='interrupt').length
    result.specials+=s.fx.filter(v=>v.op==='enemySupport'||v.op==='foe'&&v.cue&& !['fang','rivet','sweep'].includes(v.cue)).length
    result.traps+=s.fx.filter(v=>v.op==='trap').length
  }
  result.win=Number(s.result==='won')
  result.finishFloor=s.floor+1
  result.finalHP=100*s.party.reduce((sum,p)=>sum+p.hp,0)/s.party.reduce((sum,p)=>sum+api.cap(s,p),0)
  return {s,result}
}

function matrix(count=256,revision=2){
  const rows=[]
  const seeds=Array.from({length:count},(_,i)=>(Math.imul(i+1,0x9e3779b9)^0x6a179)>>>0)
  for(const seed of seeds)for(const [crew,ids] of Object.entries(crews))for(const route of [0,1])for(const plan of plans){
    const {result}=simulate(seed,ids,plan,route,0,0,revision)
    rows.push({seed,crew,heroes:ids.length,route,plan,...result})
  }
  return rows
}
if(require.main===module){
  const count=Number(process.argv[3]||256)
  assert.ok(Number.isInteger(count)&&count>0)
  const revision=Number(process.argv[4]||2)
  assert.ok([1,2].includes(revision))
  const rows=matrix(count,revision),keys=Object.keys(rows[0])
  const csv=keys.join(',')+'\n'+rows.map(r=>keys.map(k=>r[k]).join(',')).join('\n')+'\n'
  if(process.argv[2])fs.writeFileSync(process.argv[2],csv)
  else process.stdout.write(csv)
  console.log(`Revision ${revision}. Matched ${count} seeds × ${Object.keys(crews).length} crews × 2 routes × 3 policies = ${rows.length} voyages.`)
}
module.exports={api,choose,simulate,crews}
