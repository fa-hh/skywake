// Beat numbers describe queue order. Timings are local to each cue;
// staggered beats can have a hero turn between them.
const sequenceProfiles={
 coilwyrm:{
  alternate:[{variant:'columnSnare',cue:'constrict',name:'Column snare',shape:'column',raw:5,ms:760}],
  stagger:[
   {variant:'anchorBite',cue:'fang',name:'Anchor bite',shape:'berth',raw:4,ms:540},
   {variant:'drawAcross',cue:'constrict',name:'Draw across',shape:'nextRow',raw:5,bind:true,ms:860}
  ]
 },
 riveter:{
  alternate:[{variant:'boltLine',cue:'rivet',name:'Bolt line',shape:'column',raw:5,ms:700}],
  stagger:[
   {variant:'markingShot',cue:'rivet',name:'Marking shot',shape:'berth',raw:4,ms:520},
   {variant:'braceAfterShot',cue:'buildCover',name:'Brace plates',ms:700}
  ]
 },
 lurewing:{
  alternate:[{variant:'diagonalDive',cue:'sweep',name:'Diagonal dive',shape:'diagonal',raw:6,ms:740}],
  stagger:[
   {variant:'veilCast',cue:'castDecoy',name:'Veil cast',ms:570},
   {variant:'returnSweep',cue:'sweep',name:'Return sweep',shape:'nextRow',raw:4,push:true,ms:820}
  ]
 },
 stormheart:{
  alternate:[{variant:'offsetPulse',cue:'staticWake',name:'Offset pulse',shape:'column',raw:5,ms:870}],
  stagger:[
   {variant:'chargeProbe',cue:'staticWake',name:'Charge probe',shape:'berth',raw:3,ms:560},
   {variant:'coreRelease',name:'Core release',ms:920}
  ]
 }
}
const offsetShapes=['column','weave','threeRows']
const pressurePatterns={
 coilwyrm:[{variant:'pincerCoil',cue:'constrict',name:'Pincer coil',shape:'pincer',raw:4,bind:true,ms:820}],
 riveter:[{variant:'seamShot',cue:'rivet',name:'Seam shot',shape:'diagonal',raw:6,ms:660}],
 lurewing:[{variant:'lowPass',cue:'sweep',name:'Low pass',shape:'berth',raw:6,push:true,ms:680}],
 stormheart:[{variant:'ventCycle',name:'Vent cycle',raw:6,ms:880}]
}
const ventShapes=['weave','threeRows','diagonal']
const shapeCounter={
 berth:'Leave this berth, Block, or interrupt this beat.',
 column:'Move to the other column, Block, or interrupt this beat.',
 diagonal:'Move outside the two marked berths, Block, or interrupt this beat.',
 pincer:'Leave the marked row and far berth, Block, or interrupt this beat.',
 weave:'Move into an unmarked berth, Block, or interrupt this beat.',
 threeRows:'Move to the one clear row, Block, or interrupt this beat.',
 nextRow:'Leave this row, Block, or interrupt this beat.',
 phase:'Cover the announced area with ward, move clear if possible, or interrupt this beat.'
}
const usesSequences=s=>s.encounterRules===2

function lockedShape(shape,seat,base,follow){
 const row=station(seat),column=columnOf(seat),next=(row+1)%seatRows.length
 switch(shape){
  case 'berth':return [seat]
  case 'column':return seatRows.map(pair=>pair[column])
  case 'diagonal':return [seat,seatRows[next][1-column]]
  case 'pincer':return [...seatRows[row],seatRows[(row+2)%seatRows.length][column]]
  case 'weave':return seatRows.map((pair,i)=>pair[(column+Math.abs(i-row))%2])
  case 'threeRows':return seatRows.filter((_,i)=>i!==(row+3)%seatRows.length).flat()
  case 'nextRow':return seatRows[station(follow)===row?next:station(follow)].slice()
  case 'phase':return berths.filter(q=>threatens(base,q))
 }
}

function pressureSeat(s,heroes,shape,aimed){
 const f=s.battle
 if(shape==='berth'){
  const weakest=heroes.reduce((a,b)=>s.party[a].hp*cap(s,s.party[b])<=s.party[b].hp*cap(s,s.party[a])?a:b)
  return f.seats[weakest]
 }
 const score=q=>lockedShape(shape,q).filter(seat=>heroes.some(i=>f.seats[i]===seat)).length
 return heroes.reduce((best,i)=>score(f.seats[i])>score(best)?f.seats[i]:best,aimed)
}

function planSequence(s,i,heroes,j){
 const f=s.battle,e=f.foes[i],base=voyageIntent(s,i,heroes,j)
 const place=fair(s)?s.floor:s.pos
 const count=s.rolesRules?4:3
 const patternSeed=s.rolesRules?mixSeed(s.seed^Math.imul(place+1,0x552d6ff1)^Math.imul(patrolFamilies.indexOf(e.enemyId)+2,0x6ab315d9)):s.seed
 const slot=(f.round+patternSeed%count)%count
 const profile=sequenceProfiles[e.enemyId]
 // One foe may split its turn. Others keep one slot so the crew is still
 // guaranteed a turn between the two beats of a stagger.
 const entries=slot===3?pressurePatterns[e.enemyId]:
  slot===2&&j===0&&heroes.length>1?profile.stagger:slot===1?profile.alternate:null
 if(!entries)return [{...base,intentId:`${f.round}-${i}-1`}]
 const aimed=f.seats[heroes[(f.round+j)%heroes.length]]
 const follow=f.seats[heroes[(f.round+j+1)%heroes.length]]
 const paired=entries.length>1
 return entries.map((entry,index)=>{
  const release=entry.variant==='coreRelease'
  const offset=entry.variant==='offsetPulse'
  const vent=entry.variant==='ventCycle'
  const cue=offset||release||vent?base.cue:entry.cue
  const spec=combatCues[cue]
  const shape=vent?ventShapes[base.phase]:offset?offsetShapes[base.phase]:release?'phase':entry.shape
  const name=release?base.name+' release':entry.name
  const intent={
   kind:'foe',i,enemyId:e.enemyId,cue,name,phase:base.phase,channel:true,
   intentId:`${f.round}-${i}-${index+1}`,variant:entry.variant,
   timing:{durationMs:entry.ms,impactMs:entry.ms/2},
   ...(paired?{sequence:`${f.round}-${i}`,beat:index+1,beats:2}:{})
  }
  if(spec.support){
   const ally=f.foes.findIndex((v,k)=>k!==i&&alive(v))
   const protect=spec.support==='cover'&&ally>=0?[i,ally]:[i]
   return {...intent,support:spec.support,protect}
  }
  const seat=slot===3?pressureSeat(s,heroes,shape,aimed):aimed
  const locked=lockedShape(shape,seat,base,follow)
  return {...intent,shape,locked,seat:locked[0],area:locked.length>1,
   bind:!!entry.bind,push:!!entry.push,move:spec.move,
   raw:(release?spec.raw-2:entry.raw)+e.extra,
   chance:Math.min(96,spec.chance+(fair(s)?s.floor*2:s.mode===1?4:0))}
 })
}

function intentPlayback(v){
 if(!v.intentId)return {}
 const {intentId,variant,timing,sequence,beat,beats,shape}=v
 return {intentId,variant,timing,sequence,beat,beats,shape}
}
