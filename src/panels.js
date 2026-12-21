let recipient=0,inspectIndex=0
function fairSetup(){
 return `<div class="setup">${setupHeader('home','The Moonbell Fair')}<section class="poster panel">
 ${svg('0 0 920 248',midway(0))}<div><h2>Night fair · Four floors</h2><p>${floors[0].copy} Fight your way up the midway, recover gear from each foe and disarm the traps before they spring.</p></div></section>
 <div class="timing"><div><h2>Turn style</h2>${options('pace',['Quick play','Turn-based'],setup.pace)}</div><p>${setup.pace?'Review the roll, then End turn to advance the queue.':'The same queue advances automatically after each primary.'}</p><div class="advance">${btn('recruit','Choose crew'+ico('arrow'),'gold')}</div></div></div>`
}
function landing(){
 const t=floorOf(g)
 const grant=modernVoyage(g)&&g.floor>0&&g.floor<3?departureGift(g,g.route):null
 return `<section class="panel event arrival"><div class="banner">${svg('0 0 920 225',midway(g.floor))}</div>${label('spark',`Moonbell Fair · Floor ${g.floor+1} of 4`)}<h1>${t.title}</h1><p>${t.copy}</p>
 <p class="danger">${t.trap} · ${t.risk}% chance of ${t.harm} damage to ${t.all?'everyone':'one marked berth'} on odd rounds. Snip can disarm it.</p>
 ${g.encounterRules?`<p>${g.floor?voyageRouteName(g,g.route)+' · '+routeOffer(g,g.route):encounterLineup(g,null).map(id=>enemyFamilies[id].name).join(' · ')}</p>`:''}
 ${grant?.item!==undefined&&g.bag.includes(grant.item)?pick('stallGear',grant.item,ico('gem')+'Equip or trade '+gear[grant.item].name,'wide'):''}
 ${g.floor?`<div class="items">${careButton(0,'Rest by the stalls','Heal one hero up to 15 HP · Store 1 Spark tea')}${pick('enter',1,'<span>Sharpen blades<small>+1 crew damage and 1 tonic</small></span>'+ico('arrow'))}</div>`:pick('enter',0,'Enter the fair'+ico('arrow'),'gold wide')}</section>`
}
function artifactArt(id){
 const lantern=id===1,shade=lantern?'#ffcd79':'#87eee4'
 const art=lantern?
   P('M-16 -23V-32A16 16 0 0 1 16 -32V-23M-24 -20H24L19 28H-19Z','#b36436',shade,5)+
   P('M-16 -12H16L12 20H-12Z','#502948')+compass(16,shade)+P('M-25 34H25M-28 -21H28','none',shade,6):
   P('M0 -43L35 -27Q35 18 0 44Q-35 18 -35 -27Z','#21516a',shade,5)+
   P('M-26 -13L0 -3 26 -13 14 2 0 9 -14 2ZM-14 8L0 15 14 8 0 27Z',shade)
 return svg('-60 -60 120 120',C(0,0,55,'#14283d',shade,3)+art,'relic')
}
function roomPanel(s){
 const {choice,result,stock,bought}=s.room
 const purchase=bought?stock[s.actions.findLast(a=>a[0]==='roomBuy')[1]]:null
 const art=(op,i)=>{
  if(op==='roomPick')return ico(['coin','storm','flask','gem'][i],28)
  if(op==='roomResolve')return choice===3?artifactArt(i):portrait(s.party[i].id)
  return stock[i].gear!=null?itemArt(stock[i].gear):artifactArt(stock[i].artifact)
 }
 const show=(op,index,name,detail,enabled=true)=>pick(op,index,art(op,index)+
  `<span><b>${name}</b><small>${detail}</small></span>`,'',enabled?'':'disabled')
 let options
 if(result!==null){
  options=`<p role="status">${esc(result)}</p><div class="stall"><h2>Supply stall</h2>
   ${bought?`<div class="bought" role="status">${purchase.gear!=null?itemArt(purchase.gear):artifactArt(purchase.artifact)}
    <div><b>Purchased · ${purchase.name}</b><small>${purchase.cost} gold · ${purchase.gear!=null?'Crew gear':'1 charge · Use in battle'}</small></div></div>
    ${purchase.gear!=null?pick('stallGear',purchase.gear,ico('gem')+'Crew gear &amp; trade','wide'):''}`:
    `<div class="items">${stock.map((x,i)=>show('roomBuy',i,x.name+' · '+x.cost+' gold',
      x.copy+(x.gear!=null&&slot(x.gear)===0?' · '+elements[elementOf(x.gear)].name:'')+(x.artifact!==undefined&&s.artifact!=null?' · Artifact slot occupied':x.gear!==undefined?' · Goes to the stash':''),
      s.coins>=x.cost&&(x.artifact===undefined||s.artifact==null))).join('')}</div>`}
   </div>${s.encounterRules?`<h2>Route to ${floorOf(s).title}</h2><div class="items">${routeNames.map((_,i)=>pick('roomLeave',i,`<span><b>${voyageRouteName(s,i)}</b><small>${routeOffer(s,i)}</small></span>`)).join('')}</div>`:btn('roomLeave','Continue to '+floorOf(s).title+ico('arrow'),'gold wide')}`
 }else if(choice===null){
  options=`<div class="items">
   ${show('roomPick',0,roomNames[0],'Take 3 gold')}
   ${show('roomPick',1,roomNames[1],'Risk HP for 6 gold · Preview odds first')}
   ${show('roomPick',2,roomNames[2],'Heal one standing hero by up to 8 HP',s.party.some(p=>canReceiveBonus(s,p)))}
   ${show('roomPick',3,roomNames[3],s.artifact==null?'Choose one single-use artifact':'Artifact slot occupied',s.artifact==null)}
  </div>`
 }else{
  const choices=choice===3?artifacts.map((a,i)=>show('roomResolve',i,a.name,a.copy)):
   s.party.map((p,i)=>{
    const trap=roomTrap(s,p)
    const detail=choice===1?`${trap.chance}% gain 6 gold · ${100-trap.chance}% lose ${trap.harm} HP`:
     'Recover '+Math.min(8,cap(s,p)-p.hp)+' HP'
    return show('roomResolve',i,`${player(s,i)} · ${p.hp}/${cap(s,p)} HP`,detail,choice===1?alive(p):canReceiveBonus(s,p))
   })
  options=`<h2>${roomNames[choice]}</h2><div class="items">${choices.join('')}</div>${btn('roomBack','Choose another room','subtle')}`
 }
 return `<section class="panel event arrival intermission"><h1>Between floors</h1>
  <p>${s.coins} gold${s.artifact==null?'':' · '+artifacts[s.artifact].name+' ×1'}${s.local?' · '+player(s,s.turn)+' chooses':''}</p>
  ${options}</section>`
}
function artifactPicker(){
 const s=g,item=artifacts[s.artifact]
 pop(item.name,`${threatLine(s)}<p>${item.copy} Costs your secondary and the artifact’s charge.</p><div class="dialoglist">
  ${s.party.map((p,i)=>pick('artifactUse',i,portrait(p.id)+`<span>${player(s,i)}<small>${p.focus}/3 Focus · ${seatName(s.battle.seats[i])}${s.artifact===1?' · +'+(alive(p)?Math.min(maxFocus-p.focus,2):0)+' Focus':''}</small></span>`,'heal',artifactTarget(s,i)?'':'disabled')).join('')}</div>`)
}
function rollLine(row){
 return `<span class="${row.ok?'landed':'miss'}">${row.label} <b>${row.value}/${row.chance}</b> ${row.ok?'✓':'×'}<span class="sr">${row.ok?'success':'miss'}</span></span>`
}
function rolls(s){
 const recent=deck(s)?s.dice.slice(0,s.draws-s.battle.firstDraw):s.dice
 return `<div class="readout"><div aria-live="polite">${recent.length?recent.slice(0,4).map(rollLine).join(''):'Roll ≤ chance to succeed.'}</div>${btn('log','Rolls '+ico('help',16),'subtle')}</div>`
}
function counterPanel(s){
 const f=s.battle,h=hero(s),e=forecast(s),t=hazard(s)
 const values=(all,n,trap=false)=>{
  const vals=s.party.filter(p=>alive(p)&&(all||p===h)).map(p=>Math.max(0,n-bonus(p,'def')-(trap?bonus(p,'trap'):s.waiting?.block||0)))
  return `${Math.min(...vals)}${Math.min(...vals)===Math.max(...vals)?'':'–'+Math.max(...vals)} to ${all?'all':who(h)}`
 }
 return `<div class="threats"><span>${ico('sword',17)}${letters[e.i]} · ${e.name} ${e.stopped?'cancelled':`${e.chance}% · ${values(e.all,e.raw)}`}</span>${t?`<span>${ico('storm',17)}${t.trap} ${t.off?'disarmed':`${t.risk}% · ${values(t.all,t.harm,true)}`}</span>`:fair(s)?'<span>Trap idle</span>':''}</div>`
}
function battlePanel(){
 const s=g,h=hero(s),d=crew[h.id],f=s.battle,e=current(s),w=s.waiting,def=defense(f)
 const attackButton=(op,icon,name,copy,lock=false)=>{
  const a=f.legacyVersion<=2?{chance:100,dmg:damage({...s,battle:e},op)}:preview(s,op)
  return btn(op,`${ico(icon,22)}<span>${name}<small>${op==='guard'?'':`${a.dmg} dmg · `}${copy}</small></span><b>${a.chance}%</b>`,'order '+op,lock?'disabled':'')
 }
 const note=def.strain?`0 blocked · Lose ${def.strain} HP`: `Stop ${def.ward} damage`
 const title=fair(s)?`Floor ${s.floor+1} · ${floorOf(s).title}`:s.pos===gate?'Final battle':sites.includes(s.pos)?'Beacon guardians':'Deck ambush'
 const target=f.foes.map((v,i)=>pick('target',i,`<span><b>${letters[i]} · ${v.name}</b> <span data-hp="foe${i}">${alive(v)?v.hp+' HP':'Down'}</span></span>${bar(v.hp,v.max)}`,'victim'+(i===f.target?' chosen':''),`data-live="foe${i}" data-value="${v.hp}" data-max="${v.max}" aria-pressed="${i===f.target}" ${w||!alive(v)?'disabled':''}`)).join('')
 const side=f.side,serving=s.used&&f.teaTurn===s.number&&s.focusLog.find(r=>r.source==='Spark tea')
 return `<div class="play skirmish"><section class="panel theatre">
 <div class="capline">${label('flag',title)}<span>Exchange ${f.round+1}</span></div>
 ${battlefield(s)}<div class="foelist">${target}</div>${counterPanel(s)}${rolls(s)}<p class="legacy">Imported v${f.legacyVersion} · This fight keeps its original rules. Shared initiative starts next battle.${f.legacyVersion<4?" Strike and defense still restore 1 Focus.":""}</p></section>
 <section class="panel desk"><div class="pilot"><div>${turn(s)}<small><span>${d.job} · </span>${h.focus}/3 Focus</small></div>${w||side||s.used?btn('pack',ico('gem',18)+'Gear','subtle'):supplies()}</div>
 ${e.boss?`<small class="bossnote">${traits[e.type]}</small>`:''}
 ${w?`<div class="pause" role="status">${label('check','Primary spent')}<h2>${w.legacy&&w.op==='guard'?'Parry':ability(h,w.op)}</h2>
 <p>${w.ok===false?'Missed.':w.op==='guard'&&!w.legacy?`Blocks ${w.block}. ${w.strain?'Fatigue costs '+w.strain+' HP.':''}`:`${w.dmg} damage to ${e.name}. ${w.op==='skill'&&h.id!==7?d.effect+'.':''}`}</p>
 ${focusReceipt(s)}${endControl()}<small>Resolve the response and pass play.</small></div>`:`
 <div class="orders"><div class="step"><b>Secondary</b><span>${side||s.used?'Spent':'Optional · Choose one'}</span></div>
 ${side||s.used?`<div class="spent" role="status">${side?`${sideOptions(s).find(o=>o.op===side.op).name} · ${!side.ok?'Miss':side.aim!=null?'Boost on '+letters[side.aim]:side.rip?'Armed for an attack':'Trap disarmed'}`:serving?`Spark tea · ${focusText(serving)}`:'Tonic used'}</div>`:
 `<div class="extras">${(f.legacyVersion<=2?[]:sideOptions(s)).map(o=>btn(o.op,`<b>${o.name} ${o.chance}%</b><small>${o.info}</small>`)).join('')}</div>`}</div>
 <div class="orders"><div class="step"><b>Primary</b><span class="lockon" aria-live="polite">Target ${letters[f.target]} · ${e.name}${e.mark?' · Flux ×'+e.mark:''}${e.quarry?' · Quarry ×'+e.quarry:''}</span></div>
 <div class="primaries">${attackButton('strike','sword','Strike',bonus(h,'finisher')?'+1 Focus on kill':'0 Focus')}${attackButton('guard','guard',f.legacyVersion<=2?'Parry':'Block',f.legacyVersion<=2?damage({...s,battle:e},'guard')+' dmg · Block 9':note)}
 ${attackButton('skill','spark',d.skill+' · 2 Focus',d.effect,h.focus<2)}</div></div>`}
 ${!w&&!s.used?focusReceipt(s):''}<small class="fatigue" ${f.legacyVersion<=2?"hidden":""}>${f.blocks?'Crew blocks ×'+f.blocks+' · ':''}Block 9 → 4 → 0, then lose HP. Hit to reset. No Riposte.</small>
 ${h.gear.some(v=>v!=null)?`<small class="buffs">${h.gear.filter(v=>v!=null).map(i=>gear[i].name+' · '+gearText(i)).join('<br>')}</small>`:''}
 </section></div>`
}
function itemArt(id){
 const c=['#ffd487','#76eee5','#f8a6de'][slot(id)],d=inkD,w=iceD
 const piece=[
  P('M-6 28L-9 -32L0 -49L10 -32L6 28Z',w,d,3)+P('M0 -44V21H5L7 -32Z',c)+P('M-18 17H18V24H4V44H-4V24H-18Z',brass,d,2),
  P('M-29 -38Q38 -3 -29 38L-8 0Z',c,d,3)+P('M-29 -38V38M-36 0H30L21 -8M30 0L21 8','none',w,3),
  P('M0 -31V44','none',brass,7)+C(0,-21,18,d,c,4)+compass(18,c),
  P('M-41 -11L-22 -35L-11 -33Q0 -11 11 -33L22 -35L41 -11L28 -5L22 34H-22L-28 -5Z',c,d,4)+P('M-23 -17L0 0L23 -17L16 26H-16Z',['#486077','#246953','#77374f'][id%3])+P('M-17 0L0 9L17 0L0 18Z',c),
  C(0,0,31,d,c,6)+compass(28,c)+C(0,0,8,w),
  P('M0 -40L26 -4L0 41L-26 -4Z',c,d,3)+P('M0 -31L15 -5H0Z',w)+P('M0 32L-19 -5H0Z','#7c436b'),
  C(0,7,26,'none',brass,8)+P('M0 -41L19 -22L0 -5L-19 -22Z',c,d,3)
 ][id>=9?id%3:id<3?id:id<6?3:id-2]
 return svg('-60 -60 120 120',C(0,0,55,'#14283d',c,2)+compass(60,c,false)+`<g transform="rotate(${id<3?30:0})">${piece}</g>`,'relic')
}
function recipients(op){
 return `<div class="recipients">${g.party.map((p,i)=>pick(op,i,portrait(p.id)+player(g,i),recipient===i?'chosen':'',`aria-pressed="${recipient===i}"`)).join('')}</div>`
}
function abilityLine(id,p=g.party[recipient]){
 const m=elements[elementOf(id)]
 return m?`${m.name} · ${moveEffect(m,p)}`:gearText(id)
}
function moveEffect(m,p){
 return m===elements[2]&&trained(p,5,1)?'Arc for 12 if both foes are linked (Overload).':m.desc
}
function compareCrew(){
 const rows=crew.map((d,i)=>{
  const p=profiles[i],chosen=setup.crew.indexOf(i)
  return `<tr class="${chosen>=0?'picked':''}"><th scope="row">${d.name} ${chosen<0?'':'✓'}<small>${d.job}</small></th>
   <td>${d.hp}</td><td>${d.atk} · ${p.strike}%</td><td>${d.power} · ${p.skill}%</td><td>${p.armor} / ${p.trap}</td></tr>`
 }).join('')
 pop('Class comparison',`<div class="comparison rosterTable">
 <small>Strike and Class show base damage · hit chance. Guard shows damage stopped per foe hit / trap hit.</small>
 <table><thead><tr><th>Hero</th><th>HP</th><th>Strike</th><th>Class</th><th>Guard</th></tr></thead><tbody>${rows}</tbody></table>
 <small>✓ Recruited · Close to change the party.</small></div>`)
}
// Class sheets and matching-slot comparisons read the same ratings as a roll.
const ratingNames={
 strike:'Strike dmg',strikeHit:'Strike hit',skill:'Class dmg',skillHit:'Class hit',
 element:'Gear dmg',elementHit:'Gear hit',armor:'Foe guard',trap:'Trap guard',riposte:'Riposte'
}
const points=k=>k.endsWith('Hit')
const showStat=(r,k)=>k.startsWith('element')&&!r.element?'—':r[k]+(points(k)?'%':'')
const signed=n=>n>0?'+'+n:n<0?'−'+(-n):'—'
const traitText=(id,combat)=>combat&&id===1
 ?'Strike hits heal another ally up to 3 HP. Lowest HP first, or wounded Brin after he intercepts for Orris.'
 :profiles[id].text
