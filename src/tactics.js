crew.push(
 {name:'Kit',job:'Saboteur',hp:30,atk:5,skill:'Short fuse',power:8,effect:'Cancel this counter and trap',bio:'A lockpick with an ear for ticking gears.'},
 {name:'Yva',job:'Stormcaller',hp:26,atk:5,skill:'Arc chain',power:8,effect:'Deal 5 to every other foe',bio:'A silkwing who bottles lightning in glass.'},
 {name:'Tao',job:'Tracker',hp:28,atk:6,skill:'Quarry',power:11,effect:'Next two hits on this foe get +4',bio:'A snow cat who can see trails in the wind.'},
 {name:'Una',job:'Bard',hp:32,atk:5,skill:'Reprise',power:8,effect:'On hit, all other heroes gain 1 Focus. Revive fallen allies at 9 HP',bio:'Her songs bring the lost back to the deck.'}
)
modes.push({name:'Night fair',icon:'spark',goal:'Clear all four floors. Snip an armed trap or risk its roll after the enemy responds.',need:0})
const floors=[
 {title:'Lantern Pier',trap:'Tripwire',risk:65,harm:4,all:false,copy:'The Moonbell Fair stole the last hour of night. Duck under the velvet rope and win it back.'},
 {title:'Glass Arcade',trap:'Mirror burst',risk:75,harm:3,all:true,copy:'A hundred reflections follow your crew. Only the real mirrors hum before they shatter.'},
 {title:'Rocket Garden',trap:'Firework',risk:85,harm:7,all:false,copy:'Sparks race down the fuse to a rocket made of midnight. The midway tilts towards the stars.'},
 {title:'Midnight Wheel',trap:'Bell toll',risk:90,harm:5,all:true,copy:'The last hour swings in a cage above the fair. Break the spell before the great bell rings.'}
]
const slots=['Weapon','Armor','Accessory'],gear=[
 {name:'Brightsteel',pow:2},{name:'Wind bow',pow:1,acc:8},{name:'Storm rod',skill:4},
 {name:'Hull plate',def:2},{name:'Scout coat',def:1,acc:6},{name:'Fireproof mail',def:1,trap:4},
 {name:'Glass eye',acc:12},{name:'Echo pin',heal:6,finisher:1},{name:'Briar ring',rip:5,pow:1}
]
const slot=id=>id>=9?0:Math.floor(id/3),statLabels={pow:'damage',acc:'hit chance',skill:'skill damage',def:'damage blocked',trap:'trap block',heal:'HP on skill hit',rip:'riposte damage',finisher:'Focus when Strike defeats a foe'}
const gearText=(id,s)=>id==null?'Empty':id>=9?'Starter weapon':Object.entries(gearStats(s,id)).filter(([k])=>k!=='name').map(([k,v])=>{
 const label={weaponAcc:'Strike and Gear hit chance',classAcc:'Class hit chance'}[k]||statLabels[k]
 return `${v<0?'−':'+'}${Math.abs(v)}${['acc','weaponAcc','classAcc'].includes(k)?' pp':''} ${label}`
}).join(' · ')
const bonus=(h,k)=>h.gear.reduce((v,id)=>v+(gear[id]?.[k]||0),0)
const fair=s=>s.mode===3,letters='ABC',floorOf=s=>floors[s.floor],current=s=>s.battle.foes[s.battle.target]
const dropAllowed=s=>!s.pass&&!s.waiting&&(['map','loot','landing','site','inn','shop','cache'].includes(s.phase)||s.roomRules&&s.phase==='room')
function upgrade(s,legacy){
 Object.assign(s,{format:3,legacy,bag:[],loot:[],floor:0,dice:[],draws:0,fx:[]})
 for(let p of s.party)p.gear=[null,null,null]
 if(s.battle){
  const f=s.battle
  s.battle={foes:[{...f,bounty:0}],target:0,actor:0,round:f.round,side:null,old:true}
  if(s.waiting)s.waiting.legacy=true
 }
 return s
}
const maxFocus=3,teaPower=2
function focusRules(s,at){
 Object.assign(s,{format:4,focusAt:at,tea:2,focusLog:[]})
 // Only a freshly recruited crew gets starting Focus. An import keeps its balance.
 if(at===-1)for(const p of s.party)p.focus=2
 return s
}
function launch(conf,initial,modern=true){
 const s=upgrade(fresh(conf,initial,true),-1)
 if(fair(s)){
  if(!modern)s.party.forEach(p=>p.focus=2)
  s.phase='landing';s.log=['The Moonbell Fair opens its gates.']
 }
 return modern?focusRules(s,-1):s
}
const focusGain=(p,n)=>Math.min(maxFocus-p.focus,n)
function changeFocus(s,p,n,source){
 const before=p.focus
 const delta=focusGain(p,n)
 expect(before+delta>=0)
 p.focus+=delta
 const entry={turn:s.number,step:s.actions.length+1,source,name:who(p),before,after:p.focus,delta}
 s.focusLog.unshift(entry)
 if(s.focusLog.length>40)s.focusLog.pop()
 tell(s,`${source} · ${focusText(entry)}`)
}
function focusText(r){
 return `${r.name} ${r.delta>=0?'+':''}${r.delta} Focus (${r.before} → ${r.after})`
}
const canSip=(s,p)=>s.tea>0&&alive(p)&&p.focus<maxFocus
function serveTea(s,n){
 const p=s.party[n]
 expect(s.format===4&&['map','battle'].includes(s.phase)&&!s.used&&!s.battle?.side&&p&&canSip(s,p))
 s.tea--;s.used=true
 if(s.battle)s.battle.teaTurn=s.number
 changeFocus(s,p,teaPower,'Spark tea')
}
// Each draw is determined only by the voyage seed and draw index. Gear has a separate stream.
function mixSeed(key){
 key=Math.imul(key^(key>>>16),0x7feb352d)
 key=Math.imul(key^(key>>>15),0x846ca68b)
 return (key^(key>>>16))>>>0
}
function roll(s,label,chance){
 const r=rng(mixSeed(s.seed^Math.imul(++s.draws,0x9e3779b9)))
 const value=r(100)+1,ok=value<=chance
 const row={label,chance,value,ok,turn:s.number}
 s.dice.unshift(row);s.dice.length=Math.min(32,s.dice.length)
 tell(s,`${label} · ${value}/${chance} · ${ok?'Success':'Miss'}`)
 return ok
}
function encounter(s){
 const night=fair(s),base=night?null:foe(s,s.pos),z=s.floor
 const lineup=s.encounterRules?encounterLineup(s,base,s.route):null
 const boss=night?z===3:base.boss,count=lineup?.length??(boss||night&&z===2?3:2)
 const total=(night?[10,14,18,24][z]*s.party.length:base.max)+(s.encounterRules&&night&&s.route===1?2*s.party.length:0)
 const foes=Array.from({length:count},(_,i)=>{
  const enemyId=lineup?.[i],family=enemyFamilies[enemyId]
  const type=family?.type??((night?z:base.type)+i)%3
  const head=boss&&!i
  let hp=Math.ceil(total*(head?.6:boss?.2:i===0&&count===2?.58:count===2?.42:1/3))
  if(head&&night&&s.finale)hp=Math.max(1,hp-s.finale.shell)
  const name=head&&!night?base.name:family?.name??(head?'Hour thief':names[type])
  return {type,name,boss:head,hp,max:hp,extra:night?Math.floor(z/2)+(head?1:0):Math.max(0,base.extra-(i&&boss?1:0)),mark:0,quarry:0,steps:0,...(enemyId?{enemyId}:{})}
 })
 s.battle={foes,target:0,actor:0,round:0,side:null}
 s.phase='battle';s.used=false
 if(s.deckAt!=null)deploy(s)
 tell(s,night?`Floor ${z+1} · ${floorOf(s).title}`:`${foes.length} foes board the ship.`)
}
function forecast(s){
 const f=s.battle,e=f.foes[f.actor]
 const index=([[0,1,0,2],[2,0,1,0],[0,2,1,1]][e.type])[(e.steps??f.round)%4]
 const all=index===2,raw=[5,11,3][index]+e.extra+(e.boss&&e.type===1&&all?2:0)
 const legacy=f.legacyVersion<=2||s.waiting?.legacy
 return {name:['Claw','Crush','Squall'][index],all,raw,foe:e,i:f.actor,
  stopped:!alive(e)||!!s.waiting?.stun,chance:legacy?100:Math.min(96,[82,74,78][index]+(fair(s)?s.floor*3:s.mode===1?6:0)),
  dmg:Math.max(0,raw-(s.waiting?.block||0)-bonus(hero(s),'def'))}
}
function hazard(s){
 if(!fair(s)||s.battle.round%2===1)return null
 const t=floorOf(s)
 return {...t,off:s.battle.side?.cut||s.waiting?.stun}
}
function defense(f){
 const n=f.blocks||0
 return {ward:n===0?9:n===1?4:0,strain:Math.max(0,n-1)*3}
}
function preview(s,op){
 const h=hero(s),d=crew[h.id],e=current(s),f=s.battle
 if(op==='guard')return {chance:100,dmg:0,...defense(f)}
 const aim=f.side?.aim===f.target,skill=op==='skill'
 const shell=e.boss&&e.type===0&&f.round%3===0?2:0
 const base=skill?d.power+(h.id===2&&e.hp*2<e.max?4:0)+bonus(h,'skill'):d.atk
 const chance=Math.min(100,(skill?83:88)-[0,6,3][e.type]-(e.boss?4:0)+bonus(h,'acc')+(aim?20:0))
 const dmg=Math.max(1,base+s.force+bonus(h,'pow')+(aim?2:0)+(e.mark?3:0)+(e.quarry?4:0)-shell)
 return {chance,dmg}
}
function sideOptions(s){
 const h=hero(s)
 return [
  {op:'aim',name:'Aim',chance:92,info:`+20% hit, +2 dmg on ${letters[s.battle.target]}`},
  {op:'riposte',name:'Riposte',chance:90,info:`Counter for ${5+bonus(h,'rip')} if hit after attack`},
  ...(hazard(s)?[{op:'snip',name:'Snip',chance:h.id===4?100:88,info:'Disarm this trap'}]:[])
 ]
}
function secondary(s,op){
 const f=s.battle,opt=sideOptions(s).find(x=>x.op===op)
 expect(opt&&!f.side&&!s.used)
 const ok=roll(s,opt.name,opt.chance)
 f.side={op,ok,aim:ok&&op==='aim'?f.target:null,cut:ok&&op==='snip',rip:ok&&op==='riposte'}
 s.fx.push({op,ok,n:s.turn,i:f.target,title:opt.name})
}
function takeHit(e,dmg){e.hp=Math.max(0,e.hp-dmg)}
function primary(s,op){
 const f=s.battle,h=hero(s),id=h.id,e=current(s),skill=op==='skill'
 expect(['strike','skill','guard'].includes(op)&&alive(e)&&(!skill||h.focus>=2))
 const {chance,dmg}=preview(s,op)
 const title=skill?crew[id].skill:op==='guard'?'Block':'Strike'
 const ok=roll(s,title+' '+letters[f.target],chance)
 // Only the saved prefix of a pre-3.1 voyage uses the old Strike/Block refill.
 if(s.format===3||s.battle.legacyVersion===3)h.focus=skill?h.focus-2:Math.min(3,h.focus+1)
 else if(skill)changeFocus(s,h,-2,title)
 const fx={op,ok,n:s.turn,i:f.target,dmg:ok?dmg:0,title,chain:[]}
 s.fx.push(fx)
 const protection=defense(f)
 if(op==='guard')f.blocks=(f.blocks||0)+1
 else if(ok){
  f.blocks=0
  takeHit(e,dmg)
  if(s.format===4&&s.battle.legacyVersion!==3&&op==='strike'&&!alive(e)&&bonus(h,'finisher')){
   changeFocus(s,h,bonus(h,'finisher'),'Echo pin · Finishing Strike')
  }
  if(e.mark)e.mark--
  if(e.quarry)e.quarry--
  if(skill){
   recover(s,h,bonus(h,'heal'))
   if(id===1)s.party.filter(alive).forEach(p=>recover(s,p,5))
   if(id===3)e.mark=2
   if(id===5)f.foes.forEach((v,j)=>{if(v!==e&&alive(v)){takeHit(v,5);fx.chain.push(j)}})
   if(id===6)e.quarry=2
   if(id===7)for(const p of s.party)if(p!==h){
    if(!alive(p))recover(s,p,9)
    if(s.format===3||s.battle.legacyVersion===3)p.focus=Math.min(3,p.focus+1)
    else changeFocus(s,p,1,'Reprise · Hit')
   }
  }
 }
 tell(s,op==='guard'?`${who(h)} blocked. The foe still acts.`:`${who(h)} · ${title} ${ok?'hit '+e.name+' for '+dmg:'missed'}.`)
 if(!f.foes.some(alive))return spoils(s)
 s.waiting={op,ok,dmg:fx.dmg,block:ok?(skill&&id===0?100:op==='guard'?protection.ward:0):0,strain:op==='guard'?protection.strain:0,stun:ok&&skill&&id===4}
 if(!s.pace)respond(s)
}
function respond(s){
 const f=s.battle,enemy=forecast(s),e=enemy.foe,h=hero(s),trap=hazard(s)
 const blocked=s.waiting.block
 function hurt(all,raw,ward,isTrap){
  let struck=[]
  for(let [j,p] of s.party.entries())if(alive(p)&&(all||p===h)){
   const d=Math.max(0,raw-ward-bonus(p,'def')-(isTrap?bonus(p,'trap'):0))
   takeHit(p,d);struck.push([j,d])
  }
  return struck
 }
 if(!enemy.stopped){
  const ok=s.waiting.legacy||roll(s,letters[f.actor]+' '+enemy.name,enemy.chance)
  const struck=ok?hurt(enemy.all,enemy.raw,blocked,false):[]
  s.fx.push({op:'foe',ok,n:s.turn,i:f.actor,struck,title:enemy.name})
  if(ok){
   if(e.boss&&e.type===2&&enemy.name==='Crush'&&enemy.dmg>0)e.hp=Math.min(e.max,e.hp+3)
   if(f.side?.rip&&s.waiting.op!=='guard'){
    const d=5+bonus(h,'rip')
    takeHit(e,d);tell(s,`Riposte dealt ${d} to ${e.name}.`)
    s.fx.push({op:'return',ok:true,n:s.turn,i:f.actor,dmg:d,title:'Riposte'})
   }
   tell(s,`${e.name} · ${struck.map(([i,d])=>who(s.party[i])+' −'+d).join(', ')}`)
  }
  e.steps=(e.steps??f.round)+1
 }else tell(s,'Enemy response cancelled.')
 if(trap&&!trap.off&&f.foes.some(alive)&&s.party.some(alive)){
  const ok=roll(s,trap.trap,trap.risk),struck=ok?hurt(trap.all,trap.harm,0,true):[]
  s.fx.push({op:'trap',ok,n:s.turn,i:f.actor,title:trap.trap,struck})
  if(ok)tell(s,`${trap.trap} · ${struck.map(([i,d])=>who(s.party[i])+' −'+d).join(', ')}`)
 }
 if(s.waiting.strain&&alive(h)){
  const d=s.waiting.strain
  takeHit(h,d)
  tell(s,`${who(h)} lost ${d} HP to block fatigue.`)
  s.fx.push({op:'trap',ok:true,n:s.turn,i:f.actor,title:'Fatigue',struck:[[s.turn,d]]})
 }
 s.waiting=null
 if(!s.party.some(alive))return finish(s,'lost')
 if(!f.foes.some(alive))return spoils(s)
 do{f.actor=(f.actor+1)%f.foes.length}while(!alive(f.foes[f.actor]))
 f.round++;f.side=null;f.target=f.actor
 rotate(s)
}
function spoils(s){
 const f=s.battle
 const r=rng(mixSeed(s.seed^Math.imul(s.wins+1,0x72a39d))),start=r(3)
 s.loot=f.foes.map((e,i)=>({from:e.name,id:((start+i)%3)*3+r(3)}))
 s.wins++;s.waiting=null;s.used=false;s.battle=null;s.phase='loot'
 for(let p of s.party)if(!alive(p))recover(s,p,5)
 const reward=s.mode===2&&sites.includes(s.pos)?8:4
 if(!fair(s)){s.coins+=reward;if(!sites.includes(s.pos)&&s.pos!==gate)s.tonics++}
 awardRoute(s,r)
 tell(s,`Battle won. ${s.loot.length} drops${fair(s)?'.':` and ${reward} gold.`}`)
}
function nextStop(s){
 if(s.deckAt!=null&&qualifies(s))return camp(s)
 if(fair(s)){
  if(s.floor===floors.length-1)return finish(s,'won')
  s.floor++;s.phase='landing';rotate(s)
  if(s.roomRules)openFairRoom(s)
 }else if(s.pos===gate)finish(s,'won')
 else if(sites.includes(s.pos))s.phase='site'
 else dock(s)
}
function wear(s,n,id){
 const h=s.party[n],k=slot(id)
 if(h.gear[k]!=null)s.bag.push(h.gear[k])
 h.gear[k]=id
 tell(s,`Gear · ${who(h)} equipped ${gear[id].name}${!k&&s.deckAt!=null?" · "+elements[elementOf(id)].name:""}.`)
}
// Returns false for unchanged travel, setup and handoff actions.
function tacticalAction(s,op,n,len){
 if(op==='tea'){
  expect(!s.pass&&!s.waiting&&len===2&&int(n,s.party.length-1))
  serveTea(s,n)
  s.fx=[]
  return true
 }
 s.fx=[]
 const k=s.phase,f=s.battle
 if(s.waiting||s.pass){
  if(s.waiting&&k==='battle'){expect(op==='endTurn'&&len===1);respond(s);return true}
  return false
 }

 if(['swap','remove'].includes(op)){
  expect(dropAllowed(s)&&len===2&&int(n,999))
  const i=n%4,j=Math.floor(n/4),p=s.party[i]
  expect(p)
  if(op==='swap'){
   expect(j<s.bag.length)
   wear(s,i,s.bag.splice(j,1)[0])
  }else{
   expect(int(j,2)&&p.gear[j]!=null)
   s.bag.push(p.gear[j]);p.gear[j]=null
  }
  return true
 }
 if(op==='care'){
  expect(len===2&&int(n,11));treat(s,Math.floor(n/4),n%4);return true
 }
 if(op==='leave'){
  expect(k==='inn'&&len===1)
  tell(s,'The crew left camp.');dock(s);return true
 }
 if(op==='take')expect(!treatment(s,n))
 if(op==='pace')return false
 if(k==='loot'){
  if(op==='collect'){
   expect(len===2&&s.loot.length&&int(n,s.party.length))
   const {id}=s.loot.shift()
   if(n===s.party.length){s.bag.push(id);tell(s,`${gear[id].name} went to the stash.`)}
   else wear(s,n,id)
  }else{
   expect(op==='continue'&&len===1&&!s.loot.length)
   nextStop(s)
  }
  return true
 }
 if(k==='landing'){
  expect(op==='enter'&&len===2&&n===(s.floor?1:0))
  if(s.floor){s.force++;s.tonics++}
  encounter(s)
  return true
 }
 if(k!=='battle')return false
 if(op==='target'){
  expect(len===2&&int(n,f.foes.length-1)&&alive(f.foes[n]))
  f.target=n
 }else if(op==='drink'){expect(!f.side);return false}
 else{
  expect(len===1)
  if(['aim','snip','riposte'].includes(op))secondary(s,op)
  else primary(s,op)
 }
 return true
}
// Field recovery uses a single committed command for the choice and recipient.
function treatment(s,n){
 if(s.phase==='site'&&n===0)return {name:'Beacon blessing',hp:10,more:'Crew gains 4 max HP',max:4}
 if(s.phase==='inn'&&n===0)return {name:'Rest',hp:20}
 if(s.phase==='inn'&&n===1)return {name:'Brew tea',hp:6,more:'Add 1 Spark tea to supplies'}
 if(s.phase==='shop'&&n===2)return {name:'Fit armor',hp:4,cost:7,more:'Crew gains 4 max HP',max:4}
 if(s.phase==='landing'&&s.floor&&n===0)return {name:'Rest by the stalls',hp:15,more:'Add 1 Spark tea to supplies'}
 if(n===3&&['map','battle'].includes(s.phase)&&!s.used&&!s.battle?.side)return {name:'Tonic',hp:16,tonic:true}
}
const restored=(s,p,d)=>p.hp>=cap(s,p)?0:Math.min(d.hp,cap(s,p)+(d.max||0)-p.hp)
function treat(s,k,n){
 const p=s.party[n],d=treatment(s,k)
 expect(p&&d&&!d.tonic&&s.coins>=(d.cost||0))
 const hp=restored(s,p,d)
 expect(hp>0)
 if(d.max)s.armor++
 if(d.cost)s.coins-=d.cost
 recover(s,p,hp)
 const brew=(s.phase==='inn'&&k===1)||s.phase==='landing'
 if(brew&&s.format===4)s.tea++
 if(s.phase==='inn'&&k===1&&s.format===3)p.focus=3
 if(s.phase==='site')s.marks.push([s.pos,0])
 tell(s,`${s.format===3&&d.name==='Brew tea'?'Train':d.name} · ${who(p)} recovered ${hp} HP.${brew&&s.format===4?' Stored 1 Spark tea.':''}`)
 if(s.phase==='landing'){
  if(s.format===3)p.focus=Math.min(3,p.focus+1)
  encounter(s)
 }else dock(s)
}
