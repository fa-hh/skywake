// The Tidekeeper uses format 11's route ledger. A replay, a new game and a
// reload all build their story from the same three decisions.
const onWhale=s=>fair(s)&&modernVoyage(s)
const keeperIntro='A sky whale ferries the Moonbell Fair from port to port. Tonight the last hour is caught in her clock. Find a way to free her before dawn.'
const waypoints=[
 ['Lantern Pier'],
 ['Mirror Inlet','Sunken Arcade'],
 ['Rocket Observatory','The Fuseyard'],
 ['Pendulum Crown','Beacon Reach']
]
const portStories=[
 ['The ferryman holds a lamp to the water. A wheel turns in the reflection, though the sky above is still.'],
 ['A child traces the wheel’s teeth on a pane of glass. The marks match a notch under your compass.',
  'Under the broken mirrors, a brass frame still holds a spark. You haul it on deck.'],
 ['A signal rocket lights the invisible stairs above the fair. You copy the timing of each step.',
  'The launchers have fallen silent. You strip their copper coils and carry them up the rigging.'],
 ['The hands are locked at one minute to midnight. Slip past the teeth and still the wheel.',
  'There are ships below the cloud line. Lift the beacon into the storm so they can find their way home.']
]
// The first route chooses how the crew carries the fair's missing-person roll.
// Use the original crew roster and the saved route, so the speaker survives
// reloads, turn changes and later choices without another save field.
const rollKeepers=[
 [1,6,0,7,5,2,4,3],
 [3,4,5,2,7,0,6,1]
]
const rollVoices=[
 ['I kept the harbour watch. Put every name in the register.',
  'A harbour bell means someone’s coming. Let’s give them one.'],
 ['Glass remembers what water carries off. Take a rubbing before it dries.',
  'There’s a note still caught inside that bell. I can hear it between waves.'],
 ['Read the names back to me. Then we go. I’ve had a pot boil over for less.',
  'Haul it up. If it can wake my night watch, it can wake a harbour.'],
 ['Wax first, paper second. Otherwise we’ve invented a very expensive smudge.',
  'Leave the crack. A split bell has two notes if you put the clapper right.'],
 ['I can get that sheet through the rigging dry. Keep the hatch open.',
  'The wreck lashings are rotten. Pass me the hook and stand clear.'],
 ['Take the faint names first. The loud ones can wait.',
  'Let it ring once for everyone still out there. One note is enough.'],
 ['I’ll mark where each ship was headed. A name needs a bearing.',
  'Hang it on the lee side. The wind will carry it farther from there.'],
 ['Read me the names in pairs. I’ll have a verse by the next landing.',
  'A bell and a plucked string. That’s enough for a homecoming.']
]
function rollKeeper(s,route){
 return rollKeepers[route].find(id=>s.party.some(h=>h.id===id))
}
function fairRoll(s,ending=false){
 const route=s.routeLedger[0]
 if(route==null)return ''
 const name=crew[rollKeeper(s,route)].name
 const copy=ending
  ? route?`${name} rings the wreck bell at dawn. The families on the quay hear the names answered one by one.`
    : `${name} hands the glass roll to the harbour clerk. By dawn every name has a mark beside it: home.`
  : route?`${name} hangs the wreck bell from the rail. At each landing, families come aboard to call for their missing crews.`
    : `${name} pins the glass roll beside the gangplank. Families add the ships’ last bearings as the fair moves from port to port.`
 return `<p class="receipt" data-fair-roll="${route}"><b>${route?'The wreck bell':'The glass roll'}</b> · ${copy}</p>`
}
const logPort=s=>waypoints[s.floor][s.floor?s.route||0:0]
const portLine=s=>portStories[s.floor][s.floor?s.route||0:0]
function chartTotals(s){
 const [a,b]=[0,1].map(n=>finalePlan(s,n))
 return `<div class="tallies">
  <span>${ico('chart',17)} ${a.support}/2 charts <b>−${a.shell} HP · ${a.ward} ward</b></span>
  <span>${ico('storm',17)} ${b.support}/2 salvage <b>+${b.focus} Focus each</b></span>
 </div>`
}
function tideChart(s){
 const past=[0,...s.routeLedger]
 if(s.finale)past.push(s.finale.route)
 const mark=(n,i)=>group(47+240*i,i===0?94:n?149:39,1,
    C(0,0,29,'#0c2537',past[i]===n?'#ffebae':i===past.length?'#99ece0':'#577583',3)+
    (n===0?compass(22,'#ffecb3'):P('M4 -22L-16 4H-3L-9 22L17 -5H4Z','#ffa85a'))+
    (i===s.floor&&s.phase!=='room'?C(0,0,37,'none','#a6ffed',3):''))
 let track=''
 for(let i=0;i<3;i++)for(const r of i?[0,1]:[0])for(const n of [0,1]){
  const live=past[i]===r,here=live&&past[i+1]===n
  const x=47+240*i,y=i===0?94:r?149:39,Y=n?149:39
  track+=P(`M${x} ${y}C${x+92} ${y} ${x+136} ${Y} ${x+240} ${Y}`,'none',here?'#ffe9a1':live&&past[i+1]==null?'#98c9d7':'#3e5b68',here?6:2.5,here?'':'stroke-dasharray="7 8"')
 }
 return `<div class="keelMap">${svg('-73 0 960 190',track+mark(0,0)+seq(3,i=>mark(0,i+1)+mark(1,i+1))).replace('<svg ','<svg preserveAspectRatio="none" ')}
 <ol>${waypoints.map((stops,i)=>`<li class="${past[i]!=null?'charted':''}">${past[i]!=null?stops[past[i]]:['','Glass','Rockets','Finale'][i]}</li>`).join('')}</ol></div>`
}
function ledger(s){
 if(!onWhale(s))return ''
 return `<h3>The Tidekeeper</h3>${tideChart(s)}${chartTotals(s)}
 <p>Each chart takes 4 HP off Stormheart and adds 2 ward if you quiet the wheel. Both salvages double the beacon charge from 1 to 2 Focus. Focus stops at 3.</p>
 ${s.finale?`<p>Chosen · ${finaleNames[s.finale.route]} · ${preparation(s)}</p>`:''}`
}
function preparation(s){
 const f=s.finale
 if(!f.route)return `${f.support} chart${f.support===1?'':'s'} · ${f.shell} fewer boss HP · ${f.ward} opening ward`
 return `${f.support} salvage route${f.support===1?'':'s'} · Up to +${f.focus} Focus per standing hero`
}
function pathCard(s,n){
 const last=s.floor===3,plan=finalePlan(s,n),risk=n?' +2 total foe HP per hero':''
 const charge=wreckCharge(s,n)
 const names=encounterLineup(s,null,n).map(id=>enemyFamilies[id].name).join(' · ')
 const name=voyageRouteName(s,n)
 const cost=n?'Wreck':'Lookout'
 const keeper=s.floor===1?rollKeeper(s,n):null
 const voice=keeper==null?'':`<small class="laneCrew" data-roll-keeper="${keeper}">
 <b>${n?'Recover the wreck bell':'Copy the glass roll'} · ${crew[keeper].name}</b>
 “${rollVoices[keeper][n]}”</small>`
 const focus=()=>s.party.map(h=>who(h)+' +'+(alive(h)?Math.min(plan.focus,maxFocus-h.focus):0)).join(' · ')
 const help=last?n?`${plan.support}/2 salvages · Up to +${plan.focus} Focus each`:
  `${plan.support}/2 charts · ${plan.shell} fewer HP for Stormheart · ${plan.ward} ward`:
  `Before battle · ${departureGift(s,n).label}${charge?` · Up to +${charge} Focus each`:''}`
 const next=last?n?focus():'Ward reduces the next damaging foe attack.':
   n?s.routeLedger.includes(1)?'Second salvage · Beacon gives up to 2 Focus':s.floor===2?'One salvage · Beacon stays at +1 Focus':'Salvage both routes to double beacon Focus':
   'Chart · −4 boss HP and +2 ward for the wheel'
 return pick('roomLeave',n,
  `<span><b>${ico(n?'storm':'chart',19)} ${name}</b>
  <strong>${help}</strong><small>${next}</small><small class="laneCrew"> ${names}${risk?' ·'+risk:''}</small>${voice}</span>`,
  'pathCard route'+n,`data-lane="${cost}"`)
}
function routesPanel(s){
 return `<div class="fork"><h2>${s.floor===3?'Choose a finale':'Choose a route'}</h2>
  ${s.floor===1?'<p>The ferryman has a list of crews still missing. Copy the roll at Mirror Inlet or recover the Sunken Arcade’s bell to call them home.</p>':''}
  ${tideChart(s)}
  <div class="items">${pathCard(s,0)}${pathCard(s,1)}</div>
  ${btn('log','Voyage log &amp; route effects','subtle')}</div>`
}
function tidePoster(){
 const pace=setup.pace
 return `<div class="setup tideStart">${setupHeader('home','The Tidekeeper')}
 <section class="poster panel">
  ${portPainting(0,0)}
  <div><h2>Moonbell Fair · Four battles</h2><p>${keeperIntro}</p></div>
 </section>
 <div class="timing"><div><h2>Turn style</h2>${options('pace',['Quick play','Turn-based'],pace)}</div>
 ${lookout.lesson(2,pace?'In <b>Turn-based</b>, press End turn after attacking. Choose a crew next.':'<b>Quick play</b> ends your turn after an attack. Pick your crew next.')||`<p>${pace?'Review each roll. End turn advances the queue.':'The queue advances after each primary action.'}</p>`}
 <div class="advance">${btn('recruit','Choose crew'+ico('arrow'),'gold')}</div></div></div>`
}
function tideLanding(s){
 const t=floorOf(s),n=s.route||0
 const gift=s.floor&&s.floor<3?departureGift(s,n):null
 const risk=t.trap+' · '+t.risk+'% for '+t.harm+' damage to '+(t.all?'everyone':'one berth')+' on odd rounds. Snip can disarm it.'
 const departure=s.actions.findLastIndex(([op])=>op==='roomLeave')+1
 const charge=wreckCharge(s,n)?s.focusLog.filter(r=>r.step===departure&&r.source==='Wreck charge').reduce((n,r)=>n+r.delta,0):0
 const arrival=s.floor===3?preparation(s):gift?`Received · ${gift.label}${charge?' · +'+charge+' crew Focus':''}`:''
 const foes=encounterLineup(s,null,n).map(id=>enemyFamilies[id].name).join(' · ')
 return `${s.floor===0?lookout.tip('focus','The diamonds are <b>Focus</b>. Each hero spends 2 for a Class skill. Strike is free.'):''}<section class="panel event arrival dock">
  <div class="banner">${portPainting(s.floor,n)}</div>
  ${label('spark',`${s.floor+1}/4 · ${t.title}`)}
  ${s.floor?`<h1>${logPort(s)}</h1>`:''}
  <p>${portLine(s)}</p>
  ${s.floor===2?fairRoll(s):''}
  ${arrival?`<p class="receipt">${arrival}</p>`:''}
  ${gift?.item!=null&&s.bag.includes(gift.item)?pick('stallGear',gift.item,ico('gem')+'Equip or trade '+gear[gift.item].name,'wide'):''}
  <p class="danger">${risk}</p>
  <div class="incomingCrew">${foes}</div>
  ${s.floor?`<div class="items">${careButton(0,'Rest on deck','Heal one hero up to 15 HP · Store 1 Spark tea')}${pick('enter',1,'<span>Sharpen blades<small>+1 crew damage and 1 tonic</small></span>'+ico('arrow'))}</div>`:pick('enter',0,'Enter the fair'+ico('arrow'),'gold wide')}
 </section>`
}
function tideEnding(s){
 const f=s.finale,{title}=fairEnding(s)
 const phrases=[
  ['The chart holds. Both hands stop without a sound.','The chart gets you through the first gate. The crew catches the second by hand.','With no chart to follow, the crew listens for the pause between heartbeats.'],
  ['Your salvaged frame and copper coils catch the whole storm.','One salvaged part holds. The crew makes the other from the ship’s own rigging.','The crew builds a beacon from the ship’s lantern and a length of anchor chain.']
 ]
 const first=phrases[f.route][2-f.support]
 const coda=f.route?'The lost fleet follows your light home. At dawn the Tidekeeper dives, carrying the fair and a thousand new passengers.':'The stolen hour slips back into the clock. The Tidekeeper rises, and all along the pier the children line up for one more ride.'
 return `<section class="panel ending epilogue">
  ${portPainting(3,f.route,true)}
  <div>${label(f.route?'storm':'compass',finaleNames[f.route])}
  <h1>${title}</h1><p>${first} ${coda}</p>${fairRoll(s,true)}${tideChart(s)}
  <p class="receipt">${preparation(s)}</p>
  <div class="row">${btn('log','Voyage log')}${btn('home','Main menu','gold')}</div></div></section>`
}
