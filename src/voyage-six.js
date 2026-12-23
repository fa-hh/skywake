// The encounter revision affects only voyages commissioned with Skywake 6.
const encounterRevision=2
const enemyFamilies={
 coilwyrm:{name:'Coilwyrm',type:0,evasion:0},
 riveter:{name:'Riveter',type:0,evasion:1},
 lurewing:{name:'Lurewing',type:1,evasion:5},
 stormheart:{name:'Stormheart',type:2,evasion:3}
}
const patrolFamilies=['coilwyrm','riveter','lurewing']
const routeNames=['Lookout lane','Wreck lane']
const routeRewards=[
 [{label:'1 Spark tea',tea:1},{label:'1 tonic',tonic:1},{label:'4 gold',gold:4}],
 [{label:'2 Spark tea',tea:2},{label:'1 extra gear drop',gear:true},{label:'7 gold',gold:7}]
]

function voyageSix(conf,pace,revision=encounterRevision){
 expect([1,encounterRevision].includes(revision))
 const s=expedition(conf,pace)
 s.encounterRules=revision
 return s
}

function encounterLineup(s,base,route=0){
 const night=fair(s),z=night?s.floor:s.pos
 const random=rng(mixSeed(s.seed^Math.imul(z+1,0x552d6ff1)))
 const patrol=patrolFamilies.slice(),first=random(3)
 const lead=patrol.splice(first,1)[0]
 if(random(2))patrol.reverse()
 const main=[lead,...patrol]
 const boss=night?s.floor===3:base.boss
 if(!night)return boss?['stormheart',...main.slice(0,2)]:main.slice(0,2)
 if(boss)return ['stormheart',...(route?[main[1],main[2]]:main.slice(0,2))]
 if(route)return [main[1],main[2],...(s.floor>=1?[main[0]]:[])]
 return main.slice(0,s.floor>=2?3:2)
}

function routeReward(s,route){
 const choose=fairRoomRng(s,route?0x9ca7a9cd:0x507bdd9c)
 return routeRewards[route][choose(3)]
}

function routeOffer(s,route){
 if(modernVoyage(s))return voyageRouteDetail(s,route)
 const names=encounterLineup(s,null,route).map(id=>enemyFamilies[id].name)
 return names.join(' · ')+' · '+(route?'+2 total foe HP per hero · ':'')+'Win: '+routeReward(s,route).label
}

function awardRoute(s,r){
 if(!s.encounterRules||!fair(s)||!s.floor||modernVoyage(s))return
 const reward=routeReward(s,s.route)
 if(reward.tea)s.tea+=reward.tea
 if(reward.tonic)s.tonics+=reward.tonic
 if(reward.gold)s.coins+=reward.gold
 if(reward.gear)s.loot.push({from:routeNames[s.route],id:r(9)})
 tell(s,routeNames[s.route]+' · Earned '+reward.label+'.')
}

const combatCues={
 constrict:{name:'Constrict',move:2,raw:6,chance:84,counter:'Step out of the locked row, Block, or interrupt. Damage binds the row through the next round.'},
 fang:{name:'Fang jab',move:0,raw:5,chance:85},
 buildCover:{name:'Build cover',support:'cover',counter:'Interrupt the builder. Bypass completed cover from Prow or with Flux or Quarry.'},
 rivet:{name:'Rivet shot',move:0,raw:6,chance:82},
 castDecoy:{name:'Cast decoy',support:'decoy',counter:'Interrupt the cast. Reveal a decoy with a link, Quarry, or an arc.'},
 sweep:{name:'Keel sweep',move:1,raw:5,chance:78},
 staticWake:{name:'Static wake',move:2,raw:6,chance:86,counter:'Leave the locked row, Block, or interrupt this slot.'},
 doubleSurge:{name:'Double surge',move:1,raw:7,chance:88,counter:'Step out of both locked rows, Block, or interrupt this slot.'},
 heartbreak:{name:'Heartbreak',move:2,raw:8,chance:90,counter:'Every row is threatened. Block or interrupt this slot.'}
}
const stormPhase=e=>e.hp*3>e.max*2?0:e.hp*3>e.max?1:2
const stormPhases=['Banked','Surging','Fractured']
const stormDefenses=[
 'Shell absorbs 2 per direct hit. Prow, Flux or Quarry bypass it.',
 'Stormheart evades 5 pp more until linked. Use Aim or another link.',
 'Shell and extra evasion are gone. Prepare for the all-row Heartbreak.'
]
const channelSlot=(f,i)=>f.line.find(v=>v.channel&&v.i===i&&!inactive(f,v))

