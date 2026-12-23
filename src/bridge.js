// Each stage has its own projection. The eight playable seats and actor indices
// are the same in both. The rig holds its projection through a complete swing.
const pocket=matchMedia('(max-width: 600px)')
const unitInset=[10,0,6,6,10,5,18,8]
const unitTransform=(x,y,k)=>`translate(${x-200*k} ${y-276*k}) scale(${k})`
const sign=(x,y,t,c='#fff1c8',size=20,attrs='')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="${size}" font-weight="700" ${attrs}>${t}</text>`
const threatGlyph=v=>v.kind==='trap'?'!':letters[v.i]
const rectPlate=(x,y,w,h,fill,edge='none',radius=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${edge}" stroke-width="2" rx="${radius}"/>`
function gangway(s,plan){
 const f=s.battle,half=plan.span/2-5,rail=plan.left-plan.span/2
 const {w,h}=plan,horizon=126
 const deckArt=rectPlate(0,0,w,horizon,'#0c182b6b','none',0)+
  rectPlate(0,horizon,w,h-horizon,'#17192af5','none',0)+
  seq(20,j=>{
   const plank=(h-horizon)/20,y=horizon+j*plank
   const joint=w*(.69+(j*7%13)/42)
   return rectPlate(0,y,w,plank-2,['#382c3b','#322938','#3b303e'][j%3],'none',0)+
    P(`M${joint} ${y}v${plank}`,'none','#151626',2)+
    C(joint-8,y+8,2,'#9b795a')+C(joint+8,y+8,2,'#9b795a')
  })+
  P(`M0 ${horizon}H${w}`,'none','#9a6636',7)+
  P(`M0 ${horizon-4}H${w}`,'none','#ffd480',3)
 const rows=stations.map(({shade},i)=>{
  const y=i*plan.pitch
  return rectPlate(rail,y+3,2*plan.span,plan.pitch-6,'#101d32d4','#a07f55',11)+
   seq(6,j=>P(`M${rail+3} ${y+8+j*(plan.pitch-12)/6}h${2*plan.span-6}`,'none','#edc38e2e',2))+
   P(`M${rail+plan.span} ${y+4}v${plan.pitch-8}`,'none',shade+'5c',2)
 }).join('')
 const seats=plan.seats.map(([x,y],q)=>{
  const j=f.seats.indexOf(q),on=j===s.turn,c=on?'#74ffef':'#8faeb8'
  return group(x,y-5,1,E(0,0,half-12,16,on?'#2d8d85a8':'#1a2a3c')+
   `<ellipse rx="${half-12}" ry="14" fill="none" stroke="${c}" stroke-width="${on?4:2}"/>`)
 }).join('')
 return deckArt+rows+seats
}
// A station label applies to both berths across its row. Render above the
// canvas so the same label, warning and hit area survive a context loss.
function stationLabels(plan){
 const half=(plan.left-plan.span/2)/2,small=plan===deckPlans.tall
 return stations.map(({name,shade},i)=>{
  const icon=icons[['guard','compass','sword','lock'][i]]
  const benefit=['−2 dmg','+10 pp','+2 dmg','−4 trap'][i]
  return group(half,(i+.5)*plan.pitch,1,
   rectPlate(5-half,6-plan.pitch/2,2*half-10,plan.pitch-12,'#0c2134',shade+'94',9)+
   P(`M${half-6} -14l11 14 -11 14Z`,shade)+
   group(0,-45,1,C(0,0,35,shade+'15',shade+'55',2)+group(-24,-24,2,P(icon,'none',shade,1.9,'stroke-linecap="round" stroke-linejoin="round"')))+
   sign(0,26,name,shade,small?31:34)+sign(0,66,benefit,'#e0ebee',small?28:29),
   `data-station="${i}"`)
 }).join('')
}
function nameplates(s,plan){
 const f=s.battle,alerts=deckForecast(s),tall=plan===deckPlans.tall,half=plan.span/2-6
 return plan.seats.map(([x,y],q)=>{
  const j=f.seats.indexOf(q),h=s.party[j],on=j===s.turn
  const danger=alerts.filter(a=>a.area.includes(q))
  const c=on?'#91fff3':'#fff0cc',name=h?who(h):'Open',fs=tall?30:31
  const label=tall&&h?`<tspan>${name} </tspan><tspan fill="#ffb38d" font-size="24">♥</tspan><tspan fill="#92f3dc" data-hp="hero${j}">${h.hp}</tspan>`:name+(f.rip[j]?' ↩':'')
  const warnings=danger.map(({v},i)=>{
   const glyph=threatGlyph(v),trap=glyph==='!',bonus=v.extra
   return group(half-21,-28-42*i,1,
    rectPlate(-20,-20,40,40,bonus?'#67420a':trap?'#67225b':'#902b1f',bonus?'#ffe098':trap?'#ffafe7':'#ffc38b',9)+
    sign(0,bonus?9:11,glyph+(bonus?'+':''),'#fff5d5',bonus?26:32),
    `data-warning="${q}" data-glyph="${glyph}"${bonus?' data-extra-mark="rush"':''}`)
  }).join('')
  return group(x,y+6,1,
   rectPlate(-half,0,half*2,42,on?'#104440':'#081c2c',on?c:'#526b78')+
   sign(-half+17,31,columnOf(q)+1,'#ffcd81',fs-2)+
   sign(13,31,label,c,fs,`data-caption="${q}"`)+warnings,`data-plate="${q}"`)
 }).join('')
}
function berthControls(s,plan){
 const f=s.battle
 if(s.waiting||s.used||f.side)return ''
 return openSeats(f).map(q=>{
  const [x]=plan.seats[q],y=(station(q)+.5)*plan.pitch
  const risk=deckForecast(s).filter(a=>a.area.includes(q)).map(a=>a.v.name).join(', ')
  return pick('planStep',q,'','emptySeat',`style="left:${100*x/plan.w}%;top:${100*y/plan.h}%;width:${100*(plan.span-12)/plan.w}%;height:${100*(plan.pitch-10)/plan.h}%" aria-label="Preview Step to ${seatName(q)} · ${risk||'Clear'}"`)
 }).join('')
}
function smoothStep(t,a,b){
 const u=between(t,a,b)
 return u*u*(3-2*u)
}
// Keep each illustrated boot at its last landing until its swing starts.
// Solve the thigh transform from the foot rather than rotating a fixed foot
// through the boards. The inverse scale preserves the shape of the boot.
function soles(parts,knee,step,road,travel=0,scale=1,id=0,shift=0,walking=false){
 const count=road?.beats||0
 for(const i of [-1,1]){
  const hipX=i*12+shift,hipY=-68+knee
  // The pelvis can move between the ankles without dragging the boots.
  let dx=i*[21,12,19,15,20,13,16,18][id]-hipX,dy=-30-hipY,roll=0
  if(road){
   const foot=Fleet.footfall(id,i===1?1:0,count,travel*count,road.length,walking)
   const start=road.delta(foot.from),end=road.delta(foot.to),root=road.delta(travel)
   const pull=1-.94*smoothStep(foot.up,0,9)
   const gap=j=>(start[j]+(end[j]-start[j])*foot.swing-root[j])*pull/scale
   dx+=gap(0)
   dy+=gap(1)-foot.up
   roll=foot.roll*36
  }else dx+=i*step*.25
  const angle=-Math.atan2(dx,dy)*180/Math.PI
  // Nix's low lunge can bring a boot almost level with the hip. Keep
  // the sole at its solved point instead of swinging a minimum-length leg.
  const minimum=road&&id===2&&!walking ? .001 : .4
  const stretch=Math.max(minimum,Math.hypot(dx,dy)/26)
  parts['leg'+i].setAttribute('transform',tr(hipX,hipY,angle)+' scale(1 '+stretch+')')
  parts['boot'+i].setAttribute('transform','translate(0 26) scale(1 '+1/stretch+') rotate('+(roll-angle)+')')
 }
}
function walkFrame(r,o,t){
 const [x,y]=r.plan.seats[o.from],[u,b]=r.plan.seats[o.to],a=r.actors[o.n],k=r.scale
 const v=o.road.progress(t,true,a.id)
 const [dx,dy]=o.road.delta(v),ax=x+dx,ay=y+dy
 a.node.setAttribute('transform',unitTransform(ax-unitInset[a.id],ay,k))
 pose(a.parts,a.id,{road:o.road,travel:v,scale:k,walk:true,back:u<x},r.clock,t)
 const c=jewels[a.id]
 r.fx.innerHTML=seq(9,i=>{
  const [dx,dy]=o.road.delta(i/8)
  return group(x+dx,y+dy,10*wave(t,.09*i,.09*i+.28),E(0,0,1.3,.44,c))
 })+
  group(u,b,wave(t,.64,1),`<ellipse rx="68" ry="25" fill="none" stroke="${c}" stroke-width="5"/>`)
 if(t===1){r.positions[o.n]=r.plan.seats[o.to];a.node.setAttribute('transform',unitTransform(u-unitInset[a.id],b,k))}
}
function elementFrame(r,o,t){
 const {id,parts}=r.actors[o.n],[x,y]=r.positions[o.n],[X,Y]=r.spots[o.i]
 const z=o.element??0,c=['#ff9442','#98faff','#ddb0ff'][z],warm=wave(t,0,.42),pulse=wave(t,.27,.68),hit=recoil(t),strike=wave(t,.18,.88),u=between(t,.26,contact)
 const impact=(i,d)=>{
  const [a,b]=r.spots[i]
  r.monsters[i].setAttribute('transform',tr(24*hit,-11*hit,Math.sin(t*90)*hit*9))
  return flash(a,b+11,c,impactProgress(t),d)
 }
 const bolt=(x1,y1,x2,y2)=>P(`M${x1} ${y1}L${(x1+x2)/2+17} ${(y1+y2)/2-24}l-27 50L${x2} ${y2}`,'none',c,7,`opacity="${pulse}"`)
 let art=''
 if(o.op==='element'){
  const q={y:-18*strike,lean:-22*warm+17*strike,knee:14*warm,arm:54-108*warm-68*strike,elbow:-18-64*warm,wrist:-48-35*warm+40*strike,off:113+62*strike,flow:21*strike,head:0}
  if(o.form)articulate(id,o.form,q,t)
  pose(parts,id,q,r.clock,t)
  art=runes(x+72,y-88,.54*strike,c,t*360)
  const xx=x+72+(X-x-72)*u,yy=y-88+(Y-y+88)*u-(28+Fleet.loft(id,o.form))*4*u*(1-u)
  art+=group(xx,yy,pulse,seq(9,i=>C(-i*8,i%2?7:-7,15-i*1.35,c+'9a'))+compass(31,c)+C(0,0,10,iceD))
  if(z===2)art+=bolt(x+65,y-75,xx,yy)
 }
 if(o.ok){
  if(z===0)art+=seq(9,i=>group(X-82+i*20,Y+48,hit,P(`M-18 17Q-24 -19 0 ${-70-i%3*32}L9 -21L21 -38Q38 -8 16 17Z`,'#ff5534ac')+P('M-11 13L0 -47L9 12Z','#ffd16a')))
  if(z===1){
   const [a,b]=r.positions[o.protect]
   art+=ward(a,b-58,hit,c)+seq(8,i=>group(X,Y,hit,P('M0 -109L-8 -56L0 -26L8 -56Z',c,iceD,2,`transform="rotate(${45*i})"`)))
  }
  if(z===2&&t>=contact)for(const j of o.chain)art+=bolt(X,Y,...r.spots[j])+impact(j,o.arcDamage)
  art+=impact(o.i,o.dmg)
 }
 r.fx.innerHTML=art
}
function animateSail(from,to,id,done){
 const el=app.querySelector('.chart'),ship=el.querySelector('[data-ship]'),a=cells[from],b=cells[to]
 const frameEl=document.createElement('div')
 frameEl.className='crossing'
 frameEl.innerHTML=svg('0 0 640 178',P('M0 148H640V178H0Z','#713f33','#e5b55c',4)+group(106,94,1,compass(64))+sign(96,171,'HELM')+sign(546,171,'GANGWAY')+P('M443 95H587L566 76M587 95L566 114','none','#fae0aa',5)+group(0,0,.64,part('shade',E(0,0,70,10,inkD))+puppet(id)))
 el.append(frameEl)
 const parts=Object.fromEntries([...frameEl.querySelectorAll('[data-part]')].map(e=>[e.dataset.part,e]))
 busy=true;app.setAttribute('aria-busy','true');app.querySelector('.play').inert=true
 const gangway={beats:[6,5,7,8,8,5,6,7][id],length:671,delta:v=>[671*v,0]}
 const t0=performance.now()
 function sailFrame(now){
  const u=clamp((now-t0)/920),v=Fleet.distanceAt(u,id)
  ship.setAttribute('transform',`translate(${-59+(b.x-a.x)*110*v} ${-58+(b.r-a.r)*95*v-17*Math.sin(Math.PI*v)}) scale(.18)`)
  pose(parts,id,{x:-35+671*v,y:-43,travel:v,walk:true,road:gangway},now,u)
  if(u>=1||motion.matches){busy=false;app.removeAttribute('aria-busy');done();return}
  raf=requestAnimationFrame(sailFrame)
 }
 raf=requestAnimationFrame(sailFrame)
}
function intentArea(v){
 if(v.support)return v.protect.map(i=>letters[i]).join(' + ')
 if(v.locked){
  if(v.locked.length===8)return 'All berths'
  if(v.shape==='column')return (columnOf(v.locked[0])?'Right':'Left')+' column'
  if(v.shape==='nextRow'||v.shape==='threeRows'||v.shape==='phase'&&v.locked.length>1)
   return [...new Set(v.locked.map(station))].map(i=>stations[i].name).join(' + ')
  return v.locked.map(seatName).join(' + ')
 }
 return v.all?'All heroes':v.rows?v.rows.map(i=>stations[i].name).join(' + '):v.area?stations[station(v.seat)].name:seatName(v.seat)
}
const beatText=v=>v.extra?' · Extra':v.beat?` · Beat ${v.beat}/${v.beats}`:''
const beatWindow=v=>v.beat===1?'After the first hero. ':v.beat===2?'After the remaining heroes. ':''
const actorText=(s,v)=>v.kind==='hero'?player(s,v.i):v.kind==='trap'?v.name:`${letters[v.i]} · ${s.battle.foes[v.i].name}`
const inLine=s=>s.battle.line.filter((v,j)=>!j||v.kind==='hero'&&alive(s.party[v.i])||v.kind!=='hero'&&!inactive(s.battle,v))
function timeline(s){
 const f=s.battle
 return `${lookout.lesson(4,'<b>Intel</b> shows who’s at risk. Pick a foe, then Strike.')}<div class="timeline" aria-label="Initiative order"><b data-round="R${f.round+1}">Round ${f.round+1}</b><ol>${inLine(s).map((v,j)=>{
  const ally=v.kind==='hero',haz=v.kind==='trap',text=ally?who(s.party[v.i]):haz?'Trap':letters[v.i]
  return `<li class="token ${v.kind}${v.extra?' extraTurn':''}" aria-label="${actorText(s,v)}${v.extra?' · Extra turn':''}" ${!j?'aria-current="step"':''}>${ally?portrait(s.party[v.i].id):haz?ico('storm',17):ico('sword',15)}<span>${text}${v.extra?' +':''}</span></li>`
 }).join('')}</ol>${btn('intent','Intel '+ico('help',16),'subtle',s.pass?'disabled':'')}</div>`
}
// A vacant berth can still be dangerous. Watchkeeper redirects only one live Claw.
function deckForecast(s){
 const f=s.battle
 let escort=f.escort,shield=wardFor(s,f.cover)
 return f.line.filter(v=>v.kind!=='hero').map(v=>{
  const off=inactive(f,v)
  const {list:targets,intercepted}=intentTargets(s,v,escort)
  const safety=shield
  if(!off&&intercepted)escort=null
  if(!off&&damagingFoe(v))shield=0
  const area=off?[]:intercepted?[f.seats[targets[0]]]:berths.filter(q=>threatens(v,q))
  return {v,off,area,targets,intercepted,safety,dst:v.siphon?'Self':intercepted?seatName(area[0]??v.seat):intentArea(v)}
 })
}
function threatLine(s){
 const live=deckForecast(s).filter(a=>!a.off)
 const foe=live.find(a=>a.v.kind==='foe'),trap=live.find(a=>a.v.kind==='trap')
 if(!foe&&!trap)return ''
 return `<div class="threatLine">${foe?`<b>Next · ${letters[foe.v.i]} ${foe.v.name}${beatText(foe.v)} → ${foe.v.siphon?'up to +'+foe.v.heal+' HP':foe.dst}</b>`:''}${trap?`<strong>! Trap · ${trap.v.name} → ${trap.dst}</strong>`:''}</div>`
}
function bonusWatch(s){
 const slot=inLine(s).find(v=>v.extra)
 if(!slot)return ''
 const ally=slot.kind==='hero'
 const info=ally?player(s,slot.i):letters[slot.i]+' Rush → '+seatName(slot.seat)
 return `<div class="bonusWatch" data-extra="${ally?'crew':'rush'}"><b>${slot===s.battle.line[0]?'Extra turn now':'Extra turn'}</b><span>${info}</span></div>`
}
function intentRows(s,detail=false){
 const f=s.battle
 return deckForecast(s).map(({v,off,area,targets,intercepted,safety,dst})=>{
  if(v.siphon)return `<div data-threat="${letters[v.i]}" data-area="" class="forecast siphon ${off?'cancelled':''} foe">
   <b>${letters[v.i]} · Siphon</b><span>${off?'Cancelled':'Heal up to '+v.heal+' HP'}</span>
   ${detail&&!off?'<small>After hero turns. Interrupt with arc damage, a Short fuse hit on this foe, or defeat it.</small>':''}</div>`
  const attrs=(v.cue?` data-enemy-id="${v.enemyId}" data-cue="${v.cue}"`:'')+
   (v.intentId?` data-intent-id="${v.intentId}"`:'')+(v.variant?` data-variant="${v.variant}"`:'')+
   (v.beat?` data-beat="${v.beat}"`:'')
  if(v.support)return `<div data-threat="${letters[v.i]}" data-area=""${attrs} class="forecast ${off?'cancelled':''} foe">
   <b>${letters[v.i]} · ${v.name}${beatText(v)}</b><span>${off?'Cancelled':v.support==='cover'?'−3 to next hit':'−4 to next hit'}</span><em>${off?'':dst}</em>
   ${detail&&!off?`<small>${beatWindow(v)||'After hero turns. '}${combatCues[v.cue].counter}</small>`:''}</div>`
  return `<div data-threat="${threatGlyph(v)}" data-area="${area.join(' ')}"${attrs} class="forecast ${off?'cancelled':''} ${v.kind}"><b>${threatGlyph(v)}<span class="attackName"> · ${v.name}${beatText(v)}</span></b>${off?'<span>Cancelled</span>':`<span class="hitrisk">${v.chance}% · ${v.raw}<span class="damageUnit">${detail&&s.tempoRules?' base dmg':' dmg'}</span></span><em>${intercepted?who(s.party[targets[0]])+' guards · '+dst:dst}${pushes(s,v)?'<span class="pushCue"> ↝</span>':''}</em>`}
  ${detail&&!off?`<small>${beatWindow(v)}${targets.map(j=>incomingText(s,v,j,safety)).join(' · ')||'Clear · Attack will miss unless occupied'}${!s.tempoRules&&pushes(s,v)?' · Push on damage unless anchored':''}${v.channel?' · '+(shapeCounter[v.shape]||(s.tempoRules&&binds(v)?'Leave the marked berths, Block, or interrupt this slot.':combatCues[v.cue].counter)):''}${binds(v)&&s.tempoRules?' A successful Bind affects only the hit berth.':v.bind?' Damage binds this row through the next round.':''}</small>`:''}</div>`
 }).join('')
}
function resistText({type,resistance}){
 return damageLabels[type]+(resistance===0?'':resistance>0?' · '+resistance+'% resistance':' · '+(-resistance)+'% weakness')
}
function effectText({kind,chance,resistance}){
 const adjustment=resistance===0?'':resistance>0?' (−'+resistance+' pp resistance)':' (+'+(-resistance)+' pp weakness)'
 return statusLabels[kind]+' '+chance+'%'+adjustment
}
function incomingText(s,v,j,safety){
 const f=s.battle,p=s.party[j]
 const harm=projectedHarm(s,v,j,f.seats[j],safety)
 const impact=incomingDamage(s,v,j),effect=incomingEffect(s,v,j,harm)
 const anchored=pushes(s,v)&&(f.anchor[j]||f.windward?.[j])
 const modifiers=impact.type?' ('+resistText(impact)+')':''
 return who(p)+' −'+harm+modifiers+(effect?' · '+effectText(effect)+' on damage':anchored?' · Push prevented':'')
}
function initiativeText(s){
 if(!s.tempoRules)return ''
 const extra=inLine(s).find(v=>v.extra)
 const odds=tempoCandidates(s).map(v=>actorText(s,v)+' '+v.chance+'%')
 return `<p><b>Initiative</b> · One extra turn at most each round. ${extra?actorText(s,extra)+' has the queued extra turn. ':''}
 Odds at round start by speed · ${odds.join(' · ')}</p>`
}
function showIntel(){
 const s=g,f=s.battle
 dock('Round '+(f.round+1)+' · Intent',`${lookout.tip('intel','A <b>forecast</b> shows a foe’s next move and target. Letters mark foes. <b>!</b> marks a trap.')}<p>${inLine(s).map(v=>actorText(s,v)).join(' → ')}</p>
 ${initiativeText(s)}<div class="detailRisk">${intentRows(s,true)}</div>
 ${f.foes.filter(e=>alive(e)&&e.enemyId==='stormheart').map(e=>`<p><b>${stormPhases[stormPhase(e)]}</b> · ${stormDefenses[stormPhase(e)]} The marked berths stay locked for this round.</p>`).join('')}
 ${f.foes.some(v=>alive(v)&&v.plate)?'<p><b>Coalback plate</b> · First direct hit loses 3 each round. Bypass it from Prow or with Flux or Quarry.</p>':''}
 <p>Damage above assumes the crew stays put. Row attacks hit both berths. ${modernVoyage(s)?'Disrupt spends 1 Focus and your secondary, once per crew per round. It cancels the selected foe’s next special, costs 2 primary damage and rules out the Class move this turn.':s.encounterRules?'Disrupt spends 1 Focus and your primary to cancel the selected foe’s next special. The announced attack stays locked until it resolves.':s.combatRules?`Crosswind pushes on damage. Step outside the station or protect an ally with Rimeglass${s.artifact===0?' or your Windward Seal':''}.`:'Squall pushes wounded heroes to a vacant spot.'} ${usesSequences(s)?'A staggered attack has two separate slots. Block absorbs damage from the next damaging slot. Disrupt cancels only one beat. ':''}Traps resolve last on odd rounds.</p>
 ${s.party.map((h,i)=>`<p><b>${player(s,i)} · ${seatName(f.seats[i])}</b><br>${h.hp}/${cap(s,h)} HP · ${h.focus}/3 Focus · ${stations[station(f.seats[i])].perk}${f.anchor[i]?' · Anchored':f.windward?.[i]?' · Windward Seal':''}${f.rip[i]?' · Riposte armed':''}<br>Foe guard ${ratings(s,h).armor} · Trap guard ${ratings(s,h).trap}<br>${classNote(s,h)}<br>${studyNote(h)}</p>`).join('')}
 ${btn('guide','Field guide','wide')}`)
}
function stepInfo(s,q){
 // Preview the same deterministic Step as combat, including Wire cutters,
 // Lifeline and Watchkeeper. Never spend the secondary or roll an intent.
 const f=structuredClone(s.battle)
 const preview={...s,battle:f,party:s.party.map(h=>({...h})),log:[],fx:[]}
 onStep(preview,q)
 const threats=[]
 for(const {v,off,targets,safety,intercepted} of deckForecast(preview)){
  if(off||!targets.includes(s.turn))continue
  const harm=projectedHarm(preview,v,s.turn,q,safety)
  const effect=incomingEffect(preview,v,s.turn,harm)
  threats.push(`${threatGlyph(v)} ${v.name} ${v.chance}% · ${harm}&nbsp;dmg${effect?' · '+effectText(effect)+' on damage':''}${intercepted?' (guard)':''}`)
 }
 const effect=f.cut&&!s.battle.cut?'Trap disarmed':preview.fx.length>1?`Tow ${who(s.party[preview.fx[1].n])} to ${seatName(paired(q))}`:''
 const risk=threats.map(text=>`<small class="dangerText">${text}</small>`).join('')
 return `<strong>${seatName(q)}</strong><small>${stations[station(q)].perk}${boundRow(f,q)?' · Bound −2 damage':''}</small>${risk||'<small class="safeText">Clear</small>'}${effect?`<small class="safeText">${effect}</small>`:''}`
}
function planStep(q){
 const h=hero(g),f=g.battle,here=f.seats[g.turn],to=openSeats(f)
 const places=berths.map(v=>{
  if(to.includes(v))return pick('planStep',v,stepInfo(g,v),q===v?'chosen':'',`aria-pressed="${q===v}"`)
  const j=f.seats.indexOf(v)
  return `<div class="occupied"><b>${seatName(v)}</b><small>${who(g.party[j])}${v===here?' · Here':''}</small></div>`
 }).join('')
 dock('Step · '+who(h),`${to.includes(q)?'':lookout.tip('step','A berth is one spot on deck. Preview a move for free before spending your secondary action.')}<p>From ${seatName(here)} · One secondary. Assumes no further moves.</p>${threatLine(g)}
 <div class="places">${places}</div>
 ${to.includes(q)?pick('step',q,'Step to '+seatName(q)+ico('arrow'),'gold wide confirmStep'):''}
 ${h.path===0?`<p>Research · ${learned(h).join(' · ')}</p>`:''}`)
 if(to.includes(q))modal.querySelector('[data-do=step]').focus()
}
function elementPicker(){
 const s=g,f=s.battle,d=deckPreview(s,'element')
 dock('Gear · Rimeglass',`<p>Hit ${current(s).name} for ${d.dmg} at ${d.chance}%. On hit, the chosen hero resists pushes and blocks 3 per hit until round end. Costs one primary, 0 Focus. Skips next round.</p>
 <div class="dialoglist">${s.party.map((p,j)=>pick('element',j,portrait(p.id)+`<span>${player(s,j)} · ${seatName(f.seats[j])}<small>${risksAt(f,f.seats[j]).map(v=>v.name).join(' · ')||'No forecast hit'}</small></span>`,'heal',alive(p)?'':'disabled')).join('')}</div>`)
}
function skillText(id,s){
 if(s?.rolesRules&&id===4)return 'Interrupt the targeted special or cancel the next foe, and disarm the trap'
 return ({0:'Shield the crew from the next enemy slot',4:'Cancel the next foe and the round trap',5:'Link all foes and deal 5 to the others'})[id]||crew[id].effect
}
function talentPicker(){
 const s=g,d=talent(s)
 const items=d.pick==='berth'?openSeats(s.battle).map(q=>{
  const risks=risksAt(s.battle,q).map(v=>v.name).join(' · ')
  return pick('talent',q,`<b>${seatName(q)}</b><small>${risks||'Clear'}${boundRow(s.battle,q)?' · Bound −2 damage':''}</small>`)
 }):s.party.map((p,i)=>pick('talent',i,`${player(s,i)} · ${p.focus}/3 Focus`,'',allyCanReceive(s,i)?'':'disabled'))
 dock(d.name,`${threatLine(s)}<p>${d.copy}</p><div class="items">${items.join('')}</div>`)
}
function foeTags(s,e){
 const f=s.battle
 return [e.plate?'Plate':'',e.fortified?'Cover −3':'',e.decoy?'Decoy −4':'',
  e.enemyId==='stormheart'?stormPhases[stormPhase(e)]:'',
  e.mark?'Flux ×'+e.mark:'',e.quarry?'Quarry ×'+e.quarry:'',linked(f,e)?'Linked':'',e.burn?'Scorch':'',
  e.sight?.until>=f.round?'Foretold':'',e.pin?.until>=f.round?'Pinned':''].filter(Boolean).join(' · ')
}
function otherOrders(s){
 const f=s.battle
 if(s.waiting)return 'Result'
 return !s.used&&!f.side&&s.encounterRules&&channelSlot(f,f.target)?'Disrupt &amp; more':'More moves'
}
function actionOrders(s){
 const f=s.battle,h=hero(s),id=h.id,d=crew[id],i=f.target,v=current(s),q=f.seats[s.turn],aff=affinity(h),m=elements[aff]
 const a=deckPreview(s,'guard')
 const armed=f.side,spent=armed||s.used
 const order=(op,title,icon,copy,lock=false,extra='')=>{
  const view=deckPreview(s,op)
  if(view.impact&&!lock){
   // The old fixed Scorch and arc descriptions would contradict the forecast.
   if(op==='element'&&aff!==1||op==='skill'&&[3,5,6].includes(id)){
    copy=op==='element'&&aff===2&&!view.arcs.length?'Link two via Aim to arc':''
   }
   const status=view.status
   copy=[resistText(view.impact),copy,status?effectText(status)+' on hit'+(status.damage?' · '+status.damage+' at round end':''):'',
    ...view.arcs.map(a=>'Arc '+a.damage+' to '+letters[a.target])].filter(Boolean).join(' · ')
  }
  if(view.role&&!lock)copy+=(copy?' · ':'')+view.role
  return btn(op==='element'&&aff===1?'anchor':op,`${ico(icon,22)}<span>${title}<small>${op==='guard'?copy:`${view.dmg} dmg<span class="moveCopy"> · ${copy}</span>`}</small></span><b>${view.chance}%</b>`,'order '+op+' '+extra,lock?'disabled':'')
 }
 const limit=!gearReady(s)
 const arc=linkedOther(f)
 const rules=aff===2?arc>=0?`Arc +${trained(h,5,1)?12:6} to ${letters[arc]}`:'Link two via Aim to arc':m?.desc
 const next=inLine(s)[1]
 const w=s.waiting
 const currentSeat=`${seatName(q)} · ${stations[station(q)].perk}`
 const branch=learned(h)
 const note=armed?armed.op==='step'?'Stepped to '+seatName(q):armed.op==='talent'?talent(s).name:armed.op==='disrupt'?'Disrupt · −2 damage · Class and Center unavailable':!armed.ok?'Miss':armed.op==='aim'?`${aimText(s)} · ${letters[armed.aim]}`:armed.op==='snip'?'Trap disarmed':'Riposte ready unless you Block':f.artifactUsed|| (f.teaTurn===s.number?`Tea · ${focusText(s.focusLog.find(v=>v.source==='Spark tea'))}`:'Tonic used')
 const special=s.encounterRules?channelSlot(f,i):null
 const skillNote=f.side?.op==='disrupt'?'Unavailable after Disrupt':id===4&&siphonSlot(f,i)?'Interrupt this Siphon and disarm the trap':skillText(id,s)
 const strikeNote=steadyStrike(s)?'+1 Focus on hit · Once per fight':bonus(h,'finisher')?'+1 Focus on kill':'0 Focus'
 return `<section class="desk panel" id="orders">
 <div class="pilot"><div>${turn(s)}<small>${d.job} · ${h.focus}/3 Focus</small></div>${spent||w?btn('pack',ico('gem',17)+'Gear','subtle'):supplies()}</div>
 <div class="deskTools">${pocket.matches?'':turnPlanButton(s)}${btn('commands',otherOrders(s),'subtle')}</div>
 <div class="stationline">${ico('compass',16)} ${currentSeat}${boundRow(f,q)?' · Bound −2 damage':''}${f.anchor[s.turn]?' · Anchor':f.windward?.[s.turn]?' · Windward Seal':''}</div>
 ${w?`<div class="pause" role="status">${label('check',w.source+' · Primary spent')}<h2>${w.title}</h2><p>${['guard','disrupt','center'].includes(w.op)?esc(s.log[0]):w.ok?`${letters[i]} · ${v.name} took ${w.dmg} damage.`:'Missed.'}</p>
 ${focusReceipt(s)}${endControl()}<small>${next?`Next · ${actorText(s,next)}`:'Start the next round'}</small></div>`:`
 <div class="optionalMoves"><div class="step"><b>Secondary</b><span>${spent?'Spent':'Optional · Choose one'}</span></div>
 ${spent?`<div class="spent" role="status">${note}</div>`:`<div class="tactics">
 ${btn('chooseStep','Step<small>Move</small>','walkChoice')}
 ${modernVoyage(s)&&special?btn('disrupt','Disrupt<small>'+ (f.disrupted?'Crew interrupt spent this round':'1 Focus + secondary · Cancel '+special.name+beatText(special)+' · −2 damage · No Class or Center')+'</small>','disrupt',mayDisrupt(s)?'':'disabled'):''}
 ${s.encounterRules?btn(talent(s).pick?'talentPicker':'talent','<span>'+talent(s).name+'</span><small>'+talent(s).copy+'</small>','talent',mayTalent(s)?'':'disabled'):''}
 ${s.artifact==null?'':btn('artifactPicker',artifacts[s.artifact].name+'<small>1 charge</small>','',s.party.some((_,i)=>artifactTarget(s,i))?'':'disabled')}
 ${sideOptions(s).filter(o=>o.op!=='snip'||trapLive(f)).map(o=>btn(o.op,`${o.name} ${o.chance}%<small>${o.op==='aim'?aimText(s):o.op==='riposte'?`Return ${5+bonus(h,'rip')} once`:'Cut trap'}</small>`)).join('')}</div>`}</div>
 <div class="coreMoves"><div class="step"><b>Primary</b><span class="lockon" aria-live="polite">Target ${letters[i]} · ${v.name}</span></div>
 <div class="primaries">${order('strike','Strike','sword',strikeNote)}${order('guard','Block','guard',a.strain?`Lose ${a.strain} HP`:`Stop ${a.ward} damage`)}
 ${modernVoyage(s)?btn('center','Center<small>'+ (f.side?.op==='disrupt'?'Unavailable after Disrupt':centerGain(s)?'+'+centerGain(s)+' Focus · Spend primary · No damage':'Focus full')+'</small>','order center',mayCenter(s)?'':'disabled'):''}
 ${special&&!modernVoyage(s)?btn('disrupt','Disrupt<small>1 Focus · Cancel '+special.name+'</small>','order disrupt',mayDisrupt(s)?'':'disabled'):''}
 ${order('skill',d.skill+' · 2 Focus','spark',skillNote,!maySkill(s))}
 ${m?order('element',m.name+' · 0 Focus','storm',limit?(f.side?.talent===5?'Ground link used':'Cooling · Ready next round'):rules,limit,'element'+aff):''}
 </div></div>`}
 <div class="notes">
 <small>${classNote(s,h)}</small>
 ${pairReadout(s).map(note=>`<small>${note}</small>`).join('')}
 ${v.plate?'<small>Coalback plate · First direct hit loses 3. Attack from Prow or apply Flux or Quarry first.</small>':''}
 ${v.fortified?'<small>Cover · Attack from Prow or apply Flux or Quarry to bypass it.</small>':''}
 ${v.decoy?'<small>Decoy · Link, Quarry or arc damage reveals it.</small>':''}
 ${f.escort?`<small>Research · ${who(s.party[f.escort.guard])} guards ${who(s.party[f.escort.ally])} against the next Claw.</small>`:""}
 ${v.boss?`<small class="bossnote">${v.enemyId?`Stormheart · ${stormPhases[stormPhase(v)]}. ${stormDefenses[stormPhase(v)]} The next round gets the new attack.`:traits[v.type].replace("Squall",s.combatRules?"Crosswind":"Squall").replace("turns","rounds").replace("to all","at its station")}</small>`:''}
 ${branch?`<small class="researchNote">Research · <b>${branch[0]}</b> · ${branch[1]}</small>`:''}
 ${f.rip.some(Boolean)||wardFor(s,f.cover)?`<small>Ward ${f.cover===100?'all':wardFor(s,f.cover)} · Riposte ${f.rip.map((r,j)=>r?who(s.party[j]):'').filter(Boolean).join(', ')||'—'}</small>`:''}
 <small>Gear skips the next round. Riposte returns one damaging foe hit this round. Block cancels it. Repeated blocks weaken 9 → 4 → 0, then cost HP. Hit to reset.</small>
 </div></section>`
}
// Small-screen shortcuts dispatch the existing desk commands. Keep a single
// source for eligibility, targeting, rolls and all save-affecting actions.
function deckShortcuts(s){
 const f=s.battle,h=hero(s),gear=affinity(h)
 const key=(op,name,hint,extra='',off=false)=>btn('quick',name+'<small>'+hint+'</small>',extra,
   'data-order="'+op+'" '+(off?'disabled':''))
 const hit=op=>{
  const {dmg,chance}=deckPreview(s,op)
  return s.rolesRules?dmg+'d · '+chance+'%':dmg+' dmg'
 }
 const block=deckPreview(s,'guard')
 const w=s.waiting
 const outcome=w?(w.op==='guard'||w.op==='center'||w.op==='disrupt'?w.title:w.ok?w.dmg+' damage':'Miss'):''
 const row=w?`<span class="settled">${outcome}</span>`+btn('quick','End turn '+ico('arrow',17),'gold','data-order="endTurn"'):
   (s.used||f.side?'':key('chooseStep','Step','Move','sideKey')+
    key('aim','Aim',sideOptions(s).find(v=>v.op==='aim').chance+'%','sideKey'))+
   key('strike','Strike',hit('strike'),'gold')+
   key('guard','Block',block.strain?'−'+block.strain+' HP':'Stop '+block.ward)+
   key('skill','Class',s.rolesRules&&maySkill(s)?hit('skill'):'2 Focus','',!maySkill(s))+
   (gear==null?'':key(gear===1?'anchor':'element','Gear',!gearReady(s)?'Wait':hit('element'),'',!gearReady(s)))
 return '<div class="deckKeys" role="group" aria-label="Battle shortcuts">'+row+'</div>'
}
function relayBar(s){
 return `<section class="curtain relay" aria-label="Player handoff">${portrait(hero(s).id)}<div><small>Pass to Player ${s.turn+1}</small><b>${who(hero(s))} · ${hero(s).focus}/3 Focus</b></div>${btn('ready','Ready '+ico('arrow',16),'gold')}</section>`
}
function bridgePanel(s){
 const f=s.battle
 const titles=fair(s)?`Floor ${s.floor+1} · ${floorOf(s).title}`:s.pos===gate?'Final battle':sites.includes(s.pos)?'Beacon guardians':'Deck ambush'
 const targets=f.foes.map((v,i)=>pick('target',i,`<span class="foeid"><b>${v.name}</b><span><i>${letters[i]}</i><span data-hp="foe${i}">${alive(v)?v.hp+' HP':'Down'}</span></span></span>${bar(v.hp,v.max)}
 ${alive(v)&&foeTags(s,v)?`<small>${foeTags(s,v)}</small>`:''}`,'victim'+(i===f.target?' chosen':''),`data-live="foe${i}" data-value="${v.hp}" data-max="${v.max}" ${v.enemyId?`data-enemy-id="${v.enemyId}"`:''} aria-pressed="${i===f.target}" ${s.waiting||!alive(v)?'disabled':''}`)).join('')
 return `<div class="modern">${timeline(s)}
 <div class="play skirmish"><section class="panel theatre">
 <div class="capline">${label('flag',titles)}<span data-style="${paceName(s)}">Turn ${s.number} · ${paceName(s)}</span></div>
 ${threatLine(s)}${bonusWatch(s)}${battlefield(s)}<div class="foelist">${targets}</div>
 ${s.waiting||s.pass?'':`<div class="odds" aria-live="polite"><b>${letters[f.target]} · ${current(s).name}</b><span>Strike ${deckPreview(s,'strike').chance}% · Class ${deckPreview(s,'skill').chance}%${affinity(hero(s))!=null?' · Gear '+deckPreview(s,'element').chance+'%':''}</span></div>`}
 ${s.pass?(pocket.matches?relayBar(s):''):deckShortcuts(s)}
 ${pocket.matches&&!s.pass?turnPlanButton(s):''}
 <div class="predictions">${intentRows(s)}</div>
 ${rolls(s)}</section>${s.pass?(pocket.matches?'':relayBar(s)):actionOrders(s)}</div></div>`
}
function researchPanel(s){
 const p=hero(s)
 return `<section class="event panel studies">${label('spark',`Camp research · ${s.party.filter(h=>h.path!==null).length+1} of ${s.party.length}`)}
 ${portrait(p.id)}<h1>${player(s,s.turn)} · ${crew[p.id].job}</h1>
 <p>Choose one upgrade for this voyage. Everyone in the crew earns a choice, whoever landed the final hit.</p>
 ${lookout.tip('study','Try either option to preview it. You only commit when you confirm.')}
 <div class="items">${drills[p.id].map(([title,desc],i)=>pick('study',i,`${ico(i?'spark':'wing',28)}<span><strong>${title}</strong><small>${desc}</small></span>`)).join('')}</div></section>`
}
function confirmStudy(n){
 const h=hero(g),[name,desc]=drills[h.id][n]
 pop('Learn '+name+'?',`<p>${who(h)} · ${desc} This choice lasts the rest of the voyage.</p><div class="row">${btn('close','Back')}${pick('research',n,'Learn upgrade','gold')}</div>`)
}
