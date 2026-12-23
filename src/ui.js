const app=$('#app'),modal=$('#dialog'),fileInput=$('#import')
let g=null,page='home',setup={pace:1,mode:0,story:0,local:0,crew:[0,1,2]},sel=port,sound=false,audio,notice,auto=true,pending=null,bookmark=null,saved=null,storageWarning=false
$('#world').innerHTML=landscape()+tideSky()
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
function read(name){try{let v=localStorage.getItem(keys+name);return v?unpack(v):null}catch{storageWarning=true;return null}}
saved=read('auto');bookmark=read('slot')
const lookout=makeLookout(saved||bookmark)
function storeRun(slot='auto'){
 if(lookout.practice)return false
 const data=pack(g)
 if(slot==='auto')saved=g;else bookmark=unpack(data)
 try{localStorage.setItem(keys+slot,data);return true}catch{return false}
}
function toast(msg){
 const el=$('#toast');el.textContent=msg;el.classList.add('show')
 clearTimeout(notice);notice=setTimeout(()=>el.classList.remove('show'),3700)
}
function chime(notes=[440],duration=.16){
 if(!sound)return
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)()
  if(audio.state==='suspended')audio.resume()
  notes.forEach((f,i)=>{
   let o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+i*.088
   o.type='sine';o.frequency.value=f;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.055,t+.016);v.gain.exponentialRampToValueAtTime(.0001,t+duration)
   o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+duration+.01)
  })
 }catch{sound=false;toast('Sound unavailable in this browser.')}
}
const shortcuts=[
 ['M','Game menu','menu'],['G','Crew gear','pack'],['L','Voyage log','log'],
 ['V','Saved voyages','saves'],['?','Field guide','guide'],['I','Battle intel','intent'],
 ['P','Plan turn','turnPlan'],['D','All actions','commands'],['1','Strike','strike'],['2','Block','guard'],['3','Class move','skill'],['4','Gear move','element','anchor'],
 ['A','Aim','aim'],['S','Step','chooseStep'],['E','End turn','endTurn'],['R','Ready after handoff','ready']
]
const shortcutFor=op=>shortcuts.find(([, ,...ops])=>ops.includes(op))?.[0]
const btn=(action,text,cl='',attrs='')=>{
 const op=action==='quick'?attrs.match(/data-order="([^"]+)"/)?.[1]:action
 const key=attrs.includes('data-i=')?'':shortcutFor(op)
 const badge=key?`<kbd class="shortcutKey" aria-hidden="true">${key}</kbd>`:''
 const label=action==='chooseStep'||action==='aim'?text.replace('<small>',badge+'<small>'):text+badge
 return `<button type="button" class="${cl}" data-do="${action}" ${attrs}${key?` aria-keyshortcuts="${key}"`:''}>${label}</button>`
},
pick=(op,n,text,cl='',attrs='')=>btn(op,text,cl,`data-i="${n}" ${attrs}`),
iconButton=(act,icon,label,cl='')=>btn(act,ico(icon),'icon '+cl,`title="${label}" aria-label="${label}"`),
audioBtn=()=>iconButton('sound',sound?'sound':'mute',sound?'Mute sound':'Enable sound'),
line='<div class="rule" aria-hidden="true"><i></i></div>',
wordmark=`<div class="brand">${seal(36)}<span>Skywake</span></div>`,
label=(icon,text)=>`<span class="label">${ico(icon,16)}${text}</span>`,
mini=(num,icon,word)=>`<span class="stat" title="${word}">${ico(icon,18)}${num}<span class="sr"> ${word}</span></span>`,
paceName=s=>s.pace?'Turn-based':'Quick play',
desc=s=>`${paceName(s)} · ${fair(s)?'Floor '+(s.floor+1):tales[s.story].name} · ${modes[s.mode].name} · ${s.local?s.party.length+' players':'Solo'} · ${s.phase==='end'?'Ended':fair(s)?'Turn '+s.number:s.moves+' moves'}`,
choice=(op,i,t,b,icon,on,art='')=>pick(op,i,`${art}<span class="row">${ico(icon)}<strong>${t}</strong>${on?ico('check'):''}</span><small>${b}</small>`,'choice'+(on?' active':''),`aria-pressed="${on}"`),
options=(op,arr,val)=>`<div class="switch">${arr.map((t,i)=>pick(op,i,t,i===val?'active':'',`aria-pressed="${i===val}"`)).join('')}</div>`
function home(){
 return `<div class="home">${arrivalArt()}${btn('release','v'+buildVersion+ico('help',15),'releaseBtn','aria-label="Build '+buildVersion+' and changes"')}<div class="corner">${audioBtn()}</div><div class="intro">
 <div class="crest">${svg('0 0 300 102',group(150,51,1,compass(50)+mirror(P('M-42 -9L-148 -24L-129 -11L-44 -4ZM-43 0L-121 -4L-105 5L-43 6ZM-42 10L-96 12L-82 18L-40 15Z','#f6c972'))))}</div>
 <h1>Skywake</h1><div class="subtitle">The seventh voyage</div>
 <div class="mainmenu">${saved?btn('resume',`${ico(saved.result?'help':'compass',24)}<span>${saved.result?'View ending':'Continue'}<small>${desc(saved)}</small></span>${ico('arrow')}`,'gold'):''}
 ${lookout.lesson(1,saved?'Pick <b>The Tidekeeper</b> for practice. I’ll guard your save.':'Ahoy! I’m your lookout. Pick <b>The Tidekeeper</b> for a guided battle.')}
 ${btn('fair',ico('spark',25)+'<span>The Tidekeeper<small>Night fair · Branching story</small></span>'+ico('arrow'),saved?'night':'gold')}
 ${btn('new',ico('compass',23)+'Island voyages'+ico('arrow'))}
 <div class="homeTools">${btn('saves',ico('save',20)+'Saves')}${btn('guide',ico('help',20)+'Field guide')}</div>
 </div><div class="micaTools">${lookout.active?'':lookout.link()}${lookout.toggle()}</div>${storageWarning?'<p role="alert">Browser saves unavailable or unreadable. Use file import and export.</p>':''}
 </div><div class="foot">${ico('people',18)} Solo &amp; local co-op <i></i> 1–4 players</div></div>`
}
function setupHeader(back,name){
 return `<header>${btn(back,ico('back')+'Back','subtle')}${wordmark}<div class="actions">${iconButton('guide','help','Field guide')}${audioBtn()}</div></header><div class="title"><h1>${name}</h1></div>`
}
function newVoyage(){
 if(fair(setup))return tidePoster()
 const s=setup,t=tales[s.story],m=modes[s.mode]
 return `<div class="setup">${setupHeader('home','Chart a voyage')}
 <section><h2>Choose a story</h2><div class="grid3 books">${tales.map((a,i)=>choice('story',i,a.name,a.place,a.icon,s.story===i,`<div class="art a${i}">${beast(i)}</div>`)).join('')}</div>
 <p class="excerpt">${t.intro}</p></section>
 <section><h2>Game mode</h2><div class="grid3">${modes.slice(0,3).map((a,i)=>choice('mode',i,a.name,a.rule,a.icon,s.mode===i)).join('')}</div>
 <p class="excerpt">${m.goal}</p>${btn('fair','Or visit the Night fair '+ico('spark'),'subtle')}</section>
 <div class="timing"><div><h2>Turn style</h2>${options('pace',['Quick play','Turn-based'],s.pace)}</div>
 <p>${s.pace?'Choose End turn to pass the helm or advance the shared battle queue.':'The same queue advances automatically. You still choose every move and attack.'}</p>
 <div class="advance">${btn('recruit','Choose crew'+ico('arrow'),'gold')}</div></div></div>`
}
// Square viewports in native sheet coordinates, in crew ID order.
const portraitWindows=[
 [440,236,288],[1068,240,290],[1645,247,258],[2275,231,330],
 [419,1000,292],[1048,931,282],[1690,942,302],[2262,918,336]
]
function crewPrint(i){
 const [x,y,size]=portraitWindows[i]
 const position=(center,total)=>100*(center-size/2)/(total-size)+'%'
 return `<span aria-hidden="true" class="crewPrint" style="background-size:${268800/size}% auto;background-position:${position(x,2688)} ${position(y,1512)}"></span>`
}
function recruit(){
 const s=setup,guided=lookout.active&&fair(s)
 const names=s.crew.map(i=>crew[i].name).join(', ')
 const compare=btn('compareCrew','Compare all <span>'+s.crew.length+'/4</span>')
 const sail=btn('sail',(fair(s)?'Visit the fair':'Set sail')+ico('arrow'),'gold',s.crew.length<2?'disabled':'')
 const embark=`<div class="advance"><p>${s.crew.length} selected · ${s.crew.length<2?'Choose at least two heroes.':'Select again to remove.'}</p>
 ${guided?sail+compare:compare+sail}</div>`
 return `<div class="setup">${setupHeader('backSetup','Assemble your crew')}
 <div class="crewinfo">${options('local',['Solo','Pass & play'],s.local)}
 <p>${s.local?'2–4 players share one device in selection order.':'Choose 2–4 heroes. You control the crew.'}</p></div>
 ${guided?`<div class="micaCrew">${lookout.lesson(3,s.crew.length<2?'Recruit at least two heroes below to open the fair.':`<b>${names}</b> on deck. ${s.crew.length===4?'Deselect a hero to swap.':'Choose up to four.'} Or visit the fair now.`)}${embark}</div>`:''}
 <div class="ratingKey"><b>Base stats</b> · Guard reduces each hit. Attack odds change with target and position.</div>
 <div class="grid4 roster">${crew.map((h,i)=>{
  const idx=s.crew.indexOf(i),p=combatRoles[i],w=starter(i)
  const r=ratings({classRules:1,rolesRules:rolesRevision,force:0},{id:i,gear:[w,null,null]})
  const line=(name,op)=>`<span><b>${name}</b><span>${r[op]} dmg</span><strong>${r[op+'Hit']}%</strong></span>`
  return pick('crew',i,`<span class="calling">${crewPrint(i)}
   <span><strong>${h.name}</strong><small class="job">${h.job}</small></span>
   <span class="ticket">${idx<0?'+ Recruit':(s.local?'P':'Slot ')+(idx+1)+' '+ico('check',15)}</span></span>
   <span class="defenses"><b>${h.hp} HP</b><span>Foe guard <b>${r.armor}</b></span><span>Trap guard <b>${r.trap}</b></span></span>
   <span class="attacks">${line('Strike','strike')}${line(h.skill,'skill')}${line(elements[elementOf(w)].name,'element')}</span>
   <span class="classNotes"><small><b>${p.name}</b> · ${p.text}</small>
   <small><b>${h.skill}</b> · ${skillText(i,{rolesRules:rolesRevision})}.</small></span>`,'member choice'+(idx<0?'':' active'),`aria-pressed="${idx>=0}"`)
 }).join('')}</div>
 ${guided?'':embark}</div>`
}
function HUD(){
 const s=g
 return `<header>${wordmark}<div class="resources">${deck(s)?`<b class="phoneTurn">${player(s,s.turn)}<span>${hero(s).focus}/3 Focus</span></b>`:""}${s.phase==='battle'?`<span class="shortTurn">Turn ${s.number}</span>`:''}
 ${fair(s)?label('spark','Floor '+(s.floor+1)+'/4'):mini(s.mode===1?`${s.moves}/12`:s.moves,s.mode===1?'storm':'day','moves')}${!fair(s)||s.roomRules?mini(s.coins,'coin','gold'):''}${mini(s.tonics,'flask','tonics')}
 </div><div class="actions">${deck(s)&&!s.pass?btn('commands',s.waiting?'Result':'Actions','phoneAct'):''}${iconButton('pack','gem','Crew gear')}${iconButton('log','help','Voyage log')}${lookout.practice?btn('home','Exit','practiceExit','aria-label="Exit practice"'):btn('saves',ico('save')+'<span>Save</span>','save','aria-label="Save or load"')}${audioBtn()}${iconButton('menu','menu','Game menu')}</div></header>`
}
function turn(s){
 return `<div class="lead">${ico('wing',22)}${s.local?'P'+(s.turn+1)+' · ':'Solo · '}${who(hero(s))}’s turn</div>`
}
function pass(){
 const p=hero(g)
 return `<section class="curtain panel">${label('people','Pass the device to')}<h1>Player ${g.turn+1}</h1>${portrait(p.id)}<h2>${who(p)} · ${crew[p.id].job}</h2><small>${p.focus}/3 Focus</small><p>${g.phase==='research'?'Choose your research upgrade':g.phase==='battle'?`Battle with ${current(g).name} · ${current(g).hp} HP`:fair(g)?floorOf(g).title:'At the helm · '+tileName(g,g.pos)}</p>
 ${line}<p>${g.log[0]}</p>${focusReceipt(g)}${g.dice.length?rolls(g):''}${btn('ready','I’m ready'+ico('arrow'),'gold')}</section>`
}
function bar(hp,total){return `<div class="bar"><div style="width:${hp/total*100}%"></div></div>`}
function ordered(s){
 const order=s.party.map((_,j)=>(s.turn+j)%s.party.length)
 return [...order.filter(i=>alive(s.party[i])),...order.filter(i=>!alive(s.party[i]))]
}
const player=(s,i)=>(s.local?'P'+(i+1)+' ':'')+who(s.party[i])
function party(s){
 return `<section class="queue" aria-label="Turn order"><div class="track">
 <b>Turn ${s.number}</b><span>${paceName(s)}</span><span>${s.local?s.party.length+' players':'Solo'} <span class="byline">· Turn order →</span></span>
 </div><ol class="party" style="--n:${s.party.length}">${ordered(s).map((i,j)=>{
 const h=s.party[i],tag=alive(h)?j===0?'Now':deck(s)?seatName(s.battle.seats[i]):j===1?'Next':'Then':'Down'
 return `<li data-live="hero${i}" data-value="${h.hp}" data-max="${cap(s,h)}" class="mate ${j?'':'current'} ${h.hp?'':'down'}" ${j===0?'aria-current="step"':''}>
 ${portrait(h.id)}<div class="vital"><div class="owner"><b>${player(s,i)}</b><span>${tag}</span></div>
 <small>${h.hp?`<span data-hp="hero${i}">${h.hp}</span><span class="maxhp"> / ${cap(s,h)}</span> HP`:'Down'}</small>${bar(h.hp,cap(s,h))}<div class="focus" role="img" aria-label="${h.focus} of 3 Focus" title="${h.focus} / 3 Focus">${seq(3,k=>`<i class="${k<h.focus?'lit':''}"></i>`)}</div></div></li>`
 }).join('')}</ol></section>`
}
function endControl(){
 return btn('endTurn','End turn'+ico('arrow'),'gold wide advanceTurn')
}
function supplies(){
 const tea=btn('teaPicker',ico('spark',16)+`Tea ×${g.tea}`,'tonic tea',`title="Spark tea · Up to +2 Focus for one hero" ${g.used||!g.party.some(p=>canSip(g,p))?'disabled':''}`)
 const heal=btn('heal',ico('flask',18)+`Tonic ×${g.tonics}`,'tonic',g.used||!g.tonics||g.party.every(p=>p.hp>=cap(g,p))?'disabled':'')
 return `<span class="supplies">${heal}${g.battle?.legacyVersion<4?'':tea}</span>`
}
function mapView(){
 const s=g,i=sel,t=tales[s.story],m=modes[s.mode],here=i===s.pos,adj=near(i,s.pos),locked=i===gate&&!unlocked(s),k=kind(s,i)
 return `<div class="play">
 <div class="chart panel">
 <div class="charthead">${label('chart',t.name)}<span>${m.name}${s.mode===1?' · '+(12-s.moves)+' moves left':''}</span></div>
 <div class="map" ${s.waiting?'inert':''}>${atlas(s,i)}</div>
 <div class="legend"><span><i></i>Reachable</span>${btn('key','Map key','subtle')}${btn('log','Log '+ico('help',16),'subtle')}</div></div>
 <section class="commands panel">
 <div class="objective">${label('spark',`Beacons ${s.marks.length} / ${Math.max(m.need,s.marks.length)}`)}
 <p>${unlocked(s)?`Head east to ${t.place} and defeat ${t.boss}.`:`${s.mode===2?'Hunt':'Secure'} ${m.need-s.marks.length} more beacon${m.need-s.marks.length===1?'':'s'} to unlock ${t.place}.`}</p></div>
  ${s.waiting?`<div class="selected summary" role="status">${label('check','Stop complete')}<h2>${tileName(s,s.pos)}</h2><p>${esc(s.log[0])}</p></div>
 <div class="bottom">${turn(s)}${endControl()}<p>Next at the helm · ${player(s,ordered(s)[1])}</p></div>`:`
 <div class="selected" aria-live="polite">
 ${label(here?'compass':locked?'lock':k==='fight'?'sword':'flag',`${cells[i].ref} · ${here?'Your ship':labels[k]}`)}
 <h2>${tileName(s,i)}</h2><p id="stopInfo">${here?'Choose a neighbouring hex with a gold outline to preview your next stop.':tileInfo(s,i)}</p>
 </div>
 <div class="bottom">
 <div class="row">${turn(s)}${supplies()}</div>
 ${btn('go',here?'Select a hex':!adj?'Out of reach':locked?'Final foe locked':`Sail to ${cells[i].ref} `+ico('arrow'),'gold wide',adj&&!locked?'':'disabled')}
 <small class="latest" role="status">${esc(s.log[0])}</small></div>`}
 </section></div>`
}

