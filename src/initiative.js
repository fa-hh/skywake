// Skywake IV • Round-based combat. The replay marker activates this ruleset once.
const stations=[
 {name:'Helm',perk:'−2 incoming',shade:'#80ebe0'},
 {name:'Rigging',perk:'+10 pp hit',shade:'#b8c5ff'},
 {name:'Prow',perk:'+2 damage',shade:'#ffbd7f'},
 {name:'Hold',perk:'−4 trap damage',shade:'#b8ee93'}
]
// Rows are stations, columns are berths 1 and 2. A saved Step names a
// berth by its historical ID. Never derive that ID from the screen order.
const seatRows=[[0,3],[1,4],[2,5],[6,7]]
const berths=seatRows.flat()
const station=q=>Math.floor(berths.indexOf(q)/2)
const columnOf=q=>berths.indexOf(q)%2
const seatName=q=>`${stations[station(q)].name} ${columnOf(q)+1}`
const drills=[
 [['Watchkeeper','Step beside an ally to intercept their next Claw this round.'],['Bulwark','Add 3 protection to a Block while the crew still has guard.']],
 [['Warm lantern','After a Step, heal yourself and any standing ally at your station by up to 4 HP.'],['Clear sight','A successful Aim adds another 4 damage against its target.']],
 [['Slipstream','After a Step, Strike deals 5 more damage this turn.'],['Last cut','Strike adds 6 damage against foes below half health.']],
 [['Wire cutters','A Step disarms this round’s trap.'],['Primer','A Strike hit paints the foe with Flux for the next hit (+3).']],
 [['Dead stop','A successful Snip also cancels the next enemy slot.'],['Hot fuse','Strike adds 4 damage while a round trap is armed.']],
 [['Conduit','Step to link all living foes through next round.'],['Overload','Stormwire arcs for 6 extra damage.']],
 [['Lifeline','Step to an empty station to tow one threatened ally beside you.'],['Hunter’s eye','A successful Aim marks your target for two hits (+4).']],
 [['Sea shanty','Step to restore 5 HP to the most wounded standing hero.'],['Encore','A Reprise hit also heals all standing heroes by 6 HP.']]
]
const elements=[
 {name:'Cinder Coil',type:'Ember',base:5,chance:88,desc:'Scorch this berth for 5 damage at round end.'},
 {name:'Rimeglass',type:'Frost',base:6,chance:90,desc:'Anchor one hero against pushes and block 3 per hit this round.'},
 {name:'Stormwire',type:'Storm',base:6,chance:86,desc:'Arc for 6 to a second linked foe if both are linked.'}
]
gear.push({name:'Coal knife'},{name:'Frost sling'},{name:'Spark fork'})
const elementOf=id=>id==null||slot(id)!==0?null:id%3
const affinity=h=>elementOf(h.gear[0])
const trained=(h,id,path)=>h.id===id&&h.path===path
const learned=h=>drills[h.id][h.path]
const deck=s=>!!s.battle?.line
const forewarned=(s,h,detail)=>tell(s,`Research · ${who(h)} · ${learned(h)[0]} · ${detail}`)
function deckRules(s,at,version){
 s.deckAt=at;s.imported=version
 for(const h of s.party){
  h.path=null
  if(at===-1)h.gear[0]=starter(h.id)
 }
 if(s.battle)s.battle.legacyVersion=version
 return s
}
function expedition(conf,pace,revision=combatRevision){
 expect(revision===0||revision===combatRevision)
 const s=deckRules(launch(conf,pace),-1,5)
 s.classRules=1
 if(revision)s.combatRules=revision
 if(revision&&fair(s))s.roomRules=fairRoomRevision
 return s
}
const qualifies=s=>s.party.some(h=>h.path===null)&&(fair(s)?s.floor<3:sites.includes(s.pos))
function camp(s){
 s.phase='research'
 s.captain=s.turn
 tell(s,'Research unlocked for the whole crew.')
}
function chooseDrill(s,n){
 const p=hero(s)
 expect(p.path===null&&int(n,1))
 p.path=n
 forewarned(s,p,'Learned for this voyage.')
 const old=s.turn
 if(s.party.some(h=>h.path===null)){
  do{s.turn=(s.turn+1)%s.party.length}while(hero(s).path!==null)
 }else{
  s.turn=s.captain;delete s.captain
  nextStop(s)
 }
 s.pass=!!s.local&&s.turn!==old
}
const liveOrder=(arr,first=0)=>arr.map((_,j)=>(first+j)%arr.length).filter(i=>alive(arr[i]))
function deploy(s){
 const f=s.battle
 Object.assign(f,{seats:[0,2,4,5].slice(0,s.party.length),lead:s.turn,firstDraw:s.draws,cooled:s.party.map(()=>-1)})
 if(s.encounterRules)f.bound=[]
 if(modernVoyage(s))f.steadied=[]
 schedule(s)
 if(s.finale?.ward)f.shelter=s.finale.ward
}
function schedule(s){
 const f=s.battle,heroes=liveOrder(s.party,f.lead),foes=liveOrder(f.foes,f.round%f.foes.length)
 Object.assign(f,{line:[],rip:[],anchor:[],cover:0,escort:null,cut:false,side:null})
 if(s.encounterRules)f.shelter=0
 if(modernVoyage(s))f.disrupted=false
 if(s.roomRules)Object.assign(f,{windward:[],artifactUsed:null})
 const addHero=i=>f.line.push({kind:'hero',i})
 const delayed=[],staggered=[]
 let split
 if(usesSequences(s)){
  const patterns=foes.map((i,j)=>planSequence(s,i,heroes,j))
  split=patterns.flat()
  const lead=split[0]
  if(lead?.beats===2){
   addHero(heroes[0])
   f.line.push(lead)
  }
 }
 const addFoe=(i,j)=>{
  const e=f.foes[i],victim=heroes[(f.round+j)%heroes.length],seat=f.seats[victim]
  if(split){
   for(const v of split.filter(slot=>slot.i===i)){
    if(v.beat===1)continue
    if(v.beat===2)staggered.push(v)
    else if(v.support)delayed.push(v)
    else f.line.push(v)
   }
   return
  }
  if(e.enemyId){
   const intent=voyageIntent(s,i,heroes,j)
   if(intent.support)delayed.push(intent)
   else f.line.push(intent)
   return
  }
  if(s.combatRules&&e.type===0)e.plate=true
  if(s.combatRules&&e.type===2&&f.round%3===0){
   delayed.push({kind:'foe',i,siphon:true,name:'Siphon',heal:6})
   return
  }
  const move=(e.type+f.round)%3,area=move!==0
  const raw=[7,5,8][move]+e.extra+(e.boss&&e.type===1&&move===1?2:0)
  const chance=Math.min(96,[85,80,74][move]+(fair(s)?s.floor*3:s.mode===1?6:0))
  const name=s.combatRules&&e.type===1&&move===1?'Crosswind':['Claw','Squall','Crush'][move]
  f.line.push({kind:'foe',i,seat,area,move,raw,chance,name})
 }
 heroes.slice(split?.[0]?.beats===2?1:0,2).forEach(addHero)
 if(heroes.length>2)addFoe(foes[0],0)
 heroes.slice(2).forEach(addHero)
 foes.forEach((v,j)=>{if(heroes.length<=2||j)addFoe(v,j)})
 f.line.push(...delayed,...staggered)
 if(s.tempoRules){
  const extra=tempoSlot(s,heroes,foes)
  if(extra){
   f.line.push(extra)
   const name=extra.kind==='hero'?who(s.party[extra.i]):f.foes[extra.i].name
   tell(s,`Initiative · ${name} gains the extra turn this round.`)
  }
 }
 if(fair(s)&&f.round%2===0){
  const t=floorOf(s)
  f.line.push({kind:'trap',seat:f.seats[heroes[(heroes.length-1+f.round)%heroes.length]],area:t.all,all:t.all,chance:t.risk,name:t.trap,raw:t.harm})
 }
 f.actor=foes[0]
}
const threatens=(v,q)=>!v.siphon&&!v.support&&(v.locked?v.locked.includes(q):v.all||(v.rows?v.rows.includes(station(q)):v.area?station(v.seat)===station(q):v.seat===q))
const inactive=(f,v)=>v.kind==='trap'?f.cut:!!v.cancel||!alive(f.foes[v.i])
const risksAt=(f,q)=>f.line.filter(v=>v.kind!=='hero'&&!inactive(f,v)&&threatens(v,q))
const openSeats=f=>berths.filter(n=>!f.seats.includes(n))
const paired=q=>seatRows[station(q)][1-columnOf(q)]
const trapLive=f=>!f.cut&&f.line.some(x=>x.kind==='trap')
const linked=(f,e)=>e.link>=f.round
function cancelFoe(s){
 const f=s.battle,slot=f.line.find(v=>v.kind==='foe'&&!inactive(f,v))
 if(slot){slot.cancel=true;tell(s,`Slot ${letters[slot.i]} cancelled.`)}
}
function stepTo(s,i,to,tag){
 const f=s.battle,from=f.seats[i]
 expect(openSeats(f).includes(to))
 f.seats[i]=to
 s.fx.push({op:'walk',from,to,n:i,i:f.target,title:tag+' · '+seatName(to),ok:true})
 tell(s,`${tag} · ${who(s.party[i])} moved to ${seatName(to)}.`)
}
function onStep(s,to){
 const h=hero(s),f=s.battle
 stepTo(s,s.turn,to,'Step')
 f.side={op:'step',ok:true}
 if(h.path!==0)return
 const near=f.seats.indexOf(paired(to))
 if(h.id===0&&near>=0&&alive(s.party[near])){
  f.escort={guard:s.turn,ally:near}
 }else if(h.id===1){
  for(const [j,p] of s.party.entries())if(alive(p)&&station(f.seats[j])===station(to))recover(s,p,4)
 }else if(h.id===3&&trapLive(f))f.cut=true
 else if(h.id===5){for(const e of f.foes)if(alive(e))e.link=f.round+1}
 else if(h.id===6&&near===-1){
  const j=s.party.findIndex((p,i)=>p!==h&&alive(p)&&risksAt(f,f.seats[i]).length)
  if(j===-1)return
  stepTo(s,j,paired(to),'Lifeline')
 }else if(h.id===7){
  const p=s.party.filter(alive).sort((a,b)=>(cap(s,b)-b.hp)-(cap(s,a)-a.hp))[0]
  recover(s,p,5)
 }else return
 forewarned(s,h,learned(h)[1])
}
function crewSecondary(s,op){
 const f=s.battle,h=hero(s),e=current(s)
 if(op==='snip')expect(trapLive(f))
 secondary(s,op)
 if(!f.side.ok)return
 if(op==='snip'){
  f.cut=true
  if(s.combatRules&&h.id===4)f.kitSnipped=true
  if(trained(h,4,0)){cancelFoe(s);forewarned(s,h,'Snip reinforced.')}
 }
 if(op==='aim')applyAim(s,e)
}
function applyAim(s,e){
 const f=s.battle,h=hero(s)
 e.link=f.round+1
 if(s.encounterRules)revealDecoy(s,f.target,'Aim')
 tell(s,`Aim · ${letters[f.target]} linked through round ${f.round+2}.`)
 if(trained(h,6,1)){e.quarry=2;forewarned(s,h,'Quarry ×2')}
}
function deckPreview(s,op){
 const h=hero(s),f=s.battle,e=current(s),pos=station(f.seats[s.turn])
 const role=roleEdge(s,op)
 if(op==='guard'){
  const d=defense(f)
  const receipt=d.ward&&role?roleReceipt(s,role):''
  if(receipt)d.ward+=role.ward
  if(d.ward&&trained(h,0,1))d.ward+=3
  return {chance:100,dmg:0,...d,...(receipt?{role:receipt}:{})}
 }
 const aim=f.side?.aim===f.target
 const raw=ratings(s,h),edge=classEdge(s,op)
 const plus=aim&&trained(h,1,1)?4:op!=='strike'?0:
  trained(h,2,0)&&f.side?.op==='step'?5:trained(h,2,1)&&e.hp*2<e.max?6:trained(h,4,1)&&trapLive(f)?4:0
 const shell=!e.enemyId&&e.boss&&e.type===0&&f.round%3===0?2:0
 const pierce=op==='skill'&&h.id===2&&e.hp*2<e.max?4:0
 const buff=aimBonus(s),plate=plateReduction(s,e,f.seats[s.turn])
 const mod=voyageModifiers(s,e,role)
 const dmg=Math.max(1,raw[op]+pierce+(aim?buff.damage:0)+(e.mark?3:0)+(e.quarry?4:0)-shell+(pos===2?2:0)+plus+edge.power-plate+mod.damage)
 const evasions=s.rolesRules?{coilwyrm:2,riveter:0,lurewing:9,stormheart:5}:null
 const evasion=(evasions?.[e.enemyId]??enemyFamilies[e.enemyId]?.evasion??[0,6,3][e.type])+(e.boss?4:0)
 const threshold=raw[op+'Hit']-evasion+(aim?buff.hit:0)+(pos===1?10:0)+edge.hit+mod.hit+(role?.hit||0)
 const chance=Math.min(100,s.rolesRules?Math.max(0,threshold):threshold)
 if(!s.tempoRules)return {dmg,chance,plus,edge}
 const tuning=primaryTuning(s,op,dmg)
 return {dmg:tuning.impact.damage,chance,plus,edge,...tuning,...(role?{role:roleReceipt(s,role)}:{})}
}
function linkedOther(f){
 return linked(f,f.foes[f.target])?f.foes.findIndex((v,i)=>i!==f.target&&alive(v)&&linked(f,v)):-1
}
function castElement(s,fx,n,attack={}){
 const f=s.battle,h=hero(s),e=current(s),which=affinity(h)
 if(which===0){
  if(!s.tempoRules||attack.status&&effectRoll(s,letters[f.target],attack.status)){
   e.burn={n:s.turn,d:attack.status?.damage??5}
   tell(s,`Gear · Cinder Coil scorched ${letters[f.target]} until round end.`)
  }
 }else if(which===1){
  f.anchor[n]=true;fx.protect=n
  tell(s,`Gear · Rimeglass anchors ${who(s.party[n])} this round.`)
 }else{
  const j=linkedOther(f)
  if(j>=0){
   const boost=trained(h,5,1)
   fx.arcDamage=attack.arcs?.[0]?.damage??(boost?12:6)
   fx.chain.push(j);harmFoe(s,j,fx.arcDamage)
   if(s.encounterRules)revealDecoy(s,j,'Stormwire')
   if(s.combatRules)breakSiphon(s,j)
   if(boost)forewarned(s,h,'Arc +6')
   tell(s,`Gear · Stormwire arced to ${letters[j]} for ${fx.arcDamage}.`)
  }else tell(s,'Gear · Stormwire struck one foe. Link two to arc.')
 }
}
function deckPrimary(s,op,n){
 const h=hero(s),id=h.id,f=s.battle,e=current(s),i=f.target
 const skill=op==='skill',guard=op==='guard',element=op==='element',aff=affinity(h)
 expect(['skill','guard','strike','element'].includes(op)&&alive(h)&&alive(e)&&(!skill||maySkill(s)))
 if(element)expect(aff!=null&&gearReady(s)&&(aff===1?int(n,s.party.length-1)&&alive(s.party[n]):n===undefined))
 const a=deckPreview(s,op)
 const source=skill?'Class':element?'Gear':'Crew',title=skill?crew[id].skill:element?elements[aff].name:guard?'Block':'Strike'
 if(a.role)tell(s,a.role+'.')
 const ok=guard||roll(s,title+' '+letters[i],a.chance)
 if(skill)changeFocus(s,h,-2,title)
 if(element)f.cooled[s.turn]=f.round+1
 const fx={op,n:s.turn,i,title,dmg:ok?a.dmg:0,ok,chain:[]}
 if(element)fx.element=aff
 s.fx.push(fx)
 if(guard){
  f.blocks=(f.blocks||0)+1
  f.cover=Math.max(f.cover,a.ward)
  if(a.ward&&trained(h,0,1))forewarned(s,h,'Guard +3')
  if(a.strain){
   takeHit(h,a.strain)
   s.fx.push({op:'trap',ok:true,n:s.turn,i,title:'Fatigue',struck:[[s.turn,a.strain]]})
  }
  tell(s,`Block · ${f.cover} protection against the next foe.${a.strain?' Fatigue −'+a.strain+' HP.':''}`)
 }else{
  spendSetups(s,e,ok,i)
  if(f.side?.rip)f.rip[s.turn]=true
  if(a.edge.hit)tell(s,'Footwork · +12 points to hit.')
  if(ok){
   f.blocks=0;harmFoe(s,i,a.dmg)
   openPlate(s,e)
   pairReceipts(s,s.turn,i,op)
   if(a.edge.power)tell(s,`${profiles[id].name} · +${a.edge.power} damage.`)
   if(s.classRules&&id===3&&element)tell(s,'Tinker · +2 gear damage.')
   if(a.plus)forewarned(s,h,`+${a.plus} damage`)
   if(e.mark)e.mark--
   if(e.quarry)e.quarry--
   if(element)castElement(s,fx,n,a)
   if(op==='strike'){
    recoverSteadyFocus(s)
    if(s.classRules)strikeGift(s,h,fx)
    if(!alive(e)&&bonus(h,'finisher'))changeFocus(s,h,bonus(h,'finisher'),'Echo pin · Finishing Strike')
    if(trained(h,3,1)&&alive(e)&&(!s.tempoRules||a.status&&effectRoll(s,letters[i],a.status))){
     e.mark=Math.max(e.mark||0,1);forewarned(s,h,'Flux primed')
    }
   }
   if(skill){
    recover(s,h,bonus(h,'heal'))
    if(id===0)f.cover=100
    if(id===1)s.party.filter(alive).forEach(p=>recover(s,p,5))
    if(id===3&&(!s.tempoRules||a.status&&effectRoll(s,letters[i],a.status)))e.mark=2
    if(id===4){
     const special=s.encounterRules&&channelSlot(f,i)
     if(special)interruptSlot(s,special,title)
     else if(!s.combatRules||!breakSiphon(s,i))cancelFoe(s)
     f.cut=true
    }
    if(id===5)f.foes.forEach((v,j)=>{
     if(alive(v))v.link=f.round+1
     if(j!==i&&alive(v)){
      const damage=a.arcs?.find(arc=>arc.target===j)?.damage??5
      if(s.tempoRules){
       fx.chainDamage??={}
       fx.chainDamage[j]=damage
      }
      harmFoe(s,j,damage);fx.chain.push(j)
      if(s.encounterRules)revealDecoy(s,j,'Arc chain')
      if(s.combatRules)breakSiphon(s,j)
     }
    })
    if(id===6&&(!s.tempoRules||a.status&&effectRoll(s,letters[i],a.status)))e.quarry=2
    if(id===7){
     for(const p of s.party)if(p!==h){
      if(!alive(p))recover(s,p,s.rolesRules?12:9)
      changeFocus(s,p,1,'Reprise · Hit')
     }
     if(h.path===1){s.party.forEach(p=>recover(s,p,6));forewarned(s,h,'Crew healed up to 6 HP')}
    }
   }
  }
  tell(s,`${source} · ${who(h)} · ${title} ${ok?'hit '+letters[i]+' for '+a.dmg:'missed'}.`)
 }
 if(!s.party.some(alive))return finish(s,'lost')
 if(!f.foes.some(alive))return spoils(s)
 s.waiting={op,title,source,ok,dmg:fx.dmg}
 if(!s.pace)advanceDeck(s)
}
function projectedHarm(s,v,j,q=s.battle.seats[j],shield=wardFor(s,s.battle.cover)){
 const f=s.battle,p=s.party[j]
 const stats=ratings(s,p),trap=v.kind==='trap'
 return Math.max(0,incomingDamage(s,v,j).damage-(trap?stats.trap:stats.armor)-(station(q)===0?2:0)-(trap?(station(q)===3?4:0):shield)-(f.anchor[j]?3:0))
}
function intentTargets(s,v,escort=s.battle.escort){
 const f=s.battle
 const list=liveOrder(s.party).filter(j=>threatens(v,f.seats[j]))
 if(v.kind==='foe'&&!v.area&&escort&&list.includes(escort.ally)&&alive(s.party[escort.guard])){
  return {list:[escort.guard],intercepted:true}
 }
 return {list,intercepted:false}
}
function runIntent(s,v){
 const f=s.battle,trap=v.kind==='trap'
 const label=trap?v.name:letters[v.i]+' '+v.name
 if(inactive(f,v)){tell(s,`${label} · ${trap?'disarmed':'slot cancelled'}.`);return}
 if(v.support){voyageSupport(s,v);return}
 if(v.siphon){
  const e=f.foes[v.i],heal=Math.min(e.max-e.hp,v.heal)
  e.hp+=heal
  s.fx.push({op:'siphon',i:v.i,n:s.turn,title:label,ok:true,heal})
  tell(s,`${label} · Recovered ${heal} HP.`)
  return
 }
 const {list:hitList,intercepted}=intentTargets(s,v)
 if(intercepted){
  tell(s,'Research · Watchkeeper intercepted Claw.')
  if(s.combatRules&&s.party[f.escort.ally].id===1)f.daybreakGuard=true
  f.escort=null
 }
 const shield=wardFor(s,f.cover)
 if(!trap){
  f.cover=0
  if(s.encounterRules)f.shelter=0
 }
 if(!hitList.length){
  // The slot spent no roll. Show only the vacated area, with no dodge or recoil.
  if(v.intentId)s.fx.push({op:'evade',i:v.i,n:s.turn,title:label,ok:true,enemyId:v.enemyId,
   cue:v.cue,phase:v.phase,area:berths.filter(q=>threatens(v,q)),...intentPlayback(v)})
  tell(s,`${label} · Empty target. Evaded.`)
  return
 }
 const ok=roll(s,label,v.chance),struck=[]
 const fx={op:trap?'trap':'foe',i:trap?f.target:v.i,n:hitList[0],title:label,ok,struck}
 if(v.intentId&&intercepted)fx.intercepted=true
 if(v.enemyId)Object.assign(fx,{enemyId:v.enemyId,cue:v.cue,phase:v.phase,area:berths.filter(q=>threatens(v,q)),...intentPlayback(v)})
 s.fx.push(fx)
 if(!ok)return
 for(const j of hitList){
  const p=s.party[j],d=projectedHarm(s,v,j,f.seats[j],shield)
  takeHit(p,d);struck.push([j,d])
 }
 tell(s,`${label} · ${struck.map(([j,d])=>who(s.party[j])+' −'+d).join(', ')}`)
 if(trap)return
 if(!s.tempoRules&&binds(v)&&struck.some(([,damage])=>damage>0)){
  const row=station(v.seat)
  f.bound[row]=f.round+1
  tell(s,`${stations[row].name} · Bound through round ${f.round+2}. Attacks from that row deal 2 less damage.`)
 }
 const e=f.foes[v.i]
 if(!e.enemyId&&e.boss&&e.type===2&&v.move===2&&struck.some(([,d])=>d))e.hp=Math.min(e.max,e.hp+3)
 for(const [j,d] of struck){
  const p=s.party[j]
  if(!alive(p))continue
  const effect=incomingEffect(s,v,j,d,p.hp+d)
  if(effect?.kind==='bind'&&effectRoll(s,who(p),effect)){
   f.gripped??=[]
   f.gripped[f.seats[j]]=f.round+1
   tell(s,`${seatName(f.seats[j])} · Bound through round ${f.round+2}. Attacks from that berth deal 2 less damage.`)
  }
  if(d&&f.rip[j]&&alive(e)){
   f.rip[j]=false
   const power=5+bonus(p,'rip')
   s.fx.push({op:'return',ok:true,n:j,i:v.i,dmg:power,title:'Riposte'})
   harmFoe(s,v.i,power)
   tell(s,`Reaction · ${who(p)} returned ${power} to ${letters[v.i]}.`)
  }
  if(s.tempoRules?effect?.kind==='shove'&&effectRoll(s,who(p),effect):pushes(s,v)&&d&&!f.anchor[j]&&!f.windward?.[j]){
   const open=openSeats(f).sort((a,b)=>a-b).find(q=>station(q)!==station(v.seat))
   if(open!=null)stepTo(s,j,open,v.name)
  }
 }
}
function advanceDeck(s){
 const f=s.battle,last=s.turn
 s.waiting=null;f.side=null;s.used=false;f.line.shift()
 if(s.roomRules)f.artifactUsed=null
 while(true){
  if(!s.party.some(alive))return finish(s,'lost')
  if(!f.foes.some(alive))return spoils(s)
  if(!f.line.length){
   f.foes.forEach((v,i)=>{
    if(v.burn&&alive(v)){
     s.fx.push({op:'burn',n:v.burn.n,i,title:'Cinder Coil',ok:true,dmg:v.burn.d})
     harmFoe(s,i,v.burn.d)
     tell(s,`Gear · Scorch dealt ${v.burn.d} to ${letters[i]}.`)
    }
    delete v.burn
   })
   if(!f.foes.some(alive))return spoils(s)
   f.round++;schedule(s)
  }
  const v=f.line[0]
  if(v.kind==='hero'&&alive(s.party[v.i])){
   s.turn=v.i;s.number++
   s.pass=!!s.local&&s.turn!==last
   const next=f.line.find(x=>x.kind==='foe'&&!inactive(f,x))
   f.target=next?.i??f.foes.findIndex(alive)
   return
  }
  if(v.kind!=='hero')runIntent(s,v)
  f.line.shift()
 }
}
// A v1/v2 encounter keeps its original one-foe attack and response functions.
// The wrapper is only the display adapter used by later editions.
function classicAction(s,op,len){
 const wrapper=s.battle
 if(!s.waiting&&!['strike','guard','skill'].includes(op))return false
 expect(len===1&&(s.waiting?op==='endTurn':op!=='endTurn'))
 const old=wrapper.foes[0]
 const incoming=s.waiting?intent({battle:old}):null
 const n=s.turn,before=s.party.map(h=>h.hp)
 if(op==='skill')expect(hero(s).focus>=2)
 s.battle=old
 if(s.waiting){
  const w=s.waiting;s.waiting=null
  counter(s,w)
  s.fx.push({op:'foe',i:0,n,ok:true,title:incoming.name,struck:s.party.flatMap((p,j)=>j===n||incoming.all?[[j,before[j]-p.hp]]:[])})
 }else{
  const dmg=damage(s,op)
  attack(s,op)
  s.fx.push({op,ok:true,i:0,n,dmg,chain:[],title:op==='skill'?crew[s.party[n].id].skill:op==='guard'?'Parry':'Strike'})
 }
 if(s.phase==='battle'){
  wrapper.round=old.round;s.battle=wrapper
  if(s.waiting){s.waiting.legacy=true;s.waiting.ok=true}
 }else if(s.phase==='site'&&qualifies(s))camp(s)
 return true
}
function deckAction(s,op,n,len){
 if(s.pass)return false
 if(s.phase==='research'){
  if(op==='pace')return false
  expect(op==='research'&&len===2)
  chooseDrill(s,n);return true
 }
 if(s.phase!=='battle')return false
 const f=s.battle
 s.fx=[]
 if(!deck(s)){
  if(f.legacyVersion<=2){
   if(classicAction(s,op,len))return true
   expect(['pace','drink','target'].includes(op))
  }
  if(f.legacyVersion===3)expect(op!=='tea')
  return false
 }
 if(s.waiting){
  expect(len===1&&op==='endTurn')
  advanceDeck(s);return true
 }
 if(['tea','drink','pace','target'].includes(op))return false
 if(op==='talent')useTalent(s,n,len)
 else if(op==='center'){
  expect(len===1)
  center(s)
 }
 else if(op==='disrupt'){
  expect(len===1&&mayDisrupt(s))
  const v=channelSlot(f,f.target)
  changeFocus(s,hero(s),-1,'Disrupt')
  interruptSlot(s,v,'Disrupt')
  if(modernVoyage(s)){
   f.side={op:'disrupt',ok:true}
   f.disrupted=true
  }else{
   s.waiting={op,title:'Disrupt',source:'Crew',ok:true,dmg:0}
   if(!s.pace)advanceDeck(s)
  }
 }else if(['step','aim','riposte','snip'].includes(op)){
  expect(!f.side&&!s.used)
  if(op==='step'){
   expect(len===2&&openSeats(f).includes(n))
   onStep(s,n)
  }else{
   expect(len===1)
   crewSecondary(s,op)
  }
 }else{
  expect(len===(op==='element'&&affinity(hero(s))===1?2:1))
  deckPrimary(s,op,n)
 }
 return true
}
