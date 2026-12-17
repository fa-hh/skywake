let recipient=0,inspectIndex=0
function fairSetup(){
 return `<div class="setup">${setupHeader('home','The Moonbell Fair')}<section class="poster panel">
 ${svg('0 0 920 248',midway(0))}<div><h2>Night fair · Four floors</h2><p>${floors[0].copy} Fight your way up the midway, recover gear from each foe and disarm the traps before they spring.</p></div></section>
 <div class="timing"><div><h2>Turn style</h2>${options('pace',['Quick play','Turn-based'],setup.pace)}</div><p>${setup.pace?'Review the roll, then End turn to advance the queue.':'The same queue advances automatically after each primary.'}</p><div class="advance">${btn('recruit','Choose crew'+ico('arrow'),'gold')}</div></div></div>`
}
function landing(){
 const t=floorOf(g)
 return `<section class="panel event arrival"><div class="banner">${svg('0 0 920 225',midway(g.floor))}</div>${label('spark',`Moonbell Fair · Floor ${g.floor+1} of 4`)}<h1>${t.title}</h1><p>${t.copy}</p>
 <p class="danger">${t.trap} · ${t.risk}% chance of ${t.harm} damage to ${t.all?'everyone':'one marked berth'} on odd rounds. Snip can disarm it.</p>
 ${g.floor?`<div class="items">${careButton(0,'Rest by the stalls','Heal one hero up to 15 HP · Store 1 Spark tea')}${pick('enter',1,'<span>Sharpen blades<small>+1 crew damage and 1 tonic</small></span>'+ico('arrow'))}</div>`:pick('enter',0,'Enter the fair'+ico('arrow'),'gold wide')}</section>`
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
function comparison(id,actions,drop=false){
 const h=g.party[recipient],k=slot(id),old=h.gear[k],alt={...h,gear:h.gear.map((v,i)=>i===k?id:v)}
 const values=p=>{
  const d=crew[p.id],pow=g.force+bonus(p,'pow'),m=elements[affinity(p)]
  return [d.atk+pow,d.power+pow+bonus(p,'skill'),bonus(p,'acc'),bonus(p,'def'),bonus(p,'trap'),5+bonus(p,'rip'),m?m.base+pow:0,m?m.chance+bonus(p,'acc'):0]
 }
 const a=values(h),b=values(alt),before=elements[affinity(h)],after=elements[affinity(alt)]
 const move=before===after?after?'Keep '+after.name:'No weapon move':`${before?'Lose '+before.name+' · ':''}Gain ${after.name}`
 const stat=['Strike','Class dmg','Hit bonus','Armor','Trap block','Riposte','Gear dmg','Gear hit']
 const change=(i)=>{const d=b[i]-a[i];return !d?'—':(d>0?'+':'')+d+(i===2||i===7?' pp':'')}
 const tone=i=>a[i]===b[i]?'':b[i]>a[i]?'safeText':'dangerText'
 // Both the stash and a fresh drop use this same matching-slot calculation.
 if(drop){
  const cards=[old,id].map((v,i)=>{
   const m=elements[elementOf(v)]
   const description=m?moveEffect(m,h):gearText(v)
   return `<div class="slotCard" data-item="${v??''}">
    <small>${i?'Found':who(h)+' wears'}</small>
    <b>${gear[v]?.name||'Empty slot'}</b>
    ${m?`<strong>${m.name}</strong>`:''}
    <span>${v==null?'No bonus':description}</span></div>`
  }).join('')
  const fields=stat.map((_,i)=>i).filter(i=>
   [[0,1,2,6,7],[2,3,4],[0,1,2,5]][k].includes(i)||a[i]!==b[i])
  const rows=fields.map(i=>{
   const unit=i===2||i===7?'%':''
   return `<tr><th scope="row">${stat[i]}</th><td>${a[i]}${unit}</td><td>${b[i]}${unit}</td><td class="${tone(i)}">${change(i)}</td></tr>`
  }).join('')
  const ability=k===0?move:old===7&&id!==7?'Lose Echo pin':id===7&&old!==7?'Gain Echo pin':''
  return `<div class="comparison match" aria-live="polite" aria-atomic="true" data-slot="${k}" data-hero="${recipient}">
   <div class="twins">${cards}</div>
   ${ability?`<div class="gainLine">${ability}</div>`:''}
   <table><thead><tr><th>${who(h)} · Base</th><th>Now</th><th>New</th><th>Change</th></tr></thead><tbody>${rows}</tbody></table>
  </div>${actions}
  <small class="finePrint">${old!=null?gear[old].name+' goes to stash. ':''}${k===0?'Gear skips one round. ':''}Odds cap at 100%.</small>`
 }
 const diffs=stat.slice(0,6).map((text,i)=>a[i]===b[i]?'':`<b class="${tone(i)}">${text} ${change(i)}</b>`).join('')
 const pin=old===7&&id!==7?'Lose Echo pin':id===7&&old!==7?'Gain Echo pin':''
 const effect=pin?`${pin} · +6 HP on class hit, +1 Focus on Strike kill`:k===0?move:''
 const line=effect?`<div class="gainLine">${effect}</div>`:''
 const info=[old,id].map((v,i)=>`<div>${v==null?ico('gem',28):itemArt(v)}<span><small>${i?'Found':'Equipped'}</small><b>${gear[v]?.name||'Empty slot'}</b></span></div>`).join('')
 return `<div class="comparison" aria-live="polite">
 <div class="twins">${info}</div>
 <div class="deltas">${diffs||(!pin?'No base stat change':'')}</div>${line}
 </div>${actions}
 <details class="inspectStats"><summary>Full stats &amp; abilities</summary>
 <div class="comparison report">
 <table><thead><tr><th>${who(h)} · Base</th><th>Equipped</th><th>Found</th><th>Change</th></tr></thead><tbody>${stat.map((lbl,i)=>{
  if(i>=4&&i<6&&a[i]===b[i]&&(i===4?!a[i]:a[i]===5)||i>=6&&!after)return ''
  const pp=i===2||i===7
  return `<tr><th>${lbl}</th><td>${a[i]}${pp?'%':''}</td><td>${b[i]}${pp?'%':''}</td><td class="${tone(i)}">${change(i)}</td></tr>`
 }).join('')}</tbody></table>
 <small>Strike 88% and Class 83% before bonuses. Final odds cap at 100%. Class costs 2 Focus. Hit changes use percentage points (pp).</small>
 <div class="change"><b>Gear · ${move}</b>${after?`<small>1 primary · 0 Focus · Skips next round<br>On hit · ${moveEffect(after,h)}</small>`:''}
 <small>Found · ${gear[id].name} · ${gearText(id)}</small>
 ${old!=null?`<small>To stash · ${gear[old].name} · ${gearText(old)}${k===0&&before!==after?' · '+abilityLine(old):''}</small>`:''}</div></div></details>`
}
function lootView(){
 const s=g,item=s.loot[0]
 if(!item)return `<section class="event panel">${seal(64)}${label('check','Battle won')}<h1>Gear secured</h1><p>${s.log[0]}</p>${btn('pack','Manage gear '+ico('gem'),'wide')}${btn('continue',fair(s)?s.floor===3?'Ring the bell':'Climb to floor '+(s.floor+2):s.pos===gate?'See ending':'Continue'+ico('arrow'),'gold wide')}</section>`
 return `<section class="event panel pendingLoot">${itemArt(item.id)}${label('spark','Battle won')}<h1>${gear[item.id].name}</h1>
 <p>${s.loot.length} drop${s.loot.length===1?'':'s'} left. Compare with any crew member before choosing.</p>
 ${btn('compareLoot','Compare gear '+ico('gem'),'gold wide')}
 ${focusReceipt(s)}${rolls(s)}</section>`
}
function compareLoot(){
 const s=g,item=s.loot[0]
 if(!item||s.phase!=='loot'||s.pass)return
 const actions=`<div class="row lootActions">${pick('collect',s.party.length,'Stash')}${pick('collect',recipient,'Equip · '+player(g,recipient),'gold')}</div>`
 const title=`Victory · ${s.loot.length} drop${s.loot.length===1?'':'s'} left`
 const result=comparison(item.id,actions,true)
 if(modal.open&&modal.querySelector('.treasure')){
  modal.querySelectorAll('[data-do=recipient]').forEach(key=>{
   const selected=Number(key.dataset.i)===recipient
   key.classList.toggle('chosen',selected)
   key.setAttribute('aria-pressed',String(selected))
  })
  modal.querySelector('.decision').innerHTML=result
  return
 }
 pop(title,`<section class="treasure">
 <div class="prizehead">${itemArt(item.id)}<div><h2>${gear[item.id].name}</h2><small>${slots[slot(item.id)]} · from ${item.from}</small></div></div>
 ${recipients('recipient')}<div class="decision">${result}</div></section>`)
 modal.querySelector('[data-do=recipient][aria-pressed=true]').focus({preventScroll:true})
}
function packView(){
 const h=g.party[recipient],enabled=dropAllowed(g)
 if(inspectIndex>=g.bag.length)inspectIndex=0
 const row=(id,i)=>`<div class="gearline">${id==null?ico('gem',26):itemArt(id)}<div>${id==null?`<small>${slots[i]} · Empty</small>`:`<details><summary>${gear[id].name} <span>· ${slots[i]}</span></summary><small>${gearText(id)}</small>${i===0?`<small>${abilityLine(id)} · 1 primary, 0 Focus, skip next round</small>`:''}</details>`}</div>${id!=null&&enabled?pick('remove',i*4+recipient,'Stash','',`aria-label="Stash ${gear[id].name}"`):''}</div>`
 const found=g.bag[inspectIndex],slotIndex=found!=null?slot(found):null
 const actions=enabled&&found!=null?`<div class="row lootActions">${h.gear[slotIndex]!=null?pick('remove',slotIndex*4+recipient,'Stash worn','',`aria-label="Stash worn ${gear[h.gear[slotIndex]].name}"`):''}${pick('swap',inspectIndex*4+recipient,'Equip · '+player(g,recipient),'gold')}</div>`:''
 pop('Crew gear',`<div class="locker">${recipients('owner')}
 ${enabled?'':'<small>Change gear between encounters, after ending your turn.</small>'}
 <div class="baghead"><b>Shared stash · ${g.bag.length}</b>${g.bag.length>1?'<small>Choose an item</small>':''}</div>
 ${g.bag.length?`<div class="baglist">${g.bag.map((id,i)=>pick('inspect',i,itemArt(id)+gear[id].name,i===inspectIndex?'chosen':'',`aria-pressed="${i===inspectIndex}"`)).join('')}</div>${comparison(found,actions)}`:'<p>Defeat enemies or stash an item to compare gear.</p>'}
 <details class="worn" ${enabled&&g.bag.length&&matchMedia('(max-height:650px)').matches?'':'open'}><summary>Worn by ${who(h)} · ${h.gear.filter(v=>v!=null).length}/3</summary>${h.gear.map(row).join('')}</details>
 ${h.path!=null?`<small>Research · ${learned(h).join(' · ')}</small>`:''}</div>`)
 const chosen=modal.querySelector('.baglist .chosen')
 if(chosen)chosen.parentNode.scrollLeft=Math.max(0,chosen.offsetLeft-chosen.parentNode.offsetLeft-10)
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