function voyageIntent(s,i,heroes,j){
 const f=s.battle,e=f.foes[i],even=f.round%2===0
 const primary=heroes[(f.round+j)%heroes.length],seat=f.seats[primary]
 const phase=e.enemyId==='stormheart'?stormPhase(e):null
 const cue=e.enemyId==='coilwyrm'?even?'constrict':'fang':
  e.enemyId==='riveter'?even?'buildCover':'rivet':
  e.enemyId==='lurewing'?even?'castDecoy':'sweep':['staticWake','doubleSurge','heartbreak'][phase]
 const spec=combatCues[cue]
 const fields={kind:'foe',i,enemyId:e.enemyId,cue,name:spec.name,channel:!!spec.counter,phase}
 if(spec.support){
  const ally=f.foes.findIndex((v,k)=>k!==i&&alive(v))
  const protect=spec.support==='cover'&&ally>=0?[i,ally]:[i]
  return {...fields,support:spec.support,protect}
 }
 const row=station(seat)
 const rows=cue==='doubleSurge'?[row,(row+1)%stations.length]:null
 return {...fields,seat,rows,area:spec.move!==0,all:cue==='heartbreak',move:spec.move,
  raw:spec.raw+e.extra,chance:Math.min(96,spec.chance+(fair(s)?s.floor*2:s.mode===1?4:0))}
}

function interruptSlot(s,v,reason){
 v.cancel=true
 tell(s,`${letters[v.i]} ${v.name} · Interrupted by ${reason}.`)
 s.fx.push({op:'interrupt',i:v.i,n:s.turn,title:v.name,enemyId:v.enemyId,cue:v.cue,ok:true,...intentPlayback(v)})
}
function voyageSupport(s,v){
 const f=s.battle
 const targets=v.protect.filter(i=>alive(f.foes[i]))
 for(const i of targets)f.foes[i][v.support==='cover'?'fortified':'decoy']=true
 s.fx.push({op:'enemySupport',i:v.i,n:s.turn,title:v.name,enemyId:v.enemyId,cue:v.cue,ok:true,targets,...intentPlayback(v)})
 tell(s,`${letters[v.i]} ${v.name} · ${targets.map(i=>letters[i]).join(', ')} gains ${v.support}.`)
}
function revealDecoy(s,i,why){
 const e=s.battle.foes[i]
 if(!e.decoy)return
 e.decoy=false
 tell(s,`${letters[i]} · Decoy cleared by ${why}.`)
}
function harmFoe(s,i,damage){
 const e=s.battle.foes[i]
 const before=e.enemyId==='stormheart'?stormPhase(e):null
 takeHit(e,damage)
 if(before===null||!alive(e))return
 const phase=stormPhase(e)
 if(phase===before)return
 const title='Stormheart · '+stormPhases[phase]
 s.fx.push({op:'phaseShift',i,n:s.turn,title,enemyId:e.enemyId,cue:'phaseShift',phase,ok:true})
 tell(s,title+'. Its current intent stays locked.')
}

const talentList=[
 {name:'Shelter',copy:'Prime +4 crew ward against the next damaging foe. Your primary deals 2 less damage.'},
 {name:'Foretell',copy:'The next other hero attacking this foe gains +12 pp to hit. Lasts through next round.'},
 {name:'Lunge',copy:'Move to a vacant berth. Your primary gains +4 damage and loses 8 pp to hit. Does not trigger Step traits.',pick:'berth'},
 {name:'Strip rivets',copy:'Spend 1 Focus to remove cover and prime Flux (+3 on the next hit).',cost:1},
 {name:'Cut the line',copy:'Cancel the selected foe’s special. Your primary deals 3 less damage.'},
 {name:'Ground link',copy:'Link this foe and the next living foe through next round. Give up your gear move this turn.'},
 {name:'Pin the quarry',copy:'Spend 1 Focus. Another hero’s next hit on this foe adds 4 if Quarry is absent. Lasts through next round.',cost:1},
 {name:'Hold a note',copy:'Spend 1 of your Focus to give another standing hero 1 Focus.',cost:1,pick:'ally'}
]
const talent=s=>{
 const id=hero(s).id,d=talentList[id]
 return modernVoyage(s)&&talentChanges[id]?{...d,...talentChanges[id]}:d
}
const mayDisrupt=s=>s.encounterRules&&hero(s).focus>0&&!!channelSlot(s.battle,s.battle.target)&&
 (!modernVoyage(s)||!s.battle.side&&!s.used&&!s.battle.disrupted)
