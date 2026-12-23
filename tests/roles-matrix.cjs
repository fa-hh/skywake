'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const { rules } = require('../scripts/build.cjs')
const { decide } = require('./route-balance.cjs')
const g = new Function(rules() + `
return {action,affinity,cap,deckPreview,gearStats,pack,ratings,rolesVoyage,slot,
  tempoVoyage,turnPreview,unpack,weightedOrders}
`)()

const crews = {nixYva:[2,5], brinOrrisUna:[0,1,7], kitPipTaoUna:[4,3,6,7], nixTao:[2,6]}
const attacks = ['strike','skill','element']
const primaries = [...attacks,'guard','center']
const styles = ['strikeBlock','tactical']
const routes = ['000','011','111']
const emptyHero = () => ({turns:0,attempts:0,hits:0,expectedHits:0,certain:0,aimed:0,damage:0,skills:0,gear:0,roleUses:0})

function choose(s,style,route){
  if(s.phase==='loot'&&s.loot.length&&!s.pass){
    const id=s.loot[0].id,k=g.slot(id)
    const score=(r,gear)=>style==='strikeBlock'?
      r.strike*r.strikeHit/100+1.6*r.armor+r.trap*.25+r.riposte*.2+(gear?.finisher||0)*.5:
      (r.strike*r.strikeHit*.5+r.skill*r.skillHit*.35+r.element*r.elementHit*.15)/100+
        1.4*r.armor+r.trap*.25+r.riposte*.2+(gear?.finisher||0)*.8+(gear?.heal||0)*.25
    const gains=s.party.map(h=>{
      const current=h.gear[k],after={...h,gear:h.gear.map((v,i)=>i===k?id:v)}
      return score(g.ratings(s,after),g.gearStats(s,id))-score(g.ratings(s,h),g.gearStats(s,current))
    })
    const gain=Math.max(...gains)
    return ['collect',gain>0?gains.indexOf(gain):s.party.length]
  }
  return decide(s,style,route)
}

function run(seed,crew,style,route,edition,{pace=0,local=0,reload=false}={}){
  let s=(edition==='roles'?g.rolesVoyage:g.tempoVoyage)([0,3,local,seed,...crews[crew]],pace)
  const heroes=Object.fromEntries(crews[crew].map(id=>[id,emptyHero()]))
  const variants={},checkpoints={},gearDrops={}
  const totals={turns:0,steps:0,blocks:0,interrupts:0,waits:0,handoffs:0}
  while(s.phase!=='end'){
    assert.ok(s.actions.length<650,JSON.stringify({seed,crew,style,route,edition}))
    const cmd=choose(s,style,route),[op]=cmd
    const actor=s.party[s.turn],row=heroes[actor.id]
    const primary=primaries.includes(op)
    const beforeDraws=s.draws
    const forecast=attacks.includes(op)?g.deckPreview(s,op):null
    if(primary){
      row.turns++
      totals.turns++
      if(op!=='center'&&(forecast??g.deckPreview(s,op)).role)row.roleUses++
    }
    if(op==='step')totals.steps++
    if(op==='guard')totals.blocks++
    if(op==='endTurn')totals.waits++
    if(op==='ready')totals.handoffs++
    if(op==='collect'){
      const item=s.loot[0].id
      gearDrops[item]=(gearDrops[item]||0)+1
      checkpoints.drop??=g.pack(s)
    }
    if(s.pass)checkpoints.handoff??=g.pack(s)
    if(s.waiting)checkpoints.waiting??=g.pack(s)
    if(forecast){
      row.certain+=Number(forecast.chance===100)
      row.aimed+=Number(s.battle.side?.aim===s.battle.target)
      const branches=g.turnPreview(s,s.battle.target)
      const card=branches.rows.find(r=>r.op===op).direct
      assert.equal(card.chance,forecast.chance)
      assert.equal(card.dmg,forecast.dmg)
      assert.equal(card.role,forecast.role)
      if(s.battle.side?.op==='aim')checkpoints.aim??=g.pack(s)
      if(edition==='roles'){
        for(const v of s.battle.line){
          if(['pincerCoil','seamShot','lowPass','ventCycle'].includes(v.variant)&&!v.cancel&&s.battle.foes[v.i].hp>0)
            checkpoints[v.variant]??=g.pack(s)
        }
      }
    }
    g.action(s,cmd)
    if(forecast){
      const roll=s.dice[s.draws-beforeDraws-1],cue=s.fx.find(v=>v.op===op)
      assert.equal(roll.chance,forecast.chance)
      assert.equal(roll.ok,roll.value<=forecast.chance)
      assert.equal(cue.ok,roll.ok)
      assert.equal(cue.dmg,roll.ok?forecast.dmg:0)
      row.attempts++
      row.hits+=Number(roll.ok)
      row.expectedHits+=forecast.chance/100
      row.damage+=cue.dmg
      if(op==='skill')row.skills++
      if(op==='element')row.gear++
    }
    if(primary||op==='endTurn'||op==='disrupt'||op==='talent')for(const v of s.fx){
      if(v.op==='interrupt')totals.interrupts++
      if(['foe','evade','enemySupport'].includes(v.op)&&v.enemyId){
        const key=v.enemyId+':'+(v.variant||v.cue)
        variants[key]=(variants[key]||0)+1
      }
    }
    if(reload){
      const restored=g.unpack(g.pack(s))
      assert.deepEqual(restored,s)
      s=restored
    }
  }
  const hp=100*s.party.reduce((n,h)=>n+h.hp,0)/s.party.reduce((n,h)=>n+g.cap(s,h),0)
  return {s,checkpoints,metrics:{seed,crew,style,route,edition,...totals,hp,win:Number(s.result==='won'),
    completedFights:s.wins,heroes,variants,gearDrops}}
}

if(require.main===module){
  const count=Number(process.argv[3]||96),rows=[]
  assert.ok(Number.isInteger(count)&&count>0)
  for(let i=0;i<count;i++){
    const seed=(Math.imul(i+1,0x9e3779b9)^0x179804)>>>0
    for(const crew of Object.keys(crews))for(const style of styles)
      for(const route of routes)for(const edition of ['base','roles'])
        rows.push(run(seed,crew,style,route,edition).metrics)
  }
  fs.writeFileSync(process.argv[2],rows.map(row=>JSON.stringify(row)).join('\n')+'\n')
  console.log(`Matched ${count} seeds × ${Object.keys(crews).length} crews × ${styles.length} policies × ${routes.length} routes × 2 revisions = ${rows.length} voyages.`)
}
module.exports={g,choose,run,crews}