function classNote(s,h){
 const p=profile(s,h)
 return s.classRules?`<b>${p.name}</b> · ${traitText(h.id,s.combatRules)}`:'<b>Classic voyage</b> · Original hit rates and protection. Start a new voyage for class traits.'
}
function studyNote(h,weapon=affinity(h)){
 if(h.path==null)return 'Choose research after your first beacon or floor.'
 const [name,desc]=learned(h)
 if(trained(h,5,1)){
  const changed=weapon!==affinity(h)
  return `<b>${name}</b> · ${weapon===2?changed?'Equipping activates +6 arc damage.':'Active · +6 arc damage.':changed?'Equipping disables the +6 arc.':'Needs Stormwire for +6 arc damage.'}`
 }
 return `<b>${name}</b> · ${desc}`
}
function statRow(k,cells){
 return `<tr data-stat="${k}"><th scope="row">${ratingNames[k]}</th>${cells.join('')}</tr>`
}
function statDiff(k,a,b){
 const n=b[k]-a[k]
 return `<td class="${!n?'':n>0?'safeText':'dangerText'}">${signed(n)}${n&&points(k)?' pp':''}</td>`
}
const oddsNote='Raw ratings include gear bonuses. Target and turn effects apply before the roll is capped at 100%. pp = percentage points.'
function crewSheet(h,side=false){
 const d=crew[h.id],r=ratings(g,h),m=elements[affinity(h)]
 // Retain the weapon type, but subtract its individual item bonuses.
 const bare=ratings({force:0,classRules:g.classRules},{...h,gear:[m?9+affinity(h):null,null,null]})
 const rows=Object.keys(ratingNames).filter(k=>side||!k.startsWith('element')||m).map(k=>
  statRow(k,[`<td>${showStat(bare,k)}</td>`,statDiff(k,bare,r),`<td>${showStat(r,k)}</td>`])).join('')
 const paths=deck(g)&&!g.waiting&&h===hero(g)?`<div class="liveRatings"><b>Target ${letters[g.battle.target]} · ${current(g).name}</b>
  ${['strike','skill',...(m?['element']:[])].map((op,i)=>{
   const a=deckPreview(g,op)
   return `<span>${['Strike',d.skill,m?.name][i]} <strong>${a.dmg} dmg · ${a.chance}%</strong></span>`
  }).join('')}</div>`:''
 const details=` <div class="comparison dossier">
 <div class="classNotes"><small>${classNote(g,h)}</small><small><b>${d.skill}</b> · ${skillText(h.id)}. Costs 2 Focus.</small>
 <small>${studyNote(h)}</small></div>
 ${paths}
 <table><thead><tr><th>Rating</th><th>Base</th><th>Boost</th><th>Now</th></tr></thead><tbody>${rows}</tbody></table>
 <small>Base includes the equipped move${m?' ('+m.name+')':''}. Boost includes equipment and crew upgrades. Guard reduces damage per hit.</small>
 <div class="sources">${h.gear.filter(v=>v!=null&&v<9).map(v=>`<small><b>${gear[v].name}</b> · ${gearText(v)}</small>`).join('')}
 ${g.force||g.armor?`<small>Voyage · +${g.force} damage · +${g.armor*4} max HP</small>`:''}</div>
 <small>${oddsNote} Research applies when its condition is met.</small>
 </div>`
 if(side)return `<div class="heroSummary" data-profile="${h.id}">
  <div class="calling">${portrait(h.id)}<div><strong>${who(h)}</strong> · ${d.job}<small>${h.hp}/${cap(g,h)} HP · ${h.focus}/3 Focus</small></div></div>
  <div class="outfit">${slots.map((slot,i)=>`<div><small>${slot}</small><b>${gear[h.gear[i]]?.name||'Empty'}</b></div>`).join('')}</div>
  ${details}</div>`
 return `<details class="crewSheet" ${g.bag.length&&!g.battle?'':'open'}>
 <summary>${who(h)} · ${d.job} <span>${h.hp}/${cap(g,h)} HP</span></summary>
 ${details}</details>`
}
function comparison(id,actions,drop=false,{owner=recipient,k=slot(id),trade=false}={}){
 const h=g.party[owner],old=h.gear[k],alt={...h,gear:h.gear.map((v,i)=>i===k?id:v)}
 const a=ratings(g,h),b=ratings(g,alt),before=elements[affinity(h)],after=elements[affinity(alt)]
 const move=before===after?after?'Keep '+after.name:'No weapon move':!after?'Lose '+before.name:`${before?'Lose '+before.name+' · ':''}Gain ${after.name}`
 const cards=[old,id].map((v,i)=>{
  const m=elements[elementOf(v)],description=m?moveEffect(m,h):gearText(v)
  return `<div class="slotCard" data-item="${v??''}">
   <small>${i?trade?'After trade':drop?'Found':'Stash':who(h)+' wears'}</small>
   <b>${gear[v]?.name||'Empty slot'}</b>
   ${m?`<strong>${m.name}</strong>`:''}
   <span>${v==null?'No bonus':description}</span></div>`
 }).join('')
 const fields=Object.keys(ratingNames)
 const rows=fields.map(key=>statRow(key,[`<td>${showStat(a,key)}</td><td>${showStat(b,key)}</td>`,statDiff(key,a,b)])).join('')
 const ability=k===0?move:old===7&&id!==7?'Lose Echo pin':id===7&&old!==7?'Gain Echo pin':''
 return `<div class="comparison match" aria-live="polite" aria-atomic="true" data-slot="${k}" data-hero="${owner}">
  <div class="twins">${cards}</div>
  ${ability?`<div class="gainLine">${ability}</div>`:''}
  <table><caption>Raw hit ratings · Final rolls cap at 100%</caption><thead><tr><th>${who(h)}</th><th>Now</th><th>New</th><th>Change</th></tr></thead><tbody>${rows}</tbody></table>
 <small>${slots[k]} · ${h.hp}/${cap(g,h)} HP · ${h.focus} Focus</small>
  <div class="classNotes"><small>${classNote(g,h)}</small><small>${studyNote(h,affinity(alt))}</small></div>
 </div>${actions}
 <small class="finePrint">${!trade&&old!=null?gear[old].name+' to stash. ':''}${k===0?'Gear skips a round. ':''}${oddsNote}</small>`
}
function lootView(){
 const s=g,item=s.loot[0]
 if(!item)return `<section class="event panel">${seal(64)}${label('check','Battle won')}<h1>Gear secured</h1><p>${s.log[0]}</p>${btn('pack','Manage gear '+ico('gem'),'wide')}${btn('continue',fair(s)?s.floor===3?'Ring the bell':'Climb to floor '+(s.floor+2):s.pos===gate?'See ending':'Continue'+ico('arrow'),'gold wide')}</section>`
 return `<section class="event panel pendingLoot">${itemArt(item.id)}${label('spark','Battle won')}<h1>${gear[item.id].name}</h1>
 <p>${s.loot.length} drop${s.loot.length===1?'':'s'} left. Compare with any crew member before choosing.</p>
 ${btn('compareLoot','Compare gear '+ico('gem'),'gold wide')}
 ${btn('pack','Crew gear','wide')}
 ${focusReceipt(s)}${rolls(s)}</section>`
}
function compareLoot(){
 const s=g,item=s.loot[0]
 if(!item||s.phase!=='loot'||s.pass)return
 const actions=`<div class="row lootActions">${pick('collect',s.party.length,'Stash')}${pick('collect',recipient,'Equip · '+player(g,recipient),'gold')}</div>`
 const title=`<span class="dropCount">Victory · ${s.loot.length} drop${s.loot.length===1?'':'s'} left</span><span class="shortPrize">${gear[item.id].name}<small>${slots[slot(item.id)]} · ${item.from} · ${s.loot.length} left</small></span>`
 const result=`<div class="rewardStats" tabindex="0" role="region" aria-label="Reward stat comparison">
 ${comparison(item.id,'',true)}</div>${actions}`
 if(modal.open&&modal.querySelector('.treasure')){
  modal.querySelectorAll('[data-do=recipient]').forEach(key=>{
   const selected=Number(key.dataset.i)===recipient
   key.classList.toggle('chosen',selected)
   key.setAttribute('aria-pressed',String(selected))
  })
  modal.querySelector('.decision').innerHTML=result
  const side=modal.querySelector('.overview')
  side.innerHTML=crewSheet(g.party[recipient],true)
  side.scrollTop=0
  return
 }
 pop(title,`<section class="treasure">
 ${recipients('recipient')}
 <div class="gearNav"><button type="button" data-do="toggleSheet" aria-controls="heroProfile" aria-expanded="false">Hero stats</button>${btn('pack','Crew gear &amp; trade')}</div>
 <aside class="overview" id="heroProfile" tabindex="0" aria-label="Selected hero stats and gear" aria-live="polite">${crewSheet(g.party[recipient],true)}</aside>
 <div class="decision">${result}</div></section>`)
 modal.querySelector('[data-do=recipient][aria-pressed=true]').focus({preventScroll:true})
}
function packView(){
 const h=g.party[recipient],enabled=dropAllowed(g)
 if(inspectIndex>=g.bag.length)inspectIndex=0
 const row=(id,i)=>{
  const name=gear[id]?.name,code=i*4+recipient
  const actions=name&&enabled?`<div class="wornActions">
   ${pick('trade',code,'Trade','',`aria-label="Trade ${name}"`)}
   ${pick('remove',code,'Stash','',`aria-label="Stash ${name}"`)}</div>`:''
  return `<div class="gearline">${id==null?ico('gem',26):itemArt(id)}<div>
   ${name?`<details><summary>${name} <span>· ${slots[i]}</span></summary>
   <small>${gearText(id)}</small>${i===0?`<small>${abilityLine(id)} · 1 primary, 0 Focus, skip next round</small>`:''}</details>`
   :`<small>${slots[i]} · Empty</small>`}</div>${actions}</div>`
 }
 const found=g.bag[inspectIndex],slotIndex=found!=null?slot(found):null
 const actions=enabled&&found!=null?`<div class="row lootActions">${h.gear[slotIndex]!=null?pick('remove',slotIndex*4+recipient,'Stash worn','',`aria-label="Stash worn ${gear[h.gear[slotIndex]].name}"`):''}${pick('swap',inspectIndex*4+recipient,'Equip · '+player(g,recipient),'gold')}</div>`:''
 pop('Crew gear',`<div class="locker">${g.phase==='loot'&&g.loot.length?btn('compareLoot','Back to reward','wide'):''}${recipients('owner')}
 ${crewSheet(h)}
 ${enabled?'':'<small>Change gear between encounters, after ending your turn.</small>'}
 <div class="baghead"><b>Shared stash · ${g.bag.length}</b>${g.bag.length>1?'<small>Choose an item</small>':''}</div>
 ${g.bag.length?`<div class="baglist">${g.bag.map((id,i)=>pick('inspect',i,itemArt(id)+gear[id].name,i===inspectIndex?'chosen':'',`aria-pressed="${i===inspectIndex}"`)).join('')}</div>${comparison(found,actions)}`:'<p>Defeat enemies or stash an item to compare gear.</p>'}
 <details class="worn" ${enabled&&g.bag.length&&matchMedia('(max-height:650px)').matches?'':'open'}><summary>Worn by ${who(h)} · ${enabled?'Trade or stash':h.gear.filter(v=>v!=null).length+'/3'}</summary>${h.gear.map(row).join('')}</details>
 </div>`)
 const chosen=modal.querySelector('.baglist .chosen')
 if(chosen)chosen.parentNode.scrollLeft=Math.max(0,chosen.offsetLeft-chosen.parentNode.offsetLeft-10)
}
function tradePicker(code){
 if(!dropAllowed(g))return
 const from=code%4,k=Math.floor(code/4),source=g.party[from]
 if(source?.gear[k]==null)return
 pop('Trade '+gear[source.gear[k]].name,`<div class="tradePreview">
 <p>From ${who(source)}. Choose another hero.</p>
 <div class="dialoglist">${g.party.map((h,to)=>to===from?'':pick('previewTrade',transferCode(k,from,to),
  portrait(h.id)+`<span>${who(h)}<small>${gear[h.gear[k]]?.name||'Empty slot'}</small></span>`)).join('')}</div>
 ${btn('cancelTrade','Cancel','wide')}</div>`)
}
function tradePreview(code){
 if(!dropAllowed(g))return
 const [k,from,to]=transferParts(code)
 const source=g.party[from],target=g.party[to]
 if(!target||from===to||source?.gear[k]==null)return
 const sent=source.gear[k],returned=target.gear[k]
 pop(returned==null?'Confirm transfer':'Confirm swap',`<div class="tradePreview tradeConfirm">
 <div class="exchange">
  <b>${gear[sent].name} → ${who(target)}</b>
  <b>${returned==null?who(source)+' → Empty '+slots[k].toLowerCase()+' slot':gear[returned].name+' → '+who(source)}</b>
 </div>
 ${g.loot?.length?`<small class="held">Pending · ${gear[g.loot[0].id].name} stays unclaimed</small>`:''}
 <nav class="ownerLinks" aria-label="Jump to changes">${[source,target].map((h,i)=>pick('jumpOwner',i,who(h)+'’s changes','','aria-controls="change'+i+'"')).join('')}</nav>
 <div class="tradeContent" tabindex="0" role="region" aria-label="Both heroes’ stats">
 <div class="tradeSheets">${[from,to].map((owner,i)=>`<section id="change${i}" tabindex="-1"><h3>${who(g.party[owner])}</h3>
 ${comparison(i?sent:returned,'',false,{owner,k,trade:true})}</section>`).join('')}</div></div>
 <div class="row lootActions">${btn('cancelTrade','Cancel')}${pick('confirmTrade',code,returned==null?'Transfer':'Swap','gold')}</div>
 </div>`)
 modal.querySelector('.tradeContent').focus()
}
function careButton(n,title,info){
 const d=treatment(g,n),available=g.party.some(p=>restored(g,p,d)>0)
 return pick('chooseCare',n,`<span>${title}<small>${available?info:'Everyone is at full HP'}</small></span>${d.cost?mini(d.cost,'coin','gold'):ico('arrow')}`,'',!available||g.coins<(d.cost||0)?'disabled':'')
}
function healPicker(n){
 const d=treatment(g,n),cost=d.tonic?'1 tonic · '+g.tonics+' left'+(g.phase==='battle'?' · Uses secondary':''):d.cost?d.cost+' gold · You have '+g.coins:'Free'
 pop(d.name,`<p>${cost}${d.more?' · '+d.more:''}. Choose one hero.</p><div class="dialoglist">${g.party.map((p,i)=>{
  const amount=restored(g,p,d)
  return pick('confirmCare',n*4+i,`${portrait(p.id)}<span>${player(g,i)} · ${p.hp}/${cap(g,p)} HP<small>${amount?'Recover '+amount+' HP → '+(p.hp+amount)+'/'+(cap(g,p)+(d.max||0)):'Full health'}</small></span>`,'heal',!amount?'disabled':'')
 }).join('')}${btn('close','Cancel')}</div>`)
}
function confirmCare(code){
 const n=Math.floor(code/4),p=g.party[code%4],d=treatment(g,n),hp=restored(g,p,d)
 pop(d.name+` · ${player(g,code%4)}`,`<p>${p.hp}/${cap(g,p)} HP → ${p.hp+hp}/${cap(g,p)+(d.max||0)} HP. ${d.more||''}</p><div class="row">${btn('close','Cancel')}${pick(d.tonic?'drink':'care',d.tonic?code%4:code,`Heal +${hp} · ${d.tonic?'1 tonic':d.cost?d.cost+' gold':'Free'}`,'gold')}</div>`)
}
// The spending preview and the action share the same per-hero cap.
function teaPicker(){
 const cost=g.phase==='battle'?'Uses this turn’s secondary.':'Uses this turn’s supply action.'
 pop('Spark tea',`<div class="teaBanner">${ico('spark',26)}<div><b>Drink for up to +${teaPower} Focus</b><small>1 tea per serving · ${g.tea} left · Maximum ${maxFocus}</small></div></div>
 <p>${cost} Choose a standing hero.</p>
 <div class="dialoglist">${g.party.map((p,i)=>{
  const gain=focusGain(p,teaPower)
  const detail=!alive(p)?'Down · Revive first':!gain?'Full Focus':`+${gain} Focus → ${p.focus+gain}/${maxFocus}`
  return pick('confirmTea',i,`${portrait(p.id)}<span>${player(g,i)} · ${p.focus}/${maxFocus} Focus<small>${detail}</small></span>`,'heal teaHero',canSip(g,p)?'':'disabled')
 }).join('')}${btn('close','Cancel')}</div>`)
}
function confirmTea(i){
 const p=g.party[i],amount=focusGain(p,teaPower)
 pop('Serve Spark tea?',`<p><b>${player(g,i)}</b> gains ${amount} Focus (${p.focus} → ${p.focus+amount} of ${maxFocus}).</p><p>Costs 1 tea · ${g.tea-1} left after use. ${g.phase==='battle'?'This spends your secondary action.':'No other supplies this turn.'}</p><div class="row">${btn('close','Cancel')}${pick('tea',i,`Give +${amount} Focus`,'gold')}</div>`)
}
function focusGuide(){
 return `<h3>Focus · 0 to 3 per hero</h3><p>New crews start with 2 each. Class skills cost 2 even on a miss. Strike, Block and secondary moves cost no Focus. Unspent points carry through battles, floors and saves.</p>
 <p><b>Reprise</b> · When Una hits with this skill, each other hero gains 1 Focus, including revived allies.<br>
 <b>Spark tea</b> · Spend 1 tea for up to 2 Focus on a standing hero. Tea shares the tonic limit and spends your secondary in battle. Brew more at camp or rest by the fair stalls.<br>
 <b>Echo pin</b> · The wearer gains 1 Focus when their Strike defeats a foe. Equipping the pin, blocking and countering give none.</p>`
}
function focusHistory(s){
 if(!s.focusLog.length)return '<p>No Focus changes yet.</p>'
 return `<ol class="focusHistory">${s.focusLog.map(r=>`<li><small>Turn ${r.turn} · ${r.source}</small><b class="${r.delta<0?'spentFocus':'gainedFocus'}">${focusText(r)}</b></li>`).join('')}</ol>`
}
function focusReceipt(s){
 const rows=s.focusLog.filter(r=>r.step===s.actions.length&&r.delta>=0)
 return !rows.length?'':`<div role="status" class="receipt"><b>${rows[0].source}</b> · ${rows.reverse().map(r=>`${r.name} +${r.delta}`).join(', ')} Focus</div>`
}