const gearReady=s=>s.battle.cooled[s.turn]<s.battle.round&&s.battle.side?.talent!==5
const activeSetup=(s,e,key)=>e[key]?.by!==s.turn&&e[key]?.until>=s.battle.round
const wardFor=(s,ward)=>s.encounterRules?ward+(s.battle.shelter||0):ward
const boundRow=(f,seat)=>f.bound?.[station(seat)]>=f.round||f.gripped?.[seat]>=f.round

function mayTalent(s){
 const f=s.battle,h=hero(s),d=talent(s)
 if(!s.encounterRules||!deck(s)||s.phase!=='battle'||s.pass||s.waiting||s.used||f.side||h.focus<(d.cost||0))return false
 if(h.id===4)return !!channelSlot(f,f.target)
 if(h.id===3&&modernVoyage(s))return !!current(s).fortified
 if(h.id===5)return f.foes.filter(alive).length>=2
 if(h.id===7)return s.party.some((p,i)=>allyCanReceive(s,i))
 return true
}
const allyCanReceive=(s,i)=>i!==s.turn&&alive(s.party[i])&&s.party[i].focus<maxFocus

function useTalent(s,n,len){
 expect(mayTalent(s))
 const f=s.battle,h=hero(s),e=current(s),d=talent(s)
 expect(d.pick?len===2&&int(n,d.pick==='berth'?7:s.party.length-1):len===1)
 if(d.pick==='berth')expect(openSeats(f).includes(n))
 if(d.pick==='ally')expect(allyCanReceive(s,n))
 if(d.cost)changeFocus(s,h,-d.cost,d.name)
 f.side={op:'talent',talent:h.id,ok:true}
 const setup={by:s.turn,until:f.round+1}
 switch(h.id){
  case 0:f.shelter=Math.max(f.shelter||0,modernVoyage(s)?5:4);break
  case 1:e.sight=setup;break
  case 2:stepTo(s,s.turn,n,'Lunge');break
  case 3:e.fortified=false;e.mark=Math.max(e.mark,modernVoyage(s)?2:1);break
  case 4:interruptSlot(s,channelSlot(f,f.target),d.name);break
  case 5:{
   const next=f.foes.findIndex((p,i)=>i!==f.target&&alive(p))
   e.link=f.foes[next].link=f.round+1
   revealDecoy(s,f.target,d.name)
   revealDecoy(s,next,d.name)
   break
  }
  case 6:e.pin=setup;revealDecoy(s,f.target,d.name);break
  case 7:changeFocus(s,s.party[n],1,d.name);break
 }
 tell(s,who(h)+' · '+d.name+'.')
}

function voyageModifiers(s,e,role){
 if(!s.encounterRules)return {hit:0,damage:0}
 const side=s.battle.side?.talent
 const sight=activeSetup(s,e,'sight'),pin=pinDamage(s,e)
 const seat=s.battle.seats[s.turn]
 const protectedHit=!e.mark&&!e.quarry&&station(seat)!==2
 const covered=e.fortified&&protectedHit&&!role?.bypassCover
 const fooled=e.decoy&&!e.quarry&&!linked(s.battle,e)
 const phase=e.enemyId==='stormheart'?stormPhase(e):null
 return {
  hit:(sight?12:0)-(side===2?8:0)-(phase===1&&!linked(s.battle,e)?5:0),
  damage:(side===2?4:side===0||s.battle.side?.op==='disrupt'?-2:side===4?-3:0)+pin-(covered?3:0)-(fooled?4:0)-
   (phase===0&&protectedHit?2:0)-(boundRow(s.battle,seat)?2:0)
 }
}
const pinDamage=(s,e)=>activeSetup(s,e,'pin')&&!e.quarry?(modernVoyage(s)?5:4):0

function spendSetups(s,e,ok,i){
 if(!s.encounterRules)return
 if(activeSetup(s,e,'sight')){
  delete e.sight
  tell(s,`${letters[i]} · Foretell added 12 pp to the attack.`)
  if(modernVoyage(s)&&ok&&hero(s).focus<2)changeFocus(s,hero(s),1,'Foretell · Hit')
 }
 if(!ok)return
 const extra=pinDamage(s,e)
 if(extra){
  delete e.pin
  tell(s,`${letters[i]} · Pin the quarry added ${extra} damage.`)
 }
 if(e.fortified){
  e.fortified=false
  tell(s,`${letters[i]} · Riveter cover broken.`)
 }
 revealDecoy(s,i,'a direct hit')
}
