// Planning reads the visible rules. Only a confirmed weighted turn spends actions.
const turnPlanRevision=1
const planPrimaries=['strike','guard','skill','element','center']
const planAttacks=['strike','skill','element']
const planNames={strike:'Strike',guard:'Block',skill:'Class',element:'Gear',center:'Center'}
const canPlanTurn=s=>modernVoyage(s)&&s.phase==='battle'&&deck(s)&&!s.pass&&!s.waiting&&
 s.battle.line[0]?.kind==='hero'&&s.battle.line[0].i===s.turn&&alive(hero(s))
const canPlanTarget=(s,target)=>canPlanTurn(s)&&int(target,s.battle.foes.length-1)&&alive(s.battle.foes[target])
const canPlanAim=s=>!s.used&&!s.battle.side
const planWeights=s=>s.turnWeights?.[s.turn]

function legalPlanPrimaries(s){
 return planPrimaries.filter(op=>op==='skill'?maySkill(s):
  op==='element'?affinity(hero(s))!=null&&gearReady(s):op==='center'?mayCenter(s):true)
}
function turnPreview(s,target){
 if(!canPlanTarget(s,target))return null
 const battle={...s.battle,target}
 const now={...s,battle}
 const aim=canPlanAim(s)?sideOptions(now).find(opt=>opt.op==='aim').chance:null
 const outcomes=aim===null?null:[true,false].map(ok=>{
  const side={op:'aim',ok,aim:ok?target:null,cut:false,rip:false}
  const foes=[...battle.foes]
  foes[target]={...foes[target]}
  const trial={...now,battle:{...battle,foes,side},log:[]}
  if(ok)applyAim(trial,foes[target])
  return trial
 })
 const inspect=(state,op)=>{
  if(op==='center')return {focus:centerGain(state)}
  const {chance,dmg,ward,strain,impact:tuning,status,arcs,role}=deckPreview(state,op)
  if(op==='guard')return {ward,strain,...(role?{role}:{})}
  const arc=op==='element'&&affinity(hero(state))===2?linkedOther(state.battle):-1
  const impact={chance:Math.max(0,chance),dmg,defeats:dmg>=current(state).hp}
  if(tuning)return {...impact,tuning,status,arcs,...(role?{role}:{})}
  if(arc>=0)impact.arc={target:arc,dmg:trained(hero(state),5,1)?12:6}
  return impact
 }
 return {
  aim,
  aimEffects:outcomes?['Links '+letters[target],battle.foes[target].decoy?'reveals decoy':'',trained(hero(s),6,1)?'applies Quarry':''].filter(Boolean):[],
  steady:steadyStrike(now),
  rows:legalPlanPrimaries(now).map(op=>{
   const direct=inspect(now,op)
   if(!outcomes)return {op,direct}
   const [success,miss]=outcomes.map(outcome=>inspect(outcome,op))
   const combined=planAttacks.includes(op)?(aim*success.chance+(100-aim)*miss.chance)/100:null
   return {op,direct,success,miss,combined}
  })
 }
}

function weightedOptions(s,target){
 if(!canPlanTarget(s,target))return []
 const weights=planWeights(s)
 if(!weights)return []
 return legalPlanPrimaries(s).flatMap(op=>{
  const weight=weights[planPrimaries.indexOf(op)+1]
  return weight?[{op,weight}]:[]
 })
}
function weightedOrders(s,target){
 const options=weightedOptions(s,target)
 if(!options.length)return null
 // One stable decision per turn. Editing weights or scouting targets consumes no combat draws.
 const pick=rng(mixSeed(s.seed^Math.imul(s.number,0x21f0aaad)^0xa6313d87))
 let ticket=pick(options.reduce((total,row)=>total+row.weight,0))
 for(const {op,weight} of options){
  if(ticket<weight){
   const aim=canPlanAim(s)&&planAttacks.includes(op)&&pick(100)<planWeights(s)[0]
   return {op,aim}
  }
  ticket-=weight
 }
}
function plannedPrimary(s,target,op){
 if(!weightedOptions(s,target).some(row=>row.op===op))return null
 return op==='element'&&affinity(hero(s))===1?[op,s.turn]:[op]
}
function setTurnWeights(s,weights){
 expect(canPlanTurn(s)&&Array.isArray(weights)&&weights.length===planPrimaries.length+1&&
  int(weights[0],100)&&planPrimaries.every((_,i)=>int(weights[i+1],100)))
 s.turnPlanRules=turnPlanRevision
 s.turnWeights??=[]
 s.turnWeights[s.turn]=[...weights]
}
