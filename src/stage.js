function midway(z){
 const ink='#11162f',pink=['#d54d78','#3da7bc','#ee6945','#9965d9'][z],warm='#fcb667',light='#fff2bf',rand=rng(616+z)
 const glow=(x,y,r)=>C(x,y,r*3.5,'#ffb6581a')+C(x,y,r*1.6,'#ffba3a55')+C(x,y,r,light)
 const tent=(x,y,k)=>group(x,y,k,P('M-87 150V35L0 -47L87 35V150Z',ink)+P('M-96 35Q-20 1 0 -49Q20 1 96 35Z',pink,ink,3)+mirror(P('M-63 35L0 -47L-27 35Z','#ffd29d')+P('M-84 37L-44 37L-73 145H-84Z',pink))+P('M0 -46V-84L42 -78L0 -61Z',warm,ink,3)+glow(0,-46,5)+seq(11,i=>glow(-85+i*17,37,2.7)))
 const wheel=group(462,151,1,P('M-59 132L0 0L60 132','none',ink,13)+C(0,0,124,'#4c316166',ink,9)+C(0,0,120,'none',warm,2)+C(0,0,99,'none',warm,2)+seq(16,i=>`<g transform="rotate(${22.5*i})">${P('M0 -122L-32 0L0 119L32 0Z','none','#ffb68680',1.8)}${glow(0,-124,4)}${glow(0,-100,2)}${i%2?'':group(0,-124,1,`<g transform="rotate(${-22.5*i})">${P('M-15 2L0 -10L15 2L10 19H-10Z',pink,ink,2)}${P('M-9 4H9V12H-9Z',light)}</g>`)}</g>`)+C(0,0,51,ink,warm,3)+compass(51,warm)+glow(0,0,8))
const motif=[
 seq(6,i=>group(126+i*133,i%2?54:69,.95,P('M0 -90V39','none',ink,2)+P('M-16 -21H16L22 0L16 21H-16L-22 0Z','#f66749',ink,3)+P('M-9 -21H9L12 0L9 21H-9L-12 0Z',warm)+glow(0,0,6)+P('M-17 -23H17M-17 23H17','none',ink,6))),
 seq(9,i=>group(16+i*110,144-Math.sin(i*.88)*28,1,P('M-41 96V-30L0 -94L41 -30V96Z','#365885',ink,5)+P('M-33 86V-30L0 -81L33 -30V86Z','#7abccd',light,2)+P('M-30 -30L0 -79L29 -30L-30 47ZM30 89H-24L30 21Z','#4a6395')+P('M-30 60L30 -21V-9L-30 76Z','#d4fff9'))),
 seq(5,i=>group([89,278,451,634,841][i],[62,102,67,81,56][i],i%2?.56:.91,seq(20,j=>`<g transform="rotate(${18*j})">${P(`M0 -13Q-9 -52 0 ${j%2?-58:-82}Q-5 -44 0 -13Z`,j%2?light:warm)}${C(0,j%2?-61:-89,2.4,light)}</g>`)+glow(0,0,5))),
 group(435,135,1,C(0,0,117,ink,warm,5)+C(0,0,109,'#392560',light,2)+seq(12,i=>`<g transform="rotate(${i*30})">${P('M0 -104V-86','none',light,6)}${C(0,-77,3,pink)}</g>`)+P('M0 0L-9 -88M0 0L-50 -43','none',warm,7)+C(0,0,9,light))
 ]
 let canvas=`<defs>${grad('violet','0b1037 372961 '+pink.slice(1)+' ffa968')}${grad('boards','532e59 28234b 141a35')}</defs>`+
 P('M0 0H920V420H0Z',url('violet'))+seq(140,i=>C(rand(920),rand(174),rand(3)*.65+.5,i%2?light:'#eca2fe'))+
 C(253,102,97,'#ffdda817')+C(253,102,76,'#ffdaa832')+C(253,102,62,light)+
 seq(30,i=>E(rand(920),80+rand(105),rand(83),1+rand(4),'#ffb3cb50'))+
 seq(31,i=>{let h=130+rand(85);return group(i*31,h,1,P('M-25 170V0L0 -28L25 0V170Z','#322349')+C(0,5,4,warm))})+(z===3?motif[z]:wheel+motif[z])+
 tent(10,122,1.52)+tent(211,162,1.06)+tent(316,201,.7)+tent(650,179,1.3)+tent(876,112,1.65)+
 seq(2,j=>`<g transform="${j?'translate(920) scale(-1 1)':''}">${P('M0 0Q176 111 364 -10','none',ink,4)}${seq(21,i=>{let u=i/20,x=352*u,y=222*u*(1-u)-8*u*u;return i%2?glow(x,y+6,3.8):group(x,y,1,P('M-9 0L10 0L3 24Z',i%4?pink:warm,ink,1.6))})}</g>`)+
 P('M0 193H920V420H0Z',url('boards'),ink,5)+P('M0 196H920M0 219H920M0 255H920M0 311H920M0 392H920','none','#f39f874a',3)+
 seq(15,i=>P(`M${i*69-24} 194L${i*152-604} 430`,'none','#0f142998',3))+
 seq(32,i=>glow(i*30,194,2.6))+seq(80,i=>P(`M${rand(920)} ${205+rand(207)}l6 ${rand(9)-4} 2 3 -6 2Z`,i%2?pink+'bb':'#ffc97582'))
 return canvas
}
const squadSpots=[[],[],[[148,245],[313,373]],[[117,216],[320,221],[208,389]],[[104,212],[302,212],[181,390],[373,390]]]
const foeSpots=[[],[[687,211]],[[733,116],[641,303]],[[569,113],[802,113],[681,302]]]
function battlefield(s){
 const f=s.battle,view=deck(s)?pocket.matches?'tall':'wide':'classic'
 const plan=deckPlans[view]||{w:920,h:420,k:.78,scale:1,foes:foeSpots}
 const {w,h,k,scale}=plan,spots=plan.foes[f.foes.length]
 const tall=view==='tall'
 const backdrop=`<g transform="scale(${w/920} ${deck(s) ? .75 : h/420})">${fair(s)?midway(s.floor):`<g transform="scale(1.1 .86)">${airDeck(f.foes[0].type%3)}</g>`}</g>`
 const friends=s.party.map((p,i)=>{
  const [x,y]=deck(s)?plan.seats[f.seats[i]]:squadSpots[s.party.length][i],active=s.turn===i
  const halo=active&&!deck(s)?group(x,y,.93,E(0,0,105,19,'#7bfff34c')+`<ellipse rx="101" ry="17" stroke="#adfff4" stroke-width="4" fill="none"/>`+P('M-17 -182L0 -176L17 -182L0 -162Z','#a2ffeb',inkD,4)):''
  return halo+group(x-k*200-(deck(s)?unitInset[p.id]:0),y-k*276,k,part('shade',E(0,0,82,12,'#08132bcc'))+puppet(p.id),`data-unit="${p.id}" data-x="${x}" data-y="${y}" opacity="${alive(p)?1:.35}"`)
 }).join('')
 let badges=''
 const enemies=f.foes.map((e,i)=>{
  const design=creatureDesign(e),phase=creaturePhase(e)
  const [x,y]=spots[i],on=f.target===i,c=on?'#ffe89a':'#d0d5da'
  const badge=group(0,deck(s)?112:88,tall?1.32:1.15,rectPlate(-22,-19,44,37,on?c:'#0f2637',c,10)+sign(0,9,letters[i],on?inkD:c,26))
  badges+=group(x,y,scale,badge,alive(e)?'':'opacity=".19"')
  return group(x,y,scale,(on?C(0,0,87,'#ffcc5d35',c,3)+compass(116,c,false):'')+
  E(0,81,92,10,'#0c102768')+`<g data-monster="${i}" data-family="${e.type}"${e.enemyId?` data-enemy-id="${e.enemyId}"`:''} data-design="${design}" data-phase="${phase}">${design?paperCreature(design,phase):`<svg x="-111" y="-81" width="222" height="162">${beast(e.type,e.boss)}</svg>`}</g>`,`data-foe-projection ${alive(e)?'':'visibility="hidden"'}`)
 }).join('')
 const art=svg(`0 0 ${w} ${h}`,`<g stroke-linejoin="round">${backdrop}${deck(s)?gangway(s,plan):''}${friends}${enemies}<g data-action></g></g>`,'tableau')+
  svg(`0 0 ${w} ${h}`,badges+(deck(s)?nameplates(s,plan)+deckLabels(s,plan):'')+'<g data-impact></g>','plates')
 return `<div class="field" data-stage="${view}">${art}${deck(s)?berthControls(s,plan):''}${f.foes.map((e,i)=>{
  const [x,y]=spots[i]
  // The target includes its letter beneath the model.
  const cy=deck(s)?y+24*scale:y,hitHeight=deck(s)?240:176
  return pick('target',i,'','aimpoint',`style="left:${100*x/w}%;top:${100*cy/h}%;width:${21000*scale/w}%;height:${100*hitHeight*scale/h}%" aria-label="Target ${letters[i]} ${e.name}, ${e.hp} HP" aria-pressed="${i===f.target}" ${s.waiting||!alive(e)?'disabled':''}`)
 }).join('')}</div>`
}
function deckLabels(s,plan){
 const f=s.battle
 return stationLabels(plan)+plan.seats.map(([x,y],q)=>{
  const j=f.seats.indexOf(q)
  const mark=j<0?group(0,-54,1,C(0,0,34,'#0a2836cc','#8fd6cb',2)+P('M-16 0H16M0 -16V16','none','#adfff4',5)):f.anchor[j]?ward(-53,-36,.33,'#92f3ff'):''
  return group(x,y-5,1,mark,j<0?'class="vacantPin"':'')
 }).join('')
}
function stageRig(){
 const actors=[...app.querySelectorAll('[data-unit]')].map(unit=>({node:unit,id:+unit.dataset.unit,parts:Object.fromEntries([...unit.querySelectorAll('[data-part]')].map(el=>[el.dataset.part,el]))}))
 const monsters=[...app.querySelectorAll('[data-monster]')]
 const plan=deckPlans[app.querySelector('.field')?.dataset.stage]
 return {actors,monsters,plan,positions:actors.map(a=>[+a.node.dataset.x,+a.node.dataset.y]),scale:plan?.k||.78,fx:app.querySelector('[data-impact]'),spots:(plan?.foes||foeSpots)[monsters.length]}
}
function atRest(r,t){
 r.clock=t
 for(const {parts,id} of r.actors)pose(parts,id,{},t)
 r.monsters.forEach((v,i)=>{if(v.dataset.design)return animatePaper(v,t);const a=Math.sin(.003*t+i);v.setAttribute('transform',tr(0,-6*a,3*a))})
}
function idleCompany(){
 cancelAnimationFrame(raf)
 const r=stageRig()
 if(!r.fx)return
 const l=r.plan||{w:920,h:420,seats:[]}
 app.querySelector('.field').addEventListener('illustrate',()=>atRest(r,0),{once:true})
 Fleet.mount(app.querySelector('.field'),{w:l.w,h:l.h,spots:r.spots,seats:l.seats,positions:r.positions,tall:l===deckPlans.tall,
  turn:g.turn,target:g.battle.target,units:g.party.map(p=>({id:p.id,alive:alive(p)})),
  enemies:g.battle.foes.map(e=>({type:e.type,enemyId:e.enemyId,design:creatureDesign(e),stagePhase:creaturePhase(e),boss:e.boss,alive:alive(e)}))})
 function frame(t){
  if(busy||!r.fx.isConnected)return
  if(!Fleet.frame(t))atRest(r,t)
  if(!motion.matches)raf=requestAnimationFrame(frame)
 }
 frame(motion.matches?0:performance.now())
}
function paintPhase(r,o,t){
 if(o.op==='walk')return walkFrame(r,o,t)
 if(o.op==='element'||o.op==='burn')return elementFrame(r,o,t)
 const {parts,id}=r.actors[o.n],positions=r.positions
 const [x,y]=positions[o.n],[X,Y]=r.spots[o.i],a=y-86,c=jewels[id],skill=o.op==='skill'
 const tall=r.plan===deckPlans.tall
 const load=wave(t,0,.33),leap=wave(t,.14,.94),strike=between(t,.2,contact)-between(t,.59,.94),hit=recoil(t),burst=impactProgress(t),v=between(t,.22,contact)
 const arcHeight=Math.sin(Math.PI*v)
 const show=(i,d,color)=>{let [u,b]=r.spots[i];r.monsters[i].setAttribute('transform',tr(hit*31,-hit*14,hit*19));return flash(u,b+12,color,burst,d)}
 let art=''
 if(o.op==='foe'||o.op==='trap'){
  const trap=o.op==='trap',red=trap?'#ff8e72':'#ffb341'
  if(!trap&&r.monsters[o.i].dataset.design)animatePaper(r.monsters[o.i],r.clock||0,t,o.form,o.variant)
  else if(!trap){
    const scale=r.plan?.scale||1
    const slam=o.title.includes('Crush'),claw=o.title.includes('Claw')
    const type=+r.monsters[o.i].dataset.family
    const bank=type===1?-31:type===2?24:0
    const brace=wave(t,0,.42)
    const shape=type===0?[1+.16*brace,1-.28*brace]:type===1?[1+.12*brace,1]:[1-.43*brace,1+.12*brace]
    r.monsters[o.i].setAttribute('transform',tr((strike*(claw?-54:12)+[13,-24,34][type]*brace)/scale,((slam?39:-8)*strike+[20,-32,-21][type]*brace)/scale,bank*brace+leap*(claw?-29:slam?12:19)-Fleet.windup(o.form,t).turn*32)+' scale('+shape.join(' ')+')')
  }
  if(!o.ok){
   const dodge=smoothStep(t,.28,.49)-smoothStep(t,.57,.84)
   pose(parts,id,{lean:3-31*dodge,knee:12*dodge,arm:54+16*dodge,off:116+23*dodge},r.clock,t)
  }
  for(let [i,d] of o.struck){
   const [u,b]=positions[i],j=r.actors[i].id
   const impact=hit*(d?Math.min(1.6,.32+d*.083):.17)
   pose(r.actors[i].parts,j,{x:-impact*41,y:-impact*[4,37,22,32,12,52,15,29][j],lean:3-impact*31,knee:hit*12,arm:54-leap*47,elbow:-18-hit*30,head:-impact*19,flow:24*hit,step:impact*25,off:115+hit*(j%2?54:-67)},r.clock,t)
   if(trap){
    art+=o.title==='Tripwire'?P(`M${u-72} ${b}l72 ${-59*leap} 72 ${59*leap}`,'none',red,6):
      runes(u,b-56,.78*leap,red,t*160)
   }else if(o.title.includes('Crush'))art+=group(u,b-145+120*v,leap,E(0,0,81,24,'none',red,9))
   else if(/Squall|Crosswind/.test(o.title))art+=seq(3,j=>group(u,b-45-j*29,leap,E(0,0,82-j*9,22,'none',red,4)))
   else if(!o.enemyId)art+=arc(u+20,b-78,118+120*v,wave(t,.27,.68),red)
  }
 }else if(['guard','aim','snip','riposte','center'].includes(o.op)){
  readyPose(r.actors[o.n],o,t,r.clock)
 }else{
  const melee=id===0||id===2||id===4||o.op==='return',cut=skill&&id===2?wave(t,.47,.77):0
  let q={x:0,y:0,lean:4-19*load+16*strike,head:8*load-9*strike,knee:load*12,flow:leap*20-load*10,arm:54-123*load-66*strike,elbow:-20-64*load,wrist:-48-77*load+64*wave(t,.32,.72),off:112+strike*51,step:leap*13}
  if(melee){
   const travel=o.road.progress(t,false,id)
   const [dx,dy]=o.road.delta(travel)
   Object.assign(q,{road:o.road,travel,scale:r.scale,x:dx/r.scale,y:dy/r.scale})
   q.knee+=[5,0,13,0,14][id]*leap
   q.off+=id===0?-42*load:id===2?49*load:37*wave(t,.51,.75)
   if(skill&&id===0){
    Object.assign(q,{arm:53-40*strike,elbow:-20-33*strike,knee:load*14+strike*8})
    art=ward(x+q.x*r.scale+91,a+q.y*r.scale,1.21*leap,c)
   }else{
    q.wrist+=id===4?96*strike:0;q.off-=cut*180;q.lean-=cut*27
    const rising=o.form===2
    art=arc(X-41,Y-(o.ok?0:63),rising?112-205*v:o.form===1?-162+206*v:-102+171*v,wave(t,.29,.69),c,rising?-1:1)
    if(cut)art+=arc(X-20,Y,90-156*between(t,.47,.77),1.2*cut,c,-1)
    if(id===4&&skill)art+=runes(X,Y,hit,c,t*650)
   }
  }else{
   const toss=wave(t,.22,.61),u=x+82+(X+(o.ok?0:68)-x-82)*v
   const loft=Fleet.loft(id,o.form)
   const b=a+(Y-(o.ok?0:42)-a)*v-4*loft*v*(1-v)
   if(id===1||id===5){
    q.y=-leap*(id===1?38:61);q.wrist=-78-31*load+82*strike
    art=runes(x+110,a+q.y,.61*leap,c,270*t)
    if(skill&&id===1)art+=seq(5,j=>group(X+(o.ok?0:105)-75+j*37-(o.form===1?155:0)*(1-v),Y+(1-v)*(o.form===2?136:-82-Y),toss,P('M-3 -5L-28 -138L13 -5Z',c)+compass(28,iceD)))+seq(o.ok?positions.length:0,i=>group(positions[i][0],positions[i][1]-120-hit*30,hit,P('M-5 -18H5V-5H18V5H5V18H-5V5H-18V-5H-5Z','#baffb5')))
    else art+=group(u,b,toss,compass(44,c)+C(0,0,13,iceD))
    if(id===5){
     const lightning=(u,b,d,h)=>P(`M${u} ${b}L${(u+d)/2-15} ${(b+h)/2+18}l32 -26L${d} ${h}`,'none',iceD,5,`opacity="${wave(t,.3,.76)}"`)
     art+=lightning(x+110,a+q.y,u,b)
     if(t>=contact)for(const i of o.chain)art+=lightning(X,Y,...r.spots[i])+show(i,arcImpact(o,i),c)
    }
   }else if(id===7){
    Object.assign(q,{arm:54-43*leap,wrist:-54+58*strike,off:113-99*leap,lean:5+19*leap})
    art=seq(6,i=>group(u-i*35,b+Math.sin(7*t+i)*33,toss,C(0,0,9,i%2?iceD:c)+P('M7 0V-31L19 -21','none',c,5)))
    if(skill&&o.ok)art+=positions.map(([m,l])=>runes(m,l-72,.69*hit,c,t*170)).join('')
   }else{
    const kick=wave(t,.25,.49)
    Object.assign(q,{x:-33*kick,lean:3-26*kick,arm:53-55*leap,elbow:-20+18*leap-19*kick,wrist:-14+13*leap-37*kick,off:id===6?116-112*load:113+leap*40})
    if(id===3&&skill)art=group(u,b-78*Math.sin(v*Math.PI),toss,C(0,0,23,inkD,brass,4)+runes(0,0,.37,c,540*t))+(o.ok?runes(X,Y,hit,c,t*270):'')
    else{
     const slope=Math.atan2(Y-a-(id===6?13:0)*4*(1-2*v)-4*loft*(1-2*v),X-x-82)
     art=group(u,b-(id===6?52*v*(1-v):0),toss,
      '<g transform="rotate('+slope*180/Math.PI+')">'+P('M-119 0L0 -6L18 0L0 6Z',c)+C(0,0,9,iceD)+'</g>')
    }
    if(id===6&&skill&&o.ok)art+=runes(X,Y,leap,c,180*t)
   }
  }
  if(o.op==='strike'||skill)flourish(id,q,t,skill,o.ok)
  if(o.form)articulate(id,o.form,q,t)
  pose(parts,id,q,r.clock,t)
  if(o.ok)art+=show(o.i,o.dmg,c)
 }
 r.fx.innerHTML=art
}
// Only the projection changes here. Game state and the portable save already
// contain the complete turn. Each impact updates its own bar exactly once.
function paintHealth(key,amount){
 const panel=app.querySelector(`[data-live="${key}"]`)
 if(!panel)return
 const hp=Math.max(0,Math.min(+panel.dataset.max,amount))
 panel.dataset.value=hp
 panel.querySelector('.bar>div').style.width=100*hp/panel.dataset.max+'%'
 for(const text of app.querySelectorAll(`[data-hp="${key}"]`)){
  text.textContent=key.startsWith('foe')?hp+' HP':String(hp)
 }
}
function syncHit(o,following){
 if(!o.ok)return
 const reduce=(key,d)=>{
  const panel=app.querySelector(`[data-live="${key}"]`)
  if(panel)paintHealth(key,+panel.dataset.value-d)
 }
 if(o.op==='foe'||o.op==='trap'){
  for(const [j,d] of o.struck)reduce('hero'+j,d)
 }else if(o.op==='siphon'){
  reduce('foe'+o.i,-o.heal)
 }else if(['strike','skill','element','return','burn'].includes(o.op)){
  reduce('foe'+o.i,o.dmg)
  if(o.restored)paintHealth('hero'+o.restored.index,o.restored.hp)
  for(const j of o.chain||[])reduce('foe'+j,arcImpact(o,j))
  // Revives and class healing precede any incoming blows in Quick play.
  if(o.op==='skill')g.party.forEach((p,j)=>{
   const future=following.flatMap(v=>v.struck||[]).filter(([i])=>j===i)
   const shown=+app.querySelector(`[data-live="hero${j}"]`).dataset.value
   if(!future.length||p.hp>0)paintHealth('hero'+j,Math.max(shown,p.hp+future.reduce((n,[,d])=>n+d,0)))
  })
 }
}
function paintNumbers(r,o,t){
 const k=impactProgress(t)
 if(o.struck||!o.ok||k<=0||k>=1){r.fx.replaceChildren();return}
 const attacks=o.struck||((o.dmg!=null&&o.op!=='guard')?[[o.i,o.dmg],...(o.chain||[]).map(i=>[i,arcImpact(o,i)])]:[])
 r.fx.innerHTML=attacks.map(([i,d])=>{
  const [x,y]=(o.struck?r.positions:r.spots)[i]
  const top=Math.max(54,y-(o.struck?94:25)-k*38)
  return `<text data-damage="${d}" x="${x}" y="${top}" opacity="${1-between(k,.65,1)}" fill="${o.struck?'#ffc089':'#fffad3'}" stroke="#091425" stroke-width="9" paint-order="stroke" font-size="${d?56:37}" font-weight="800" text-anchor="middle">${d?'−'+d:'BLOCK'}</text>`
 }).join('')
}
// The forecast comes from the last displayed turn. Use the actual target
// for single hits, including interception, and the locked row for sweeps.
function cueArea(r,o){
 const field=app.querySelector('.field')
 field.querySelector('.telegraph')?.remove()
 app.querySelector('.forecast.activeCue')?.classList.remove('activeCue')
 const identity=o.intentId?` data-intent-id="${o.intentId}"`:''
 const forecast=o.intentId?app.querySelector(`.predictions [data-intent-id="${o.intentId}"]`):null
 forecast?.classList.add('activeCue')
 r.fx.dataset.intentId=o.intentId||''
 r.fx.dataset.variant=o.variant||''
 r.fx.dataset.contact='pending'
 if(['siphon','enemySupport','interrupt','phaseShift'].includes(o.op)){
  const cue=app.querySelector('.theatre .threatLine b')
  if(cue)cue.textContent=o.op==='interrupt'?'Cut · '+o.title:o.op==='phaseShift'?'New defense · Same targets':'Now · '+o.title
  if(o.intentId){
   const recipients=o.op==='interrupt'?[o.i]:o.targets
   const color=o.op==='interrupt'?'#82ffdc':o.cue==='buildCover'?'#ffd88e':'#ffb1f4'
   const markers=recipients.map(i=>{
    const [x,y]=r.spots[i]
    return group(x,y,r.plan.scale,`<circle r="91" stroke="${color}" stroke-width="6" stroke-dasharray="14 12" fill="none" data-recipient="${i}"/>`)
   }).join('')
   r.fx.insertAdjacentHTML('beforebegin',`<g class="telegraph"${identity}>${markers}</g>`)
  }
  field.classList.add('resolving')
  return
 }
 const incoming=o.op==='foe'||o.op==='evade'||o.op==='trap'
 field.classList.toggle('resolving',incoming)
 if(!incoming||!r.plan||o.title==='Fatigue')return
 const trap=o.op==='trap',glyph=trap?'!':letters[o.i]
 const announced=forecast||app.querySelector(`.predictions [data-threat="${glyph}"]`)
 if(!announced?.dataset.area)return
 const area=o.area?.slice()||announced.dataset.area.split(' ').map(Number)
 if(area.length===1&&(!o.intentId||o.intercepted))area[0]=r.plan.seats.findIndex(([x,y])=>x===r.positions[o.n][0]&&y===r.positions[o.n][1])
 const line=app.querySelector('.theatre .threatLine')
 if(line){
  const cue=trap?line.querySelector('strong'):line.querySelector('b')
  if(cue)cue.textContent=(trap?'! Trap · ':'Now · '+glyph+' ')+announced.querySelector('.attackName').textContent.slice(3)+' → '+(area.length===1?seatName(area[0]):announced.querySelector('em').firstChild.textContent)
  if(trap)line.querySelector('b')?.remove()
 }
 const color=trap?'#ff9bfa':'#ffaf67'
 const [x,y]=r.spots[o.i]
 const focus=trap?'':group(x,y,r.plan.scale,`<circle r="98" stroke="${color}" stroke-width="7" stroke-dasharray="34 12" fill="none" data-source="${glyph}"/>`)
 const marks=area.map(q=>{
  const [u,b]=r.plan.seats[q],w=r.plan.span-10
  return group(u,b,1,rectPlate(-w/2,-r.plan.top+4,w,r.plan.pitch-9,color+'12',color,10)+
   group(0,-10,1,P('M-51 -8H51L0 6Z',color)),`data-threatened="${q}"`)
 }).join('')
 r.fx.insertAdjacentHTML('beforebegin',`<g class="telegraph"${identity}>${focus}${marks}</g>`)
}
function prepareCue(r,phase){
 const defeated=[]
 if(phase.ok&&phase.dmg&&phase.op!=='guard'){
  for(const i of [phase.i,...(phase.chain||[])]){
   const hp=Number(app.querySelector(`[data-live="foe${i}"]`)?.dataset.value)
   if(hp>0&&hp<=(i===phase.i?phase.dmg:arcImpact(phase,i)))defeated.push(i)
  }
 }
 const plan=Fleet.plan({...phase,defeated},r.positions)
 if(phase.timing&&phase.op!=='interrupt')plan.ms=phase.timing.durationMs
 return plan
}
// The labels sit on the shared overlay above the actors. Clear only the
// panels crossed by the travelling body, keeping the other rows readable.
function passingLabels(r,o){
 if(!o.road||!r.plan)return null
 const {seats,span,left,pitch}=r.plan
 const edge=left-span/2
 const panels=[...app.querySelectorAll('.plates [data-plate],.plates [data-station]')].map(node=>{
  const {plate,station}=node.dataset
  if(station!==undefined)return {node,x:edge/2,y:(+station+.5)*pitch,w:edge/2,h:pitch/2}
  const [x,y]=seats[+plate]
  return {node,x,y:y+27,w:span/2,h:21}
 })
 const [startX,startY]=r.positions[o.n],id=r.actors[o.n].id
 const walk=o.op==='walk'
 return t=>{
  const u=o.road.progress(t,walk,id)
  const [dx,dy]=o.road.delta(u)
  const x=startX+dx,y=startY+dy-58
  const moving=smoothStep(t,0,.115)-smoothStep(t,.88,1)
  for(const panel of panels){
   const distance=Math.max(Math.abs(x-panel.x)-panel.w-33,Math.abs(y-panel.y)-panel.h-50)
   const dim=moving*(1-smoothStep(distance,0,38))
   if(dim>0)panel.node.setAttribute('opacity',(1-.97*dim).toFixed(3))
   else if(panel.node.hasAttribute('opacity'))panel.node.removeAttribute('opacity')
  }
 }
}
function animateCompany(phases,done){
 cancelAnimationFrame(raf)
 const r=stageRig(),banner=document.createElement('span')
 if(!phases.every(o=>Fleet.playable(o,r.actors.length,r.monsters.length))){
  console.warn('Skipped an invalid combat cue')
  done()
  return
 }
 busy=true
 app.setAttribute('aria-busy','true');app.querySelector('.play').inert=true
 banner.className='callout';(app.querySelector('.timeline')||app.querySelector('.field')).append(banner)
 let previous,elapsed=0,step=0,applied=false,o,labels
 function frame(t){
  if(!phases[step]||motion.matches){
   busy=false;app.removeAttribute('aria-busy');done();return
  }
  if(!o){
   o=prepareCue(r,phases[step])
   labels=passingLabels(r,o)
   previous=t;elapsed=0;applied=false
   if(['walk','strike','skill','return'].includes(o.op))app.querySelector('[data-action]').before(r.actors[o.n].node)
   app.querySelector('.field').classList.toggle('inTransit',!!o.road)
   cueArea(r,o)
   banner.dataset.phase=step
   banner.dataset.duration=o.ms
   banner.dataset.form=o.form||0
   banner.dataset.op=o.op
   banner.dataset.intentId=o.intentId||''
   banner.dataset.variant=o.variant||''
   banner.textContent=o.op==='phaseShift'?'Stormheart · Shifting':o.op==='interrupt'?'Interrupt · '+letters[o.i]+' '+o.title:o.title
  }
  // Allow a 15 Hz display to keep pace. Bound longer stalls so no gap can
  // skip the entire contact window. The first frame always starts at zero.
  elapsed+=Math.max(0,Math.min(t-previous,80))
  previous=t
  const held=Math.min(o.pause,Math.max(0,elapsed-contact*o.ms))
  const raw=clamp((elapsed-held)/o.ms)
  // Even a dropped frame must show the exact pose where damage registers.
  // Step has no impact. Holding its midpoint would compress the next stride.
  const p=o.op==='walk'?raw:!applied&&raw>=contact?contact:Fleet.poseTime(raw,o.form)
  labels?.(p)
  if(['enemySupport','interrupt','phaseShift','evade'].includes(o.op)){
   stageSpecial(r,o,p,t)
  }else if(o.op==='siphon'){
   // Resolve on the phantom itself. Keep every hero out of the attack pose.
   if(!Fleet.frame(t))atRest(r,t)
   const [x,y]=r.spots[o.i]
   const label=o.heal?'+'+o.heal+' HP':'Full HP'
   r.fx.innerHTML=group(x,y,1,E(0,0,85,72,'none','#98ffe3',6*wave(p,0,1)))+
    (p<contact?'':sign(x,Math.max(46,y-72*p),label,'#98ffe3',39,'data-heal stroke="#102033" stroke-width="8" paint-order="stroke"'))
  }else if(Fleet.frame(t,o,p,o.ms)){
   if(o.op==='walk'&&p===1)r.positions[o.n]=r.plan.seats[o.to]
   paintNumbers(r,o,p)
  }else{
   atRest(r,t);paintPhase(r,o,p)
   for(const i of o.defeated){
    const fall=between(p,.5,1)
    if(!fall)continue
    r.monsters[i].setAttribute('transform',tr(18*fall,55*fall,110*fall)+' scale('+(1-between(fall,.7,1))+')')
    if(p===1)r.monsters[i].style.visibility='hidden'
   }
  }
  if(o.setup!=null)paintSetup(r,o,p)
  else if(['guard','aim','snip','riposte','center'].includes(o.op)){
   r.fx.insertAdjacentHTML('beforeend',signalArt(r,o,p))
  }
  if(o.struck&&o.ok&&p>=contact)r.fx.insertAdjacentHTML('beforeend',incomingArt(r,o,p))
  if(o.op==='foe')r.fx.insertAdjacentHTML('afterbegin',signatureStroke(r,o,p))
  if(o.breaks&&p>=contact&&p<.95){
   for(const i of o.breaks)r.fx.insertAdjacentHTML('beforeend',brokenTell(r,i,p))
   banner.textContent=o.title+' · Interrupted '+o.breaks.map(i=>letters[i]).join(', ')
  }
  if(!o.ok&&p>=contact&&p<.94){
   const incoming=['foe','trap'].includes(o.op)
   const self=incoming||o.op==='riposte'||o.op==='snip'
   const [x,y]=self?r.positions[o.n]:r.spots[o.i]
   r.fx.insertAdjacentHTML('beforeend',sign(x,Math.max(47,y-(self?104:24)-30*p),incoming?'DODGE':'MISS','#ecfff9',35,'data-miss stroke="#102033" stroke-width="8" paint-order="stroke"'))
  }
  if(!applied&&p>=contact){
   if(o.op==='phaseShift')banner.textContent=o.title
   if(o.op==='evade')banner.textContent=o.title+' · Clear'
   if(!o.ok)banner.textContent=o.title+' · Miss'
   syncHit(o,phases.slice(step+1));applied=true
   r.fx.dataset.contact=!o.ok?'miss':o.op==='interrupt'?'break':o.op==='enemySupport'?'aid':o.op==='evade'?'clear':'resolved'
   r.fx.parentNode.querySelector('.telegraph')?.remove()
  }
  if(p===1){step++;o=null}
  raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame)
}
const arcImpact=(phase,i)=>phase.chainDamage?.[i]??phase.arcDamage??5
