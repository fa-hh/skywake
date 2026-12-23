// The rules marker is set before replay. Early offers are reconstructed from
// victories, whether a player equips them or sends them to the stash.
const lootRevision=1
function enableEarlyLoot(s){
 s.lootRules=lootRevision
 s.earlyGear=[]
}
function lootVoyage(conf,pace){
 const s=rolesVoyage(conf,pace)
 enableEarlyLoot(s)
 return s
}

function fitsCrew(s,id,k){
 const offer=gearStats(s,id)
 return s.party.some(h=>{
  const worn=gearStats(s,h.gear[k])
  // A tradeoff can still be useful if it improves one of the visible stats
  // or item perks for a teammate.
  return Object.entries(offer).some(([stat,amount])=>amount>(worn?.[stat]||0))
 })
}

function earlyGearDrop(s,r,k){
 const first=k*3
 const weights=[first,first+1,first+2].map(id=>{
  if(!fitsCrew(s,id,k)||s.bag.includes(id))return 1
  if(s.earlyGear.includes(id)||s.party.some(h=>h.gear[k]===id))return 3
  return 12
 })
 let ticket=r(weights.reduce((sum,weight)=>sum+weight,0))
 for(const [offset,weight] of weights.entries()){
  if(ticket<weight)return first+offset
  ticket-=weight
 }
}

function battleDrops(s,r){
 const start=r(3),early=s.lootRules&&s.wins<2
 const drops=s.battle.foes.map((e,i)=>{
  const k=(start+i)%3
  return {from:e.name,id:early?earlyGearDrop(s,r,k):k*3+r(3)}
 })
 if(early)s.earlyGear.push(...drops.map(item=>item.id))
 return drops
}
