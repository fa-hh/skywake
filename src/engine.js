const crew=[
 {name:'Brin',job:'Vanguard',hp:36,atk:5,skill:'Iron wake',power:9,effect:'Block the entire counterattack',bio:'A harbour guard who never left a ship behind.'},
 {name:'Orris',job:'Seer',hp:27,atk:5,skill:'Starfall',power:8,effect:'Heal every standing ally by 5',bio:'Reads tomorrow in the sparks of a dying fire.'},
 {name:'Nix',job:'Duelist',hp:26,atk:6,skill:'Twin fangs',power:15,effect:'Pierce for 4 more below half enemy HP',bio:'Once a privateer, now a very impatient cook.'},
 {name:'Pip',job:'Artificer',hp:30,atk:5,skill:'Flux bomb',power:10,effect:'Next two attacks deal +3',bio:'Builds engines from wreckage and strong opinions.'}
]
const modes=[
 {name:'Voyage',icon:'compass',goal:'Visit any two beacons. Defeat their guardians, then face the final foe.',rule:'Open route · No time limit',need:2},
 {name:'Tempest',icon:'storm',goal:'Light two beacons and reach the final foe in 12 moves. Enemies hit harder.',rule:'12 moves · Stronger foes',need:2},
 {name:'Hunt',icon:'sword',goal:'Hunt all three guardians before the final foe. Each beacon pays a bounty and strengthens your prey.',rule:'All beacons · Escalating fights',need:3}
]
const tales=[
 {name:'The Last Light',icon:'day',boss:'Cinderhorn',place:'The Sun Kiln',noun:'sparks',
 intro:'The sun has gone cold. A brass beetle hoards its fire in the east. Carry the last sparks home before the night takes root.',
 encounter:'A thousand hearths glow beneath its shell. Cinderhorn is keeping the fire alive, but the isles below are freezing.',
 sites:[
 ['Wickwatch','The keeper hands you a match that never burns out. A line of cold lanterns winds down the hill.','Light the street','Save it for the kiln'],
 ['Ash Orchard','A tree bears one last sunfruit. A child waits with an empty basket.','Share the fruit','Press it into fuel'],
 ['Ember Quay','A dozen ships lie dark in the harbour. The pier still holds a single coal.','Kindle their engines','Bottle the coal']],
 good:'A hundred small dawns',end:'Each lantern lends its neighbour a spark. When the kiln goes quiet, the islands keep shining. You wake to find a warm loaf on the rail.',
 alt:'The second sun',other:'You stoke the great kiln. A gold disc lifts into the wind and the frozen docks thaw. From now on, one ship must return each winter to feed the flame.'},
 {name:'The Borrowed Rain',icon:'storm',boss:'The Gale Rook',place:'Stormspire',noun:'rainstones',
 intro:'Rain is sold by the spoon while a great bird guards a sea in the clouds. Gather the stones that can break its dam.',
 encounter:'The Rook folds a wing over the reservoir. Between its talons, a city of glass waits for the first drop.',
 sites:[
 ['Drywell','A queue stretches around a locked well. The lock bears the seal of the rain guild.','Break the lock','Buy the key'],
 ['Reed Market','A mason offers to rebuild a fallen canal. The guild wants a fence along the water.','Build a canal','Raise a cistern'],
 ['Glass Dam','The first water in years gathers behind a fine wall of glass. A hammer hangs beside it.','Cut a spillway','Fit a tap']],
 good:'A river in the sky',end:'Rain falls sideways for seven days. The floating villages tie their boats together and plant rice along the new river. Nobody has to count the drops again.',
 alt:'The keeper of wells',other:'Every island gets a cistern. The guild returns its keys to the villages and hires you to chart the clouds. For the first time, a drought has an end date.'},
 {name:'Whalefall',icon:'wing',boss:'The Deep Echo',place:'Hollow Reef',noun:'songs',
 intro:'A sky whale has swallowed the sound of every bell. Follow its missing calf’s song to the reef where the wind ends.',
 encounter:'A shadow made of stolen voices blocks the reef. Behind it, the calf calls for a mother who cannot hear.',
 sites:[
 ['Bone Flute','A tune is caught in the ribs of a long-dead whale. The empty shells at your feet begin to dance.','Sing along','Record the tune'],
 ['Quiet Steps','A bell diver holds out a shell. Against your ear it hums with the weight of the whole ocean.','Answer the call','Chart the pitch'],
 ['Salt Choir','Villagers gather on the cliffs with little silver horns. No one remembers the last note.','Improvise together','Tune the horns']],
 good:'The answering song',end:'The lost calf hears a hundred uneven voices and swims into the light. Its mother gives the bells back. Every spring the pair return to sing out of tune with the village.',
 alt:'The listening fleet',other:'You build a beacon that sings the exact pitch of home. Two whales surface together. Long after you retire, lost pilots still find the reef by ear.'}
]
const names=['Coalback','Cloud rook','Reef phantom'],keys='skywake-v1',maxSteps=16000
const cells=Array.from({length:33},(_,i)=>{let r=Math.floor(i/13)*2+(i%13>=7?1:0),c=i%13-(r%2?7:0);return {r,c,x:c+(r%2)/2,ref:'ABCDE'[r]+(c+1)}})
const near=(a,b)=>a!==b&&Math.abs(cells[a].r-cells[b].r)<=1&&Math.abs(cells[a].x-cells[b].x)<=(cells[a].r===cells[b].r?1:.5)
const sites=[8,23,11],port=13,gate=19
function rollMap(seed){
 const rand=rng(seed),land=Array(33).fill('wild')
 for(const [type,spots] of Object.entries({start:[port],boss:[gate],site:sites,inn:[9,17,28],shop:[15,25],fight:[14,18,3,21,30],cache:[7,16,24]}))for(let i of spots)land[i]=type
 for(let type of ['cache','cache','cache','inn','shop','fight','fight','fight','fight']){
   let list=land.flatMap((v,i)=>v==='wild'?[i]:[]);land[list[rand(list.length)]]=type
 }
 return land
}
function expect(ok){if(!ok)throw Error('Invalid voyage')}
const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
function fresh(config,initial=0,modern=false){
 expect(int(initial,1))
 let [story,mode,local,seed,...ids]=config
 expect(int(story,2)&&int(mode,modern?3:2)&&int(local,1)&&int(seed,4294967295)&&ids.length>=2&&ids.length<=4&&new Set(ids).size===ids.length&&ids.every(n=>int(n,modern?7:3)))
 return {config,initial,pace:initial,waiting:null,number:1,story,mode,local,seed,land:rollMap(seed),party:ids.map(id=>({id,hp:crew[id].hp,focus:1})),turn:0,phase:'map',pos:port,visited:[port],moves:0,coins:5,tonics:3,force:0,armor:0,wins:0,pass:!!local,used:false,marks:[],battle:null,log:['The crew sets sail from Windrest.'],actions:[]}
}
const hero=s=>s.party[s.turn],who=h=>crew[h.id].name,alive=h=>h.hp>0,cap=(s,h)=>crew[h.id].hp+s.armor*4,unlocked=s=>s.marks.length>=modes[s.mode].need,cleared=(s,i)=>s.visited.includes(i)&&(s.pos!==i||s.phase==='map'||s.phase==='end'),kind=(s,i)=>cleared(s,i)?'done':s.land[i]
function tell(s,m){s.log.unshift(m);s.log.length=Math.min(20,s.log.length)}
function rotate(s){
 s.number++
 const old=s.turn
 do{s.turn=(s.turn+1)%s.party.length}while(!alive(hero(s)))
 s.pass=!!s.local&&s.turn!==old
 s.used=false
}
function recover(s,h,n){h.hp=Math.min(cap(s,h),h.hp+n)}
function finish(s,result){
 s.phase='end';s.result=result;s.pass=false;s.battle=null;s.waiting=null
}
function dock(s){
 if(s.mode===1&&s.moves>=12)return finish(s,'storm')
 s.phase='map'
 if(s.pace)s.waiting={op:'travel'}
 else rotate(s)
}
function foe(s,i){
 const boss=i===gate,site=sites.includes(i),type=site?(sites.indexOf(i)+s.story+1)%3:boss?s.story:(s.seed+i)%3
 let tier=s.mode===2?s.marks.length:0
 const hp=(boss?27:site?13:8)*s.party.length+(s.mode===1?4:0)+tier*2*s.party.length
 return {type,name:boss?tales[s.story].boss:names[type],hp,max:hp,boss,round:0,mark:0,extra:(s.mode===1?1:tier>=2?1:0)+(boss?1:0)}
}
function openCell(s,i){
 const k=kind(s,i)
 s.pos=i;s.moves++
 if(k!=='done')s.visited.push(i)
 s.used=false
 if(['boss','site','fight'].includes(k)){
   if(s.format>=3)return encounter(s)
   s.battle=foe(s,i);s.phase='battle'
   tell(s,`${s.battle.name} circles the deck.`)
 }else if(['wild','done'].includes(k)){
   const n=k==='wild'?2:0
   s.coins+=n
   tell(s,`${who(hero(s))} sailed to ${cells[i].ref}. ${n?'Found 2 gold.':'Clear skies.'}`)
   dock(s)
 }else s.phase=k
}
const traits=[
 'Brass shell · Blocks 2 on turns 1, 4, 7…',
 'Stormcall · Squall deals 2 extra to all.',
 'Undertow · Heals 3 after each unblocked Crush.'
]
function intent(s){
 const f=s.battle,pattern=[[0,1,0,2],[2,0,1,0],[0,2,1,1]][f.type],q=pattern[f.round%4]
 return {name:['Claw','Crush','Squall'][q],dmg:[5,11,3][q]+f.extra+(f.boss&&f.type===1&&q===2?2:0),all:q===2}
}
function damage(s,what){
 const h=hero(s),d=crew[h.id],f=s.battle
 return (what==='strike'?d.atk:what==='guard'?3:d.power+(h.id===2&&f.hp*2<f.max?4:0))+s.force+(f.mark?3:0)-(f.boss&&f.type===0&&f.round%3===0?2:0)
}
function attack(s,what){
 const h=hero(s),f=s.battle,special=what==='skill',dmg=damage(s,what)
 expect(!special||h.focus>=2)
 f.hp=Math.max(0,f.hp-dmg)
 if(f.mark)f.mark--
 h.focus=special?h.focus-2:Math.min(3,h.focus+1)
 if(special&&h.id===1)s.party.filter(alive).forEach(p=>recover(s,p,5))
 if(special&&h.id===3)f.mark=2
 f.last=dmg
 let report=`${who(h)} dealt ${dmg}. `
 if(!f.hp){
   s.wins++
   s.party.filter(p=>!alive(p)).forEach(p=>recover(s,p,5))
   if(f.boss){tell(s,report+`${f.name} fell.`);return finish(s,'won')}
   const loot=s.mode===2&&sites.includes(s.pos)?8:4
   s.coins+=loot;s.battle=null
   tell(s,report+`${f.name} fell. +${loot} gold.`)
   if(sites.includes(s.pos))s.phase='site'
   else{s.tonics++;tell(s,'Recovered a tonic from the wreck.');dock(s)}
   return
 }
 const clash={op:what,block:special&&h.id===0?100:what==='guard'?9:0,dmg}
 if(s.pace)s.waiting=clash
 else counter(s,clash)
}
function counter(s,clash){
 const f=s.battle,h=hero(s),enemy=intent(s),hurt=Math.max(0,enemy.dmg-clash.block)
 const report=who(h)+' dealt '+clash.dmg+'. '
 for(let p of enemy.all?s.party:[h])p.hp=Math.max(0,p.hp-hurt)
 tell(s,report+(hurt?`${enemy.name} hit ${enemy.all?'all':who(h)} for ${hurt}.`:'Counterattack blocked.'))
 if(f.boss&&f.type===2&&enemy.name==='Crush'&&hurt){
   f.hp=Math.min(f.max,f.hp+3)
   s.log[0]+=' Echo healed 3.'
 }
 f.round++
 if(!s.party.some(alive))return finish(s,'lost')
 rotate(s)
}
// A trade occupies one replay action. Each side gives or receives in the same slot.
const transferCode=(k,from,to)=>k*16+from*4+to
const transferParts=n=>[Math.floor(n/16),Math.floor(n/4)%4,n%4]
function transferGear(s,n,len){
 expect(s.format>=3&&dropAllowed(s)&&len===2&&int(n,transferCode(2,3,3)))
 const [k,from,to]=transferParts(n)
 const source=s.party[from],target=s.party[to]
 expect(source&&target&&from!==to&&source.gear[k]!=null)
 const sent=source.gear[k],returned=target.gear[k]
 source.gear[k]=returned
 target.gear[k]=sent
 s.fx=[]
 tell(s,returned==null
  ? `Gear · ${who(source)} sent ${gear[sent].name} to ${who(target)}.`
  : `Gear · ${who(source)} and ${who(target)} swapped ${gear[sent].name} and ${gear[returned].name}.`)
}
function action(s,a){
 expect(Array.isArray(a)&&a.length<=2&&a.length&&s.phase!=='end'&&s.actions.length<maxSteps)
 const [op,n]=a,k=s.phase
 if(op==='turnWeights'){
  expect(a.length===2)
  setTurnWeights(s,n)
  return record(s,a)
 }
 if(op==='transfer'){transferGear(s,n,a.length);return record(s,a)}
 if(roomAction(s,op,n,a.length))return record(s,a)
 if(s.deckAt!=null&&deckAction(s,op,n,a.length))return record(s,a)
 if(s.format>=3&&tacticalAction(s,op,n,a.length))return record(s,a)
 expect(['move','drink','take','pace'].includes(op)?a.length===2&&int(n,32):a.length===1)
 if(s.waiting){
  expect(op==='endTurn')
  const clash=s.waiting
  s.waiting=null
  if(clash.op==='travel')rotate(s)
  else counter(s,clash)
 }else if(op==='pace'){
  expect(int(n,1)&&s.pace!==n)
  s.pace=n
 }else if(s.pass){expect(op==='ready');s.pass=false}
 else if(op==='drink'){
  const p=s.party[n]
  expect(['map','battle'].includes(k)&&p&&s.tonics>0&&p.hp<cap(s,p)&&!s.used)
  recover(s,p,16);s.tonics--;s.used=true;tell(s,`${who(p)} drank a tonic. Now at ${p.hp} HP.`)
 }else if(k==='map'){
   expect(op==='move'&&near(s.pos,n)&&(n!==gate||unlocked(s)))
   openCell(s,n)
 }else if(k==='battle'){
   expect(['strike','guard','skill'].includes(op))
   attack(s,op)
 }else{
   expect(op==='take'&&n<=1+(k==='shop'?2:0))
   if(k==='site'){
     expect(!s.marks.some(m=>m[0]===s.pos))
     s.marks.push([s.pos,n])
     if(!n){s.armor++;s.party.forEach(h=>recover(s,h,10))}
     else{s.force++;s.tonics++}
     tell(s,`${tales[s.story].sites[sites.indexOf(s.pos)][2+n]}. ${n?'+1 attack and a tonic.':'+4 max HP and 10 healing.'}`)
   }else if(k==='inn'){
     s.party.forEach(h=>{if(n)h.focus=3;recover(s,h,n?6:20)})
     tell(s,n?'Trained together. Full focus and +6 HP.':'Rested. Everyone recovered up to 20 HP.')
   }else if(k==='cache'){
     if(!n)s.coins+=6
     else s.tonics+=2
     tell(s,n?'Salvaged two tonics.':'Salvaged 6 gold.')
   }else{
     expect(k==='shop')
     const price=[9,5,7,0][n]
     expect(s.coins>=price);s.coins-=price
     if(n===0)s.force++
     if(n===1)s.tonics+=2
     if(n===2){s.armor++;s.party.forEach(p=>recover(s,p,4))}
     tell(s,['Sharpened blades. +1 party attack.','Bought two tonics.','New mail. +4 max HP.','Left the trader.'][n])
   }
   dock(s)
 }
 return record(s,a)
}
// Replaying a save reconstructs this presentation history. Neither the
// counters nor their keys are stored in the simulated voyage or its log.
const swingCounts=new WeakMap(),swingForms=new WeakMap()
function record(s,a){
 for(const cue of s.fx||[]){
  if(swingForms.has(cue))continue
  const foe=cue.op==='foe'||cue.op==='evade'||cue.op==='enemySupport'||cue.op==='siphon'
  if(!foe&&!['strike','skill','element','return','aim','snip','guard','riposte','interrupt'].includes(cue.op))continue
  let counts=swingCounts.get(s)
  if(!counts){counts=new Map();swingCounts.set(s,counts)}
  // Keep recurring moves independent of the three-round pattern cycle.
  const key=foe?'foe/'+cue.i+'/'+(cue.variant||'regular'):cue.op+'/'+cue.n
  if(!s.voyageRules){
   // Published recordings and their archived saves keep the same choreography.
   const form=counts.get(key)||0
   swingForms.set(cue,form)
   counts.set(key,(form+1)%3)
   continue
  }
  // Choose an opening and direction for each phrase from visible combat
  // events. Never repeat the preceding finish or advance the voyage RNG.
  const row=counts.get(key)||{remaining:[],last:-1}
  if(!row.remaining.length){
   const lane=foe?(cue.struck?.[0]?.[0]??0):(cue.i??0)
   let opening=(s.number+lane+(cue.ok?0:1))%3
   if(opening===row.last)opening=(opening+1)%3
   const second=(opening+(lane%2===0&&cue.ok?1:2))%3
   row.remaining=[opening,second,3-opening-second]
  }
  row.last=row.remaining.shift()
  swingForms.set(cue,row.last)
  counts.set(key,row)
 }
 s.actions.push(a)
 if(s.actions.length===maxSteps&&s.phase!=='end')finish(s,'limit')
 return s
}
// Only replay validated player inputs. No imported HTML, names or computed state.
function encode(data,version){
 const json=JSON.stringify(data)
 let h=2166136261
 for(let i=0;i<json.length;i++)h=Math.imul(h^json.charCodeAt(i),16777619)
 return JSON.stringify({game:'Skywake',version,check:h>>>0,data})
}
// Older builds can still open runs that never used the fourth station.
const firstWideStep=actions=>actions.findIndex(a=>a?.[0]==='step'&&a[1]>=6)
function pack(s){
 if(s.deckAt!=null){
  const data=[s.config,s.actions,s.initial,s.legacy,s.focusAt,[s.deckAt,s.imported]]
  const first=firstWideStep(s.actions)
  if(s.voyageRules){
   const voyage=[...data,first,s.classRules,s.combatRules,s.roomRules||0,s.encounterRules,s.voyageRules]
   if(s.tempoRules){
    const tempo=[...voyage,s.turnPlanRules||0,s.tempoRules]
    if(!s.rolesRules)return encode(tempo,13)
    const roles=[...tempo,s.rolesRules]
    return s.lootRules?encode([...roles,s.lootRules],15):encode(roles,14)
   }
   return s.turnPlanRules?encode([...voyage,s.turnPlanRules],12):encode(voyage,11)
  }
  if(s.encounterRules)return encode([...data,first,s.classRules,s.combatRules,s.roomRules||0,s.encounterRules],10)
  if(s.combatRules)return encode([...data,first,s.classRules,s.combatRules,s.roomRules||0],9)
  if(s.classRules)return encode([...data,first,s.classRules],7)
  return first<0?encode(data,5):encode([...data,first],6)
 }
 if(s.format===4)return encode([s.config,s.actions,s.initial,s.legacy,s.focusAt],4)
 return s.format===3?encode([s.config,s.actions,s.initial,s.legacy],3):encode([s.config,s.actions,s.initial],2)
}
function unpack(text){
 expect(typeof text==='string'&&text.length<500000)
 const o=JSON.parse(text)
 expect(o.game==='Skywake'&&[1,2,3,4,5,6,7,9,10,11,12,13,14,15].includes(o.version)&&Array.isArray(o.data)&&o.data.length===o.version+1)
 const [conf,actions,initial]=o.data
 expect(Array.isArray(conf)&&Array.isArray(actions)&&actions.length<=maxSteps)
 expect(encode(o.data,o.version)===JSON.stringify({game:o.game,version:o.version,check:o.check,data:o.data}))
 // Replay old actions with their original costs and RNG. Each migration runs
 // once, immediately after the final action that used the preceding rules.
 const legacy=o.version>=3?o.data[3]:actions.length
 const focusAt=o.version>=4?o.data[4]:actions.length
 expect(legacy===-1||int(legacy,actions.length))
 expect((focusAt===-1||int(focusAt,actions.length))&&focusAt>=legacy)
 const first=firstWideStep(actions)
 if(o.version>=7)expect(o.data[6]===first&&o.data[7]===1)
 else expect(o.version===6?first>=0&&o.data[6]===first:first<0)
 const marker=o.version>=5?o.data[5]:[actions.length,o.version]
 expect(Array.isArray(marker)&&marker.length===2)
 const [at,version]=marker
 expect((at===-1&&version===5||int(at,actions.length)&&int(version,4)&&version>=1)&&at>=focusAt)
 expect(version>=4||at===focusAt)
 expect(version>=3||at===legacy)
 let s=legacy===-1?launch(conf,initial,focusAt===-1):fresh(conf,initial)
 if(at===-1)deckRules(s,at,version)
 if(o.version>=7){
  expect(at===-1)
  s.classRules=1
 }
 if(o.version>=9){
  expect(o.data[8]===combatRevision&&(o.data[9]===0||o.data[9]===fairRoomRevision&&fair(s)))
  s.combatRules=combatRevision
  if(o.data[9])s.roomRules=fairRoomRevision
 }
 if(o.version>=10){
  expect([1,encounterRevision].includes(o.data[10])&&Boolean(s.roomRules)===fair(s))
  s.encounterRules=o.data[10]
 }
 if(o.version>=11){
  expect(s.encounterRules===encounterRevision&&[firstVoyageRevision,voyageRevision].includes(o.data[11]))
  enableVoyage(s,o.data[11])
 }
 if(o.version===12)expect(o.data[12]===turnPlanRevision)
 if(o.version>=13){
  expect(o.data[13]===tempoRevision&&(o.data[12]===0||o.data[12]===turnPlanRevision))
  s.tempoRules=o.data[13]
 }
 if(o.version>=14){
  expect(s.voyageRules===voyageRevision&&o.data[14]===rolesRevision)
  s.rolesRules=o.data[14]
 }
 if(o.version===15){
  expect(o.data[15]===lootRevision)
  enableEarlyLoot(s)
 }
 for(let i=0;i<=actions.length;i++){
  if(i===legacy)upgrade(s,legacy)
  if(i===focusAt)focusRules(s,focusAt)
  if(i===at)deckRules(s,at,version)
  if(i===actions.length)break
  const a=actions[i]
  if(o.version===1)expect(Array.isArray(a)&&a[0]!=='pace')
  action(s,a)
 }
 expect((s.turnPlanRules||0)===(o.version>=12?o.data[12]:0))
 return s
}
