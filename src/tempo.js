// Tempo is a voyage rule. Its initiative draw never advances the combat dice.
const tempoRevision=1
function tempoVoyage(conf,pace){
 const s=voyageSeven(conf,pace)
 s.tempoRules=tempoRevision
 return s
}

const damageLabels={steel:'Steel',pierce:'Piercing',ember:'Ember',frost:'Frost',storm:'Storm',aether:'Aether'}
const statusLabels={scorch:'Scorch',flux:'Flux',quarry:'Quarry',bind:'Bind',shove:'Shove'}
const skillDamage=['steel','aether','pierce','storm','ember','storm','frost','aether']
const gearDamage=['ember','frost','storm']
const heroTempo=[
 {speed:6,damage:{steel:20,pierce:20},status:{shove:25}},
 {speed:7,damage:{aether:25,ember:-20},status:{bind:15}},
 {speed:12,damage:{pierce:25,storm:-20},status:{bind:-15}},
 {speed:8,damage:{storm:25,frost:-20},status:{shove:15}},
 {speed:10,damage:{ember:25,frost:-20},status:{bind:10}},
 {speed:11,damage:{storm:25,steel:-20},status:{shove:-15}},
 {speed:9,damage:{frost:25,ember:-20},status:{bind:25}},
 {speed:7,damage:{aether:25,pierce:-20},status:{shove:10}}
]
const foeTempo={
 coilwyrm:{speed:10,damage:{pierce:20,ember:25,frost:-25},status:{quarry:20,scorch:20}},
 riveter:{speed:6,damage:{steel:20,frost:25,storm:-25},status:{flux:-15,quarry:20}},
 lurewing:{speed:12,damage:{aether:25,storm:20,pierce:-25},status:{flux:15,scorch:-15}},
 stormheart:{speed:8,damage:{storm:25,aether:-25},status:{flux:25,quarry:25,scorch:15}}
}
const tempoProfile=actor=>actor.enemyId?foeTempo[actor.enemyId]:heroTempo[actor.id]
function resistDamage(actor,type,base){
 const resistance=tempoProfile(actor).damage[type]||0
 return {type,base,resistance,damage:Math.round(base*(100-resistance)/100)}
}
function resistEffect(actor,kind,base){
 const resistance=tempoProfile(actor).status[kind]||0
 return {kind,base,resistance,chance:Math.max(0,Math.min(100,base-resistance))}
}
const effectRoll=(s,actor,effect)=>roll(s,statusLabels[effect.kind]+' · '+actor,effect.chance)

function tempoCandidates(s,heroes=liveOrder(s.party),foes=liveOrder(s.battle.foes)){
 return [
  ...heroes.map(i=>({kind:'hero',i,chance:tempoProfile(s.party[i]).speed})),
  ...foes.map(i=>({kind:'foe',i,chance:tempoProfile(s.battle.foes[i]).speed}))
 ]
}
function tempoSlot(s,heroes,foes){
 const f=s.battle,place=fair(s)?s.floor:s.pos
 const seed=mixSeed(s.seed^Math.imul(place+1,0x1b873593)^Math.imul(f.round+1,0x9e3779b9))
 let ticket=rng(seed)(100)
 // Each living actor owns a disjoint interval. The leftover interval is no bonus.
 for(const {kind,i,chance} of tempoCandidates(s,heroes,foes)){
  if(ticket<chance){
   if(kind==='hero')return {kind,i,extra:true}
   const e=f.foes[i],seat=f.seats[heroes[(f.round+i)%heroes.length]]
   const cue={coilwyrm:'fang',riveter:'rivet',lurewing:'sweep',stormheart:'staticWake'}[e.enemyId]
   return {kind,i,extra:true,enemyId:e.enemyId,cue,name:'Rush',raw:4+e.extra,chance:82,
    seat,locked:[seat],shape:'berth',intentId:f.round+'-'+i+'-rush',
    variant:'rush',timing:{durationMs:620,impactMs:310}}
  }
  ticket-=chance
 }
 return null
}

function primaryTuning(s,op,base){
 const h=hero(s),e=current(s),f=s.battle
 const type=op==='skill'?skillDamage[h.id]:op==='element'?gearDamage[affinity(h)]:'steel'
 const impact=resistDamage(e,type,base)
 const effect=op==='element'&&type==='ember'?'scorch':
  op==='skill'&&h.id===6?'quarry':
  (op==='skill'&&h.id===3||op==='strike'&&trained(h,3,1))?'flux':null
 const status=effect&&e.hp>impact.damage?resistEffect(e,effect,85):null
 if(status?.kind==='scorch')status.damage=resistDamage(e,'ember',5).damage
 const arc=op==='element'&&type==='storm'?linkedOther(f):-1
 const targets=op==='skill'&&h.id===5?liveOrder(f.foes).filter(i=>i!==f.target):arc<0?[]:[arc]
 const arcs=targets.map(target=>({target,...resistDamage(f.foes[target],'storm',op==='skill'?5:trained(h,5,1)?12:6)}))
 return {impact,status,arcs}
}
function incomingDamage(s,v,j){
 if(!s.tempoRules||v.kind==='trap')return {damage:v.raw,resistance:0}
 const type={coilwyrm:'pierce',riveter:'steel',lurewing:'frost',stormheart:'storm'}[v.enemyId]
 return resistDamage(s.party[j],type,v.raw)
}
const binds=v=>v.bind||v.cue==='constrict'&&!v.variant
function incomingEffect(s,v,j,damage,hp=s.party[j].hp){
 if(!s.tempoRules||v.kind==='trap'||damage<=0||damage>=hp)return null
 if(binds(v))return resistEffect(s.party[j],'bind',85)
 const f=s.battle
 if(pushes(s,v)&&!f.anchor[j]&&!f.windward?.[j]&&openSeats(f).some(q=>station(q)!==station(v.seat))){
  return resistEffect(s.party[j],'shove',85)
 }
 return null
}