function ability(h,op){return op==='guard'?'Block':op==='strike'?'Strike':crew[h.id].skill}
function eventView(){
 let s=g,t=tales[s.story],site=t.sites[sites.indexOf(s.pos)],k=s.phase
 let [title,copy,items]={
   site:[site?.[0],site?.[1],[[site?.[2],'+4 crew max HP · Heal one hero up to 10 HP'],[site?.[3],'+1 party attack · Gain a tonic']]],
   inn:['Sky camp','A cook sets two kettles on the fire. Sleep until dawn or brew Spark tea by the coals?',[
    ['Rest','One hero · Up to 20 HP'],['Brew tea','Heal one hero up to 6 HP · Store 1 Spark tea']]],
   cache:['An abandoned hull','A broken mast snags your rigging. There is room for one crate in the hold.',[
    ['Salvage brass','+6 gold'],['Recover medicine','+2 tonics']]],
   shop:['The outfitter','A merchant in a patchwork balloon offers one trade before the wind changes.',[
    ['Hone blades','+1 party attack',9],['Buy two tonics','Each restores 16 HP',5],['Fit armor','+4 crew max HP · Heal one hero up to 4 HP',7],['Leave','Keep your gold']]]
 }[k]
 return `<section class="event panel">${turn(s)}${seal(70)}${label(k==='site'?'spark':'flag',k==='site'?`Guardian defeated · ${t.noun}`:cells[s.pos].ref)}
 ${k==='site'?`<small>+${s.mode===2?8:4} gold · ${s.marks.length+1} of 3 beacons</small>`:''}<h1>${title}</h1><p>${copy}</p>
 <div class="items">${items.map(([a,b,c],i)=>treatment(s,i)?careButton(i,a,b):pick('take',i,`<span><b>${a}</b><small>${b}</small></span>${c?mini(c,'coin','gold'):ico('arrow')}`,'',c>s.coins?'disabled':'')).join('')}</div>
 ${k==='inn'?btn('leave','Leave camp','subtle'):''}${k==='site'?'<small>Your crew gains the upgrade. The most frequent choice shapes the ending, with ties going to the first option.</small>':''}</section>`
}
function endView(){
 if(onWhale(g)&&g.result==='won')return tideEnding(g)
 if(fair(g)){
  const {title,copy}=fairEnding(g)
  return `<section class="event panel ending">${seal(75)}${label('spark','Moonbell Fair · Floor '+(g.floor+1))}<h1>${title}</h1><p>${copy}</p>${rolls(g)}${btn('home','Main menu','gold')}</section>`
 }
 const s=g,t=tales[s.story],won=s.result==='won',good=s.marks.filter(m=>!m[1]).length>=s.marks.length/2
 return `<section class="event panel ending">${seal(85)}${label(won?'day':'storm',won?'Victory · '+t.name:'Voyage ended')}<h1>${won?good?t.good:t.alt:s.result==='storm'?'Overtaken by night':s.result==='limit'?'Logbook full':'The last descent'}</h1>
 <p>${won?good?t.end:t.other:s.result==='storm'?'The tempest swallowed the route. Next time, reach the final foe by move twelve.':s.result==='limit'?'After 16,000 actions the crew retires.':'The ship drifts into the clouds. Next time, block heavy blows and use tonics to revive fallen allies.'}</p>
 ${line}<p>${modes[s.mode].name} · ${s.moves} moves · ${s.wins} battles won</p>${s.dice.length?rolls(s):''}
 <div class="row">${btn('home','Main menu')}${btn('new','New voyage'+ico('arrow'),'gold')}</div></section>`
}
function turnControl(){
 return (pocket.matches&&app.querySelector('.deckKeys [data-order=endTurn]'))||app.querySelector('.advanceTurn,.relay [data-do=ready]')
}
function draw(focus=''){
 const old=document.activeElement,wasKey=old!==document.body&&old?.matches(':focus-visible')
 document.body.className='p-'+page+(page==='game'?' '+(g.pass&&!deck(g)?'pass':g.phase):'')
 const view=page==='home'?home:page==='new'?newVoyage:page==='crew'?recruit:null
 app.innerHTML=view?view():`<div class="game">${HUD()}${lookout.practice?'<div class="practiceNotice">Practice · Exit returns to your save</div>':!auto?'<div class="warn">Session only · Export a file to keep this voyage.</div>':''}${g.pass&&!deck(g)?pass():g.phase==='end'?endView():party(g)+(g.phase==='map'?mapView():g.phase==='battle'?(deck(g)?bridgePanel(g):battlePanel()):g.phase==='research'?researchPanel(g):g.phase==='loot'?lootView():g.phase==='landing'?landing():g.phase==='room'?roomPanel(g):eventView())}</div>`
 if(g?.pass&&deck(g))for(const el of app.querySelectorAll('.theatre .field,.theatre .foelist'))el.inert=true
 lookout.bind()
 idle()
 if(focus)app.querySelector(focus)?.focus({preventScroll:true})
 else if(wasKey){
   let target=turnControl()||app.querySelector('.gold:enabled,.tile[tabindex="0"],.moves button,.items button:enabled,h1')
   if(target){if(target.tagName==='H1')target.tabIndex=-1;target.focus({preventScroll:true})}
 }
 turnPilot.schedule()
}
pocket.addEventListener('change',()=>{
 if(busy||page!=='game'||!deck(g))return
 // Rotation replaces the stage and its launcher. Keep the planner DOM
 // intact, including a tentative target or unsaved weight edits.
 const planning=modal.open&&modal.classList.contains('planDock')
 if(modal.open&&!planning)closePanel()
 draw()
 if(planning){
  modal.launcher=app.querySelector('[data-do=turnPlan]')
  fitDock()
 }
})
function go(name){if(name!=='game')turnPilot.reset();page=name;draw();window.scrollTo(0,0)}
// Keep native focus containment and Escape. The combat sheet occupies the
// command column or the space below the deck, never the target controls.
function dock(title,body){pop(title,body,page==='game'&&deck(g))}
function fitDock(){
 if(!modal.open||!modal.classList.contains('docked'))return
 const play=app.querySelector('.modern .skirmish')
 if(!play)return
 const theatre=play.querySelector('.theatre'),field=play.querySelector('.field')
 const planning=modal.classList.contains('planDock')
 // Measure the normal layout first, even when rotating out of a split.
 modal.classList.remove('splitPlan')
 theatre.style.removeProperty('--deck-limit')
 const board=theatre.getBoundingClientRect(),bounds=play.getBoundingClientRect()
 const side=bounds.right-board.right>300
 let left=side?board.right+10:bounds.left
 let top=side?Math.max(4,board.top):Math.min(field.getBoundingClientRect().bottom+3,innerHeight-195)
 if(planning){
  const foes=theatre.querySelector('.foelist')
  const bottom=Math.max(field.getBoundingClientRect().bottom,foes.getBoundingClientRect().bottom)
  // Reserve the sticky heading and a row of controls. A split needs
  // room for the formation and a readable, independently scrolling pane.
  const reserve=side?6:180
  if(bottom+reserve<=innerHeight){
   if(!side)top=bottom+3
  }else{
   const split=bounds.width>=410||innerWidth>innerHeight
   modal.classList.toggle('splitPlan',split)
   const stage=field.querySelector('.tableau').viewBox.baseVal
   const room=innerHeight-field.getBoundingClientRect().top-(split?6:reserve)
   theatre.style.setProperty('--deck-limit',Math.max(128,room*stage.width/stage.height)+'px')
   const targets=foes.getBoundingClientRect()
   left=split?targets.left:bounds.left
   top=(split?targets.bottom:field.getBoundingClientRect().bottom)+3
  }
 }
 modal.style.setProperty('--dock-left',left+'px')
 modal.style.setProperty('--dock-top',top+'px')
 modal.style.setProperty('--dock-width',play.getBoundingClientRect().right-left+'px')
 const active=document.activeElement
 if(planning&&modal.contains(active)&&!active.closest('.modalhead')){
  active.scrollIntoView({block:'nearest',inline:'nearest'})
 }
}
window.addEventListener('resize',fitDock)
// All actions uses the live controls. Return them synchronously even if
// a second picker opens in the same click event.
function returnOrders(){
 const tray=modal.querySelector('#orders')
 const play=app.querySelector('.modern .skirmish')
 if(tray&&play&&!play.querySelector('#orders'))play.append(tray)
}
function closePanel(){returnOrders();modal.close()}
modal.addEventListener('cancel',returnOrders)
function showOrders(){
 const tray=app.querySelector('#orders')
 if(!tray)return
 dock('Actions · '+player(g,g.turn),'<div class="modern extended"></div>')
 modal.querySelector('.extended').append(tray)
}
function pop(title,body,docked=false){
 modal.classList.remove('splitPlan')
 modal.classList.toggle('docked',docked)
 turnPilot.pause()
 modal.innerHTML=`<div class="modalhead"><h2 id="modalTitle">${title}</h2>${iconButton('close','cross','Close')}</div>${body}`
 // The dialog owns the keyboard until it closes. Do not advertise
 // bindings for controls on the surface underneath it.
 for(const button of modal.querySelectorAll('button[aria-keyshortcuts]')){
  button.removeAttribute('aria-keyshortcuts')
  button.querySelector('.shortcutKey')?.remove()
 }
 modal.classList.toggle('planDock',docked&&!!modal.querySelector('.turnPlan'))
 if(docked){
  window.scrollTo(0,0)
  // Mobile WebKit may not focus a tapped button by default.
  if(app.contains(document.activeElement))modal.launcher=document.activeElement
 }else modal.launcher=null
 if(!modal.open)modal.showModal()
 if(docked)fitDock()
 modal.scrollTop=0;modal.querySelector('button').focus()
}
function releaseNotes(){
 const current=page==='game'?g:saved
 const rules=s=>[
  s.voyageRules?'voyage rules '+s.voyageRules:'legacy rules',
  s.tempoRules?'initiative '+s.tempoRules:'',
  s.rolesRules?'combat roles '+s.rolesRules:'',
  s.lootRules?'early loot '+s.lootRules:'',
  s.turnPlanRules?'planner '+s.turnPlanRules:''
 ].filter(Boolean).join(' · ')
 const version=s=>'Format '+JSON.parse(pack(s)).version+' · '+rules(s)
 pop('Skywake · '+buildVersion,`<div class="versions">
  <b>New voyages</b><span>Format 15 · voyage rules ${voyageRevision} · initiative ${tempoRevision} · combat roles ${rolesRevision} · early loot ${lootRevision}</span>
  ${current?`<b>${page==='game'?'Playing':'Autosave'}</b><span>${version(current)}</span>`:''}
  ${bookmark?`<b>Bookmark</b><span>${version(bookmark)}</span>`:''}
  </div><h3>What’s new</h3><ul class="releaseList">
   <li>The first two battle victories favor new gear the crew can use. A second copy can still outfit another hero.</li>
   <li>Watch Tao nock an arrow or Una pick out a tune. Each crewmate has a new stance, stride and recovery in 3D and Illustrated.</li>
   <li>At the first fork, choose who keeps the Tidekeeper’s record. Their promise follows you to either ending.</li>
   <li>Eight combat roles, equipment with damage and accuracy tradeoffs, and new enemy attack patterns. Plan turn shows active role bonuses.</li>
   <li>On short screens, Plan turn fits beside the deck. Closing it brings the button back into view. Dismissing a hint keeps focus in the panel.</li>
   <li>Speed can earn one extra turn per round. An enemy Rush locks one berth.</li>
   <li>Check damage and effect resistance in Plan turn and Intel. Format 13 includes optional weights. Saving them on a format 11 voyage upgrades it to 12.</li>
   <li>Press D for all actions. Intel, Plan turn and movement choices leave the deck visible. Pass the device at the Ready bar.</li>
   <li>Use the key labels or tap the toolbar to open crew gear, the log, saves and the game menu.</li>
   <li>Plan turn opens with Mica’s tip. In co-op, Auto stops at handoff and keeps your weights.</li>
  </ul><p>Older crews keep their original rules. Export your voyage before moving the game file.</p>
  ${btn('guide','Field guide · Shortcuts','wide')}`)
}
function help(){
 pop('Field guide',`${lookout.tip('guide','Find keyboard shortcuts, how combat works and how to keep a portable save.')}<div class="micaSettings">${lookout.toggle()}${btn('resetHints','Show all hints again')}</div><p>Choose <b>Replay tutorial</b> on the main menu to sail with Mica. With an autosave, you’ll practise on a separate voyage.</p>${btn('plates',ico('compass')+'Sky bestiary · Four new threats','wide')} <h3>Keyboard shortcuts</h3><dl class="shortcutList">${shortcuts.map(([key,name])=>`<div><dt><kbd>${key}</kbd></dt><dd>${name}</dd></div>`).join('')}</dl>
 <p>Shortcuts work when their control is available. While a dialog is open, use Tab, Enter or Escape.</p>
 <h3>At the helm</h3><p>Choose your story, mode and 2–4 heroes. Solo controls the whole crew. In pass &amp; play, hand the device to the named player before their turn.</p>
 <h3>Turn order</h3><p>Follow the round strip from left to right. The first two standing heroes act together, then heroes and foes share the queue. Downed actors skip their slot. In Turn-based, choose End turn after a stop or primary to advance to the next hero. Quick play advances the same queue automatically. Imported fights keep their original response rules until the next battle. First edition saves load in Quick play. Switch styles in the game menu between actions.</p>
 <h3>Sailing</h3><p>Select a neighbouring gold hex, then Sail. Each move passes the helm after the stop. Visit two beacons (all three in Hunt) and defeat the foe in the east. In Tempest you must enter the final hex by move 12. Battles cost no moves.</p>
 ${btn('key','Map key'+ico('chart'),'wide')}
 <h3>Classes and equipment</h3><p>New crews have individual hit ratings, protection and traits. Crew gear shows base stats, equipment boosts and research for each hero. Foe guard and trap guard reduce each hit of that kind. Worn armor protects against both. Block fatigue bypasses guard.</p>
 <p>Weapon accuracy starts at the hero’s Strike rating, with +2 points for Frost or −2 for Storm. Gear bonuses apply to all three attacks. Coalback, Cloud rook and Reef phantom subtract 0, 6 and 3 points respectively. Bosses subtract another 4. Aim, Rigging and Footwork apply before the 100% cap. Secondary rolls have their own odds.</p>
 <h3>Battle and rolls</h3><p>Tap an enemy or its letter below the stage. A roll of 1–100 succeeds at or below the shown percentage. Rolls show result / threshold, newest first. Each attack reaches any standing foe. Defeat one to cancel its slot. Intel shows upcoming attacks and expected damage.</p>
 <p>Use at most one secondary before your primary. Aim links its target through the following round. A successful Aim grants ${(!g||g.combatRules)?'10 percentage points to hit':'20 percentage points to hit and 2 damage'} on your next attack against it this turn. Riposte uses your secondary (90% to arm). After an attacking primary, survive a damaging enemy hit this round to strike back once. Snip cancels the round trap. A tonic restores up to 16 HP to one hero and uses the secondary in battle.</p>
 <h3>Step &amp; stations</h3><p>Choose Step or a vacant + berth to scout danger before spending your secondary. Each row is one station. Berth 1 is on the left and berth 2 on the right. Helm reduces damage by 2, Rigging adds 10 percentage points to hit, Prow adds 2 damage and Hold reduces trap damage by 4. A letter or ! marks an incoming attack or trap. Claw tracks a berth and station attacks hit both berths. ${(!g||g.combatRules)?'Crosswind pushes on damage. Step away or anchor the threatened hero.':'Squall can push on damage.'}</p><p>Block takes your primary, deals no damage and prevents Riposte. Block protects against the next attacking foe this round. The first Block absorbs 9 per hero, the next 4, then 0. From the third, fatigue costs 3 HP, then 6, then 9 and so on, even if the enemy misses. Only a damaging primary resets the crew’s defense. Block never protects against traps.</p>
 ${focusGuide()}
 <h3>Gear &amp; research</h3><p>Weapon moves cost a primary and 0 Focus. Each skips the next round even on a miss. Cinder Coil can Scorch through round end. On hit, Rimeglass anchors one hero against pushes and reduces hits by 3 this round. Stormwire arcs to a second linked enemy if both are linked. Check Plan turn for damage and effect chances. Link foes with Aim or Arc chain. After your first beacon or fair floor, choose one of two permanent upgrades for each hero for this run.</p><h3>The Tidekeeper</h3><p>In a new Night fair voyage, follow the Lookout or Wreck lane twice before the final choice. Each chart cuts 4 boss HP and adds 2 ward if you quiet the wheel. Both salvages double the starting Focus gift if you light the beacon. Either ending stays open. Find your route in the Voyage log.</p><h3>Night fair and equipment</h3><p>Climb four floors. A trap arms on odd rounds. Its roll comes last unless you disarm it or win. Fallen heroes return with 5 HP on victory. New fair voyages offer a room and supply stall between floors. A carried artifact has one charge and uses the secondary in battle. Each drop opens a comparison with the selected hero’s matching slot. Choose another hero to compare, then equip or stash. Close the window to review the log and reopen it with Compare gear. The diamond opens your gear and shared stash. Equip between encounters. Damage, armor and accuracy bonuses are included in previews.</p>
 <h3>Progress</h3><p>Earn gold, improve your whole crew at outfitters and choose a boon after each beacon. The choices shape the ending. Visited islands offer safe passage. Each reward is available once.</p>
 <h3>Encounter choices</h3><p>In a new Skywake 7 voyage, use Intel to see locked threats. Disrupt costs 1 Focus and your secondary, once per crew per round. It trades 2 damage and access to your Class move for cancelling one special. Center spends the primary to recover up to 2 Focus. A successful Strike without a secondary earns 1 Focus once per hero per fight. Night fair routes grant supplies before battle. Earlier charts or salvage strengthen your chosen approach to the finale.</p>
 <h3>Plan a turn</h3><p>Compare a primary now and after Aim succeeds or misses. Suggest and Auto use your active hero's selection weights. The forecast shows hit chances. Suggest waits for your confirmation. In solo play, Auto repeats on this hero’s turns. In co-op, Auto stops at the next handoff. Your weights stay saved. Use Take control or choose a manual action to stop Auto.</p>
 <h3>Initiative &amp; resistance</h3><p>New crews and foes can compete for one extra turn each round. Speed is the percentage chance at the round start. A + in the queue marks the winner. A gold letter with + marks the locked Rush berth. Step away or defeat its attacker before the extra turn. Plan turn shows outgoing damage and effect odds. Intel shows incoming damage and the chance to Bind or Shove on damage after resistance.</p>
 <h3>Controls &amp; saves</h3><p>Use Tab (Option-Tab on Mac if needed) and Enter, or tap. On the chart, use arrow keys to select a hex. Press Enter to focus Sail. Escape closes a window. The book opens your log and the disk opens saves. Export a file before switching browsers or moving the HTML. New voyages use save format 15. Imported voyages keep their rules and resume with manual control. Sound effects are optional. Motion follows your device setting.</p>`)
}
function mapKey(){
 pop('Map key',`<div class="key">${[['compass','Airship','Your crew · Gold outlines mark reachable islands.'],['spark','Beacon tower','Guardian, then a choice that shapes your ending.'],['lock','Fortress','Final foe in the east. Unlock with beacons.'],['sword','Crossed blades','Optional battle for gold and a tonic.'],['heart','Tent','Heal or train for free.'],['coin','Striped stall','Spend gold on a single upgrade.'],['gem','Chest','Gold or tonics.'],['chart','Forest','Find two gold.'],['flag','Flag','Already visited. Safe to cross again.']].map(([a,b,c])=>`<div>${ico(a)}<span><b>${b}</b><small>${c}</small></span></div>`).join('')}</div>${btn('guide','Field guide','wide')}`)
}
function log(){
 const s=g,t=tales[s.story]
pop('Voyage log',`${lookout.tip('log','Read recent events, roll receipts and the route your crew has taken.')}${ledger(s)}<h3>${fair(s)?floorOf(s).title:t.name}</h3><p>${onWhale(s)?portLine(s):fair(s)?floorOf(s).copy:t.intro}</p><p>${modes[s.mode].goal}</p>
 <p>Turn ${s.number} · ${fair(s)?'Floor '+(s.floor+1):'Beacons '+s.marks.length+' · Gold '+s.coins} · Tonics ${s.tonics} · Spark tea ${s.tea}<br>Attack +${s.force} · Max HP +${s.armor*4}</p>
 <h3>Recent events</h3><ol>${s.log.map(v=>`<li>${esc(v)}</li>`).join('')}</ol>
 <h3>Focus changes</h3>${focusHistory(s)}
 ${s.dice.length?`<h3>Roll / chance · newest first</h3><ol>${s.dice.map(r=>`<li>Turn ${r.turn} · ${rollLine(r)}</li>`).join('')}</ol>`:''}
 <h3>Crew</h3>
 ${s.party.map((h,i)=>`<p><b>${s.local?'P'+(i+1)+' · ':''}${who(h)} · ${crew[h.id].job}</b><br>${crew[h.id].bio} ${crew[h.id].skill} has ${ratings(s,h).skill} base damage. ${s.battle?.legacyVersion?crew[h.id].effect:skillText(h.id,s)}. ${h.path!=null?"Research · "+learned(h).join(" · "):""}</p>`).join('')}
 `)
}
function saves(){
 const active=page==='game'?g:saved
 pop('Saved voyages',`${lookout.tip('save','Export a file before switching devices. Import replaces your current voyage.')}<p>${active?desc(active):'No autosave on this device yet.'}</p>
 <div class="dialoglist">${active?btn('export',ico('export')+'Export save file','gold'):''}${btn('import',ico('load')+'Import save file')}
 ${page==='game'?btn('save',ico('save')+(bookmark?'Replace bookmark':'Save bookmark')):''}
 ${bookmark?btn('load',ico('compass')+`<span>Load bookmark<small>${desc(bookmark)}</small></span>`):''}</div>
 <small>Each action updates one browser autosave. A bookmark keeps a second point. Browser storage can be limited for local files. Export JSON to keep a portable copy.</small>`)
}
function askConfirm(title,copy,act,text){
 pop(title,`<p>${copy}</p><div class="row">${btn('close','Cancel')}${btn(act,text,'gold')}</div>`)
}
function exportSave(){
 const s=page==='game'?g:saved
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([pack(s)],{type:'application/json'}))
 a.href=u;a.download=`Skywake-${modes[s.mode].name}-${s.moves}-${s.actions.length}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)
}
fileInput.addEventListener('change',async()=>{
 const file=fileInput.files[0];fileInput.value=''
 if(!file)return
 try{
  expect(file.size<500000)
  const value=unpack(await file.text())
  pending=value;askConfirm('Import voyage?',desc(value)+'. This replaces the autosave. Your bookmark stays intact.','restore','Import')
 }catch{pending=null;pop('Cannot read save','<p role="alert">This file is damaged or incompatible with Skywake. Your voyage is unchanged.</p>'+btn('saves','Back to saves'))}
})
function start(s,kind){
 turnPilot.reset()
 lookout.launch(kind)
 g=s;recipient=g.turn;sel=g.pos;auto=storeRun();go('game')
 if(g.phase==='loot'&&g.loot.length)compareLoot()
 // Focus before returning control. A deferred callback could steal focus
 // from the first keyboard action after a fast restore.
 else (app.querySelector('[data-do=ready],.timeline [data-do=intent]:enabled,.tile[tabindex="0"]')||app.querySelector('button'))?.focus({preventScroll:true})
 lookout.frameBattle()
 chime([330,440,659],.48)
}
function move(...a){
 if(busy)return
 const op=a[0],before=g.phase,from=g.pos,walker=hero(g).id
 turnPilot.beforeManual(op)
 // Keep the caster before Quick play hands the turn to somebody else.
 const breath=op==='center'?{op,n:g.turn,i:g.battle.target,ok:true,focus:centerGain(g),title:'Center · +'+centerGain(g)+' Focus'}:null
 const key=document.activeElement?.matches(':focus-visible')&&document.activeElement!==document.body
 // Commit before drawing. A reload during a swing restores that action exactly once.
 const watched=g.battle?.line?.filter(v=>v.kind==='foe'&&!v.cancel)||[]
 lookout.beforeAction(op)
 action(g,a);auto=storeRun();sel=g.pos
 if(g.result)chime(g.result==='won'?[392,494,587,784]:[330,294,220],.68)
 else if(g.phase==='battle')chime(before!=='battle'?[220,165,110]:op==='skill'?[294,440,587]:op==='guard'?[392,196]:[165,110],.23)
 else chime([392,523],.31)
 const finishUI=()=>{
  if(g.phase==='loot'&&before!=='loot')recipient=g.turn
  const keep=['step','talent','disrupt','aim','snip','riposte','target','swap','remove','transfer','collect','drink','tea'].includes(op)
  draw()
  if(before==='battle'&&g.phase==='battle'&&!g.pass)markContacts(g.fx)
  // A supply can consume the secondary and change the visible controls.
  const served=pocket.matches&&g.phase==='battle'&&(op==='tea'||op==='drink')
  if(!keep||op==='collect'||served)window.scrollTo(0,0)
  const guiding=lookout.frameBattle()
  if(served&&!key)app.querySelector('.deckKeys')?.scrollIntoView({block:'nearest'})
  if(g.phase==='loot'&&g.loot.length&&(before!=='loot'||op==='collect'))return compareLoot()
  if(g.waiting&&!key)turnControl()?.scrollIntoView({block:'nearest'})
  if(key){
   const el=turnControl()||app.querySelector('.aimpoint[aria-pressed=true]:enabled,.tile[tabindex="0"],.items button:enabled,.gold:enabled')
   if(guiding&&op!=='target')app.querySelector('.micaTarget').focus({preventScroll:true})
   else if(deck(g)){el?.focus({preventScroll:true});window.scrollTo(0,0)}
   else {el?.focus();el?.scrollIntoView({block:'nearest'})}
  }
 }
 if(op==='move'&&!motion.matches)return animateSail(from,g.pos,walker,finishUI)
 if(before==='battle'&&!motion.matches&&(g.fx.length||op==='talent'||breath)){
  const phases=g.fx.length||breath?timelineEffects(g.fx,watched):[setupGesture(g,a[1])]
  if(breath)phases.unshift(breath)
  const board=app.querySelector('.modern .theatre')
  if(board&&pocket.matches){
   if(app.querySelector('.timeline').getBoundingClientRect().top<0)window.scrollTo(0,0)
  }
  else app.querySelector('.field').scrollIntoView({block:'nearest'})
  return animateCompany(phases,finishUI)
 }
 finishUI()
}
function chooseHex(i,key=false){
 const twice=sel===i
 sel=i;draw(key?`.tile[data-i="${i}"]`:'')
 if(key&&twice)app.querySelector('[data-do=go]:enabled')?.focus()
 if(!key&&matchMedia('(max-width: 760px)').matches)app.querySelector('[data-do=go]').scrollIntoView({block:'nearest'})
}
function handle(el,key){
 let op=el.dataset.do,n=Number(el.dataset.i)
 if(busy||!el.isConnected||el.matches(':disabled'))return
 if(lookout.handleGuide(op,el,key))return
 if(op==='commands')el.focus({preventScroll:true})
 if(op==='quick'){
  const control=app.querySelector('#orders [data-do="'+el.dataset.order+'"]')
  if(control)return handle(control,key)
  return
 }
 if(op==='toggleSheet'){
  const open=modal.querySelector('.treasure').classList.toggle('showSheet')
  el.setAttribute('aria-expanded',String(open))
  el.textContent=open?'Compare drop':'Hero stats'
  return
 }
 if(op==='jumpOwner'){
  const section=modal.querySelector('#change'+n)
  section.focus({preventScroll:true})
  section.scrollIntoView({block:'start'})
  return
 }
 if(op==='demo')return previewPlate(n)
 if(op==='recipient'){
  recipient=n
  return compareLoot()
 }
 if(op==='jumpWeights'){
  modal.querySelector('[data-do=editTurnWeights]').focus({preventScroll:true})
  return modal.querySelector('.planAuto').scrollIntoView({block:'start'})
 }
 if(op==='planTarget')return showTurnPlan(n,true)
 if(op==='suggestTurn')return showTurnPlan(n,false,true)
 if(op==='editTurnWeights')return editTurnWeights(n)
 if(op==='saveTurnWeights')return saveTurnWeights(n)
 if(modal.open)closePanel()
 if(!['strike','guard','skill','go','ready','take','drink','sound'].includes(op))chime([523],.095)
 switch(op){
  case 'close':return
  case 'sound':sound=!sound;chime([392,523,659]);return draw('[data-do=sound]')
  case 'home':lookout.leave();return go(op)
  case 'new':lookout.finish();if(fair(setup)){setup.mode=0;setup.crew=[0,1,2]}return go(op)
  case 'fair':setup.mode=3;setup.crew=[4,5,6,7];return go('new')
  case 'backSetup':return go('new')
  case 'commands':return showOrders()
  case 'plates':return fieldPlates()
  case 'intent':el.focus({preventScroll:true});return showIntel()
  case 'chooseStep':return planStep(-1)
  case 'turnPlan':el.focus({preventScroll:true});return showTurnPlan()
  case 'useTurnSuggestion':case 'autoTurn':return turnPilot.begin(n,op==='autoTurn')
  case 'takeTurnControl':turnPilot.stop();return draw('[data-do=turnPlan]')
  case 'artifactPicker':return artifactPicker()
  case 'artifactUse':case 'roomPick':case 'roomResolve':case 'roomBuy':return move(op,n)
  case 'roomBack':return move(op)
  case 'roomLeave':return g.encounterRules?move(op,n):move(op)
  case 'talentPicker':return talentPicker()
  case 'talent':return el.hasAttribute('data-i')?move(op,n):move(op)
  case 'planStep':return planStep(n)
  case 'step':case 'research':return move(op,n)
  case 'study':return confirmStudy(n)
  case 'anchor':return elementPicker()
  case 'element':return el.hasAttribute('data-i')?move(op,n):move(op)
  case 'inspect':inspectIndex=n;packView();return modal.querySelector('[data-do=inspect][aria-pressed=true]').focus()
  case 'stallGear':
   recipient=g.turn
   inspectIndex=Math.max(0,g.bag.lastIndexOf(n))
   return packView()
  case 'pack':inspectIndex=0;if(g.phase!=='loot')recipient=g.turn;return packView()
  case 'owner':recipient=n;packView();return modal.querySelector('[data-do=owner][aria-pressed=true]').focus({preventScroll:true})
  case 'compareLoot':return compareLoot()
  case 'trade':return tradePicker(n)
  case 'previewTrade':return tradePreview(n)
  case 'cancelTrade':return packView()
  case 'confirmTrade':move('transfer',n);return packView()
  case 'swap':case 'remove':move(op,n);return packView()
  case 'chooseCare':return healPicker(n)
  case 'confirmCare':return confirmCare(n)
  case 'target':if(n===g.battle.target)return;return move(op,n)
  case 'collect':case 'enter':case 'care':return move(op,n)
  case 'continue':case 'leave':case 'aim':case 'riposte':case 'snip':return move(op)
  case 'resume':return start(saved,'resume')
  case 'release':return releaseNotes()
  case 'guide':return help()
  case 'key':return mapKey()
  case 'recruit':return go('crew')
  case 'compareCrew':return compareCrew()
  case 'crew':
   if(setup.crew.includes(n))setup.crew=setup.crew.filter(v=>v!==n)
   else if(setup.crew.length>=4)return toast('Crew full. Select a recruited hero to free a slot.')
   else setup.crew.push(n)
   return draw(`[data-do=crew][data-i="${n}"]`)
  case 'pace':case 'mode':case 'story':case 'local':setup[op]=n;return draw(`[data-do=${op}][data-i="${n}"]`)
  case 'sail':
   if(!lookout.active&&saved&&!saved.result)return askConfirm('Start a new voyage?','This replaces the current autosave. Export it first if you want to keep it.','begin','Set sail')
  case 'begin':return start(lootVoyage([setup.story,setup.mode,setup.local,Math.floor(Math.random()*4294967296),...setup.crew],setup.pace),'new')
  case 'hex':return chooseHex(n,key)
  case 'go':return move('move',sel)
  case 'endTurn':case 'ready':case 'strike':case 'guard':case 'skill':case 'disrupt':case 'center':return move(op)
  case 'take':case 'drink':return move(op,n)
  case 'teaPicker':return teaPicker()
  case 'confirmTea':return confirmTea(n)
  case 'tea':return move('tea',n)
  case 'heal':return healPicker(3)
case 'log':return log()
  case 'saves':return saves()
  case 'export':exportSave();return saves()
  case 'import':saves();return fileInput.click()
  case 'save':if(bookmark)return askConfirm('Replace bookmark?',desc(bookmark)+' will be replaced.','write','Replace')
  case 'write':return toast(storeRun('slot')?'Bookmark saved.':'Bookmark kept for this session only. Export to keep it.')
  case 'load':pending=unpack(pack(bookmark));return askConfirm('Load bookmark?',desc(bookmark)+'. This replaces the autosave.','restore','Load')
  case 'restore':return start(pending)
  case 'changePace':return move('pace',1-g.pace)
  case 'graphics':return pop('Battle graphics',`${lookout.tip('graphics','Choose full 3D, lighter 3D or illustrated figures for this device.')}<div class="dialoglist">${['3D · Shadows & effects','3D · Light','Illustrated'].map((name,i)=>pick('viewMode',i,name,Fleet.mode()===['lit','light','flat'][i]?'gold':'')).join('')}</div>
  <p>Light reduces the resolution and particles and uses contact shadows. Without WebGL 2 the deck switches to illustrated figures. Reduced motion follows your device.</p>`)
  case 'viewMode':Fleet.quality(['lit','light','flat'][n]);draw('[data-do=menu]');return
  case 'menu':return pop('Game menu',`${lookout.tip('menu','Change turn style, graphics, sound or hints, or return to the main menu.')}<div class="dialoglist">${btn('close','Resume','gold')}${g.result?'':g.waiting?'<small>End this turn to change turn style.</small>':btn('changePace',g.pace?'Switch to Quick play':'Switch to Turn-based')}${btn('graphics','Battle graphics')}${btn('log','Voyage log')}${btn('guide','Field guide')}${btn('release','What’s new · '+buildVersion)}${lookout.toggle()}${lookout.practice?'':btn('saves','Saved voyages')}${btn('sound',sound?'Mute sound':'Enable sound')}${btn('home',lookout.practice?'Exit practice':'Main menu')}</div><small>${lookout.practice?'Practice leaves your saved voyage untouched.':auto?'Your voyage is autosaved in this browser.':'Session only. Export before closing.'}</small>`)
 }
}
document.addEventListener('click',ev=>{
 if(busy||ev.target.closest('[inert]'))return
 const el=ev.target.closest('[data-do]')
 if(el)handle(el,ev.detail===0)
 else if(ev.target===modal){const r=modal.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)closePanel()}
})
document.addEventListener('keydown',ev=>{
 if(ev.defaultPrevented||ev.isComposing||ev.keyCode===229||
   ev.target.closest?.('input,textarea,select,[role="textbox"],[role="spinbutton"],[role="combobox"],[role="slider"]')||ev.target.isContentEditable)return
 if((ev.key==='Enter'||ev.key===' ')&&(busy||ev.repeat)){ev.preventDefault();return}
 if(busy||modal.open||ev.ctrlKey||ev.altKey||ev.metaKey)return
 const binding=shortcuts.find(([key])=>key===ev.key.toUpperCase())
 if(binding&&!ev.repeat){
  const [shortcut, ,...ops]=binding
  if(shortcut==='?'&&page==='game'){
   ev.preventDefault()
   return help()
  }
  const allowedDuringPass=['menu','pack','log','saves','guide','ready']
  if(page==='game'&&g.pass&&!ops.some(op=>allowedDuringPass.includes(op)))return
  const controls=[...app.querySelectorAll('button[aria-keyshortcuts]:enabled')]
  const control=controls.find(el=>el.getAttribute('aria-keyshortcuts')===shortcut&&
   el.getClientRects().length&&!el.closest('[inert]'))
  if(control){
   ev.preventDefault()
   control.focus({preventScroll:true})
   return handle(control,true)
  }
 }
 if(!ev.target.matches('.tile'))return
 if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();return chooseHex(sel,true)}
 const cell=cells[sel],dir=ev.key
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(dir))return
 ev.preventDefault()
 let r=cell.r+(dir==='ArrowUp'?-1:dir==='ArrowDown'?1:0),c=cell.c+(dir==='ArrowLeft'?-1:dir==='ArrowRight'?1:0)
 if(r!==cell.r)c=Math.min(c,r%2?5:6)
 let i=cells.findIndex(v=>v.r===r&&v.c===c)
 if(i>=0&&i!==sel)chooseHex(i,true)
})
modal.addEventListener('close',()=>{
 if(!modal.open&&modal.launcher?.isConnected){
  const button=modal.launcher
  button.focus({preventScroll:true})
  modal.launcher=null
  if(button.dataset.do==='turnPlan')button.scrollIntoView({block:'nearest',inline:'nearest'})
  else lookout.frameBattle()
 }
 turnPilot.schedule()
})
draw()
