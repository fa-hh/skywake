// The voyage economy is independent of encounter timing and earlier rules.
const firstVoyageRevision=1,voyageRevision=2
const modernVoyage=s=>s.voyageRules===firstVoyageRevision||s.voyageRules===voyageRevision
function voyageSeven(conf,pace,revision=voyageRevision){
 expect([firstVoyageRevision,voyageRevision].includes(revision))
 const s=voyageSix(conf,pace)
 enableVoyage(s,revision)
 return s
}
function enableVoyage(s,revision){
 s.voyageRules=revision
 if(fair(s))s.routeLedger=[]
}

const centerGain=s=>Math.min(maxFocus-hero(s).focus,s.used||s.battle.side?1:2)
const mayCenter=s=>modernVoyage(s)&&s.battle.side?.op!=='disrupt'&&centerGain(s)>0
const maySkill=s=>hero(s).focus>=2&&s.battle.side?.op!=='disrupt'
const steadyStrike=s=>modernVoyage(s)&&!s.battle.steadied[s.turn]&&!s.battle.side&&!s.used&&hero(s).focus<maxFocus
function recoverSteadyFocus(s){
 if(!steadyStrike(s))return
 s.battle.steadied[s.turn]=true
 changeFocus(s,hero(s),1,'Steady Strike')
}
function center(s){
 expect(mayCenter(s))
 changeFocus(s,hero(s),centerGain(s),'Center')
 s.waiting={op:'center',title:'Center',source:'Crew',ok:true,dmg:0}
 if(!s.pace)advanceDeck(s)
}

const talentChanges={
 0:{copy:'Prime +5 crew ward against the next damaging foe. Your primary deals 2 less damage.'},
 1:{copy:'Give the next other attacker +12 pp to hit. On hit, an ally with 0–1 Focus also gains 1 Focus. Lasts through next round.'},
 3:{copy:'Spend 1 Focus to strip completed cover and prime two Flux hits (+3 each).'},
 6:{copy:'Spend 1 Focus to reveal a decoy and give another hero +5 on their next hit. Waits behind Quarry and lasts through next round.'}
}

const finaleNames=['Quiet the wheel','Light the beacon']
function voyageRouteName(s,n){
 return modernVoyage(s)&&s.floor===3?finaleNames[n]:routeNames[n]
}
function departureGift(s,n){
 const reward=routeReward(s,n)
 if(!reward.gear)return reward
 const id=fairRoomRng(s,0x53b0c1a7)(9)
 return {label:gear[id].name+' to stash',item:id}
}
const wreckCharge=(s,n)=>s.voyageRules>=2&&n===1&&s.floor>0&&s.floor<3?2:0
function finalePlan(s,n){
 const support=s.routeLedger.filter(route=>route===n).length
 return n===0?
  {support,shell:4*support,ward:3+2*support,focus:0}:
  {support,shell:0,ward:0,focus:support===2?2:1}
}
function voyageRouteDetail(s,n){
 const names=encounterLineup(s,null,n).map(id=>enemyFamilies[id].name).join(' · ')
 const risk=n===1?' · +2 total foe HP per hero':''
 if(s.floor<3)return names+risk+' · Before battle: '+departureGift(s,n).label+
  ' · '+(n===0?'Chart the wheel':'Salvage for the beacon')
 const {support,shell,ward,focus}=finalePlan(s,n)
 const effect=n===0?`Boss starts with ${shell} fewer HP · Opening ward ${ward}`:
  `Up to +${focus} Focus to each standing hero`
 return names+risk+' · '+effect+` · ${support}/2 earlier ${n===0?'charts':'salvage routes'}`
}
function commitVoyageRoute(s,n){
 if(!modernVoyage(s))return
 if(s.floor===3){
  const plan=finalePlan(s,n)
  s.finale={...plan,route:n}
  if(plan.focus)for(const h of s.party)if(alive(h)&&h.focus<maxFocus)
   changeFocus(s,h,plan.focus,'Beacon charge')
  tell(s,finaleNames[n]+' · Preparation ready for Stormheart.')
  return
 }
 s.routeLedger.push(n)
 const reward=departureGift(s,n)
 if(reward.tea)s.tea+=reward.tea
 if(reward.tonic)s.tonics+=reward.tonic
 if(reward.gold)s.coins+=reward.gold
 if(reward.item!==undefined)s.bag.push(reward.item)
 const charge=wreckCharge(s,n)
 if(charge)for(const h of s.party)if(alive(h)&&h.focus<maxFocus)changeFocus(s,h,charge,'Wreck charge')
 tell(s,routeNames[n]+' · Before battle: '+reward.label+'.')
}
const finaleStories=[
 {title:'The still wheel',copy:'Stormheart falls silent. The crew opens the clockwork cage and gives the stolen hour back to Lantern Pier.'},
 {title:'A beacon of our own',copy:'The crew redirects the storm through the salvaged frame. The old wheel lights a safe passage for ships leaving Lantern Pier.'}
]
function fairEnding(s){
 if(s.result==='won')return modernVoyage(s)?finaleStories[s.finale.route]:
  {title:'The thirteenth chime',copy:'The cage cracks. An extra hour pours over the fair in a bright silver rain. Down at Lantern Pier, the children queue for one last ride.'}
 return {title:s.result==='limit'?'Logbook full':'The midway goes dark',
  copy:'The wheel spins on. Disarm traps, use Block before a heavy blow and attack to restore your defense.'}
}
