// Art keys are independent of historical combat types and translated names.
const stormColors=['#86f9ff','#ebacff','#ff823e']
const skyCreatures=['coilwyrm','riveter','lurewing','stormheart']
function creatureDesign(e){
 return skyCreatures.find(key=>key===(e.design||e.enemyId))||''
}
const creaturePhase=e=>e.stagePhase||(e.enemyId==='stormheart'?stormPhase(e)+1:1)
function paperCreature(design,phase){
 const ink='#0b162b',gold='#ffb43d',pearl='#fff6ca',sea='#58ffdb',teal='#087d7b'
 const line=(d,color)=>P(d,color,ink,4)
 const part=(name,art)=>'<g data-joint="'+name+'">'+art+'</g>'
 const pair=fn=>[-1,1].map(s=>'<g transform="scale('+s+' 1)">'+fn(s)+'</g>').join('')
 const jewel=(x,y,k,color)=>group(x,y,k,line('M0 -12L9 0L0 12L-9 0Z',color))
 if(design==='coilwyrm'){
  return seq(18,i=>part('vertebra'+i,
   (i%2?P('M-14 -7L0 -29L6 -6',gold,ink,3):'')+
   C(0,0,15,i%3?teal:ink,ink,3)+P('M-11 -9Q0 -17 11 -9M-10 9Q0 17 10 9','none',i%3?sea:gold,4)))+
   part('head',pair(()=>line('M7 -13L35 -44L28 -20L49 -27L30 -4L47 4L19 19Z',gold)+line('M14 -10L39 -20L21 8Z',teal))+
    part('jaw',line('M-26 4L-19 25L0 37L21 23L28 5Z',teal)+P('M-21 7L-10 23H8L20 6',ink))+
    line('M-32 -18L0 -28L32 -18L23 10L0 18L-23 10Z',teal)+jewel(0,-14,1.1,sea)+
    pair(()=>P('M6 4L28 -12L23 3L13 7Z',pearl,ink,3)+P('M10 12L15 30L23 8Z',pearl,ink,2))+
    line('M-11 5H11L6 15H-8Z',ink))
 }
 if(design==='riveter'){
  return pair(s=>line('M22 9L62 13L75 48L85 54H51L43 27L16 24Z','#cc5623')+
   part('pipe'+s,line('M13 -14V-55H35V-14Z','#49516a')+line('M8 -63H40V-48H8Z',gold)+P('M13 -59H35','none','#ff7223',5)))+
   line('M-45 -19L-30 -38H30L45 -19L38 19L22 36H-22L-38 19Z','#b54721')+
   line('M-43 -17L-28 -30H29L45 -17L34 16H-35Z',gold)+
   P('M-33 -12H33L24 8H-24Z',ink)+seq(3,i=>C(19*i-19,-3,6,pearl,'#ff7327',3))+
   pair(s=>part('arm'+s,line('M28 -6L70 -19L77 6L34 17Z',gold)+
    group(74,0,1,line('M-18 -26H18V22H-18Z','#ff6b22')+P('M-14 3L-6 -12M-2 3L6 -12M10 3L18 -12','none',ink,6)+
    line('M-23 13H23V26H-23Z',gold)+line('M-9 26L0 42L10 26Z',pearl))))+
   jewel(0,24,.82,pearl)
 }
 if(design==='lurewing'){
  return pair(s=>part('fan'+s,
   part('sail'+s,line('M8 0L54 0Q91 37 60 41L67 67L39 49Q8 38 8 0','#e33c84')+
    P('M19 11L58 23L57 53Z','#532376')+C(65,64,5,pearl))+
   line('M5 8Q0 -55 99 -68Q117 26 19 14Z','#742494')+
   P('M9 4Q29 -38 95 -61Q80 13 9 4Z','#fe62a2')+
   P('M27 -12L60 -51L90 -38L56 2Z',ink)+C(59,-23,18,gold,ink,4)+C(59,-23,13,ink)+jewel(59,-23,.94,pearl)))+
   pair(()=>P('M5 -12Q4 -42 26 -49','none',gold,4)+C(26,-49,5,'#ff94d8'))+
   line('M-18 -6L0 50L18 -6Z','#552269')+C(0,-10,18,pearl,ink,4)+pair(()=>E(7,-12,4,7,ink))+jewel(0,18,1,'#ff88c2')
 }
 const hue=stormColors[phase-1]
 return C(0,0,68,'#11213f',hue,4)+C(0,0,56,ink,gold,4)+
  part('wheel',seq(8,i=>'<g transform="rotate('+45*i+')">'+part('ray'+i,
   line(i%2?'M-13 12L-6 -23L16 -37L11 7Z':'M-20 1L0 -48L20 1L0 17Z',i%2?gold:'#49538a')+
   P('M-7 0L0 -26L8 -3L0 6Z',hue))+'</g>'))+
  pair(()=>'<ellipse rx="87" ry="36" transform="rotate(48)" fill="none" stroke="'+gold+'" stroke-width="4"/>')+
  C(0,0,38,ink,gold,5)+part('pupil',line('M-34 0Q0 -47 34 0Q0 47 -34 0',hue)+P('M0 -21L11 0L0 21L-10 0Z',ink)+C(-8,-9,6,pearl))
}
function animatePaper(node,time,p=0,form=0,variant){
 const {wind:curl,strike,turn,lift,reach}=Fleet.windup(form,p,variant)
 const j=node.bones??=Object.fromEntries([...node.querySelectorAll('[data-joint]')].map(n=>[n.dataset.joint,n]))
 const set=(piece,pose)=>j[piece].setAttribute('transform',pose)
 const clock=time/1000,wind=between(p,0,.24)-between(p,.28,.46),hit=between(p,.26,.47)-between(p,.5,.89)
 const index=skyCreatures.indexOf(node.dataset.design)
 const a=Math.sin(clock*[2,3,4,1.8][index])
 node.setAttribute('transform',tr(12*wind-18*hit-reach,[3,0,8,4][index]*a-lift-(curl-.8*strike)*[10,0,26,12][index],[4,0,10,0][index]*a-7*hit-turn*[14,5,31,16][index]))
 if(index===0){
  for(let i=0;i<18;i++){
   const k=i*.59+.22*a+.78*turn,v=Math.max(0,i-11)/7
   const x=i<12?(70-2*i)*Math.cos(k)*(1-.29*wind):43-60*v+16*Math.sin(5*v+.4*a)-23*v*hit+turn*26*Math.sin(Math.PI*v)
   const y=i<12?34+22*Math.sin(k)-i:30-72*v+24*v*wind+5*v*a-24*v*turn
   set('vertebra'+i,tr(x,y,27*i))
   if(i===17)set('head',tr(x,y,8*a-16*hit-27*turn))
  }
  set('jaw',tr(0,11*wind+4*hit))
 }else if(index===1){
  for(const s of [-1,1]){
   set('pipe'+s,tr(0,4*s*a-8*wind))
   set('arm'+s,tr(33,0,4*s*a-54*wind+23*hit-52*s*turn)+' translate(-33)')
  }
 }else if(index===2){
  for(const s of [-1,1]){
   set('fan'+s,tr(0,0,11*a+24*wind-12*hit-26*s*turn)+' scale('+(1-.39*wind+.06*Math.sin(clock*6)-.31*turn*s)+' 1)')
   set('sail'+s,tr(0,0,14*Math.cos(clock*5)+9*hit-37*s*turn))
  }
 }else{
  const open=(+node.dataset.phase-1)/2
  set('wheel',tr(0,0,clock*(14+open*23)+36*wind-21*hit-77*turn))
  set('pupil','scale(1 '+(1-.8*wind+.25*hit)+')')
  for(let i=0;i<8;i++)set('ray'+i,tr(0,-43-4*Math.sin(i+3*clock)-11*wind+8*hit-(open*7)-(i%2?12:-12)*turn,(open*32)+33*wind-16*hit))
 }
}


// These strokes sit on the shared deck projection. The targets come from the
// resolved action. Empty struck lists on misses still show the attempted path.
function signatureStroke(r,o,p){
 const node=r.monsters[o.i],key=node?.dataset.design
 if(!key||o.op!=='foe'||!r.plan)return ''
 const [x,y]=r.spots[o.i]
 const side=[0,1,-1][o.form||0],move=o.variant
 const arc={columnSnare:38,anchorBite:-26,drawAcross:96,boltLine:-52,markingShot:44,
  diagonalDive:121,returnSweep:-83,offsetPulse:70,chargeProbe:0,coreRelease:-66}[move]
 const u=smoothStep(p,.17,.5),k=wave(p,.07,.87),tail=smoothStep(p,.5,.82)
 const c={coilwyrm:'#69ffca',riveter:'#ffc259',lurewing:'#ffa4df',stormheart:stormColors[o.phase??(+node.dataset.phase-1)]}[key]
 const edge='#130e2f'
 const stroke=(d,width)=>P(d,'none',edge,width+4)+P(d,'none',c,width)
 const ghost=(x,y,k)=>group(x,y,k,P('M0 0Q-16 -44 -54 -43Q-58 6 -15 5L-29 28L0 15L29 28L15 5Q58 6 54 -43Q16 -44 0 0Z',edge,c,4)+
  C(-27,-14,9,c)+C(27,-14,9,c)+C(0,0,9,'#fffed9'))
 const hits=o.struck?.length?o.struck.map(([i])=>i):[o.n]
 let art=''
 if(key==='lurewing'){
  for(const s of [-1,1])art+=ghost(x-74*k+s*side*39*k,y+s*65*k,k*.83)
 }
 if(key==='riveter'){
  for(const s of [-1,1])art+=group(x+s*59,y-4-(55+side*s*32)*wave(p,0,.49),k,
   P('M-16 -8H16V10H-16Z',edge,c,4)+P('M-8 -22L0 -30L8 -22','none',c,5))
 }
 for(const i of hits){
  const [tx,ty]=r.positions[i]
  const end=tx+(o.ok?0:64),top=ty-71-(o.ok?0:47)
  const bend=f=>Math.sin(f*Math.PI)*(arc==null?side*(key==='riveter'?60:87):arc+22*side)
  const a=x+(end-x)*u,b=y+(top-y)*u-bend(u)
  if(key==='coilwyrm'){
   const path=seq(19,j=>{
    const f=j/18*u,dx=x+(end-x)*f,dy=y+(top-y)*f-bend(f)+Math.sin(f*13-p*21)*29*Math.sin(Math.PI*f)
    return (j?'L':'M')+dx+' '+dy
   })
   art+=stroke(path,8)+group(a,b,k,P('M-22 0L6 -11L24 0L6 11Z',c,edge,3))
   if(move==='anchorBite'){
    for(const dir of [-1,1])art+=group(a,b+dir*(10+33*Math.sin(u*Math.PI)),k,
     P('M-25 0L17 -7L23 9L-17 8L-26 20Z',c,edge,3),'transform-origin="0 0"')
   }else if(p>=contact&&o.ok)art+=seq(2,j=>group(end,top+14+j*26,wave(p,.34,.87),
    stroke('M-66 -7Q-12 20 66 -10Q0 42 -66 -7',6)))
  }else if(key==='riveter'){
   if(move==='boltLine')art+=stroke('M'+(a+71*k)+' '+(b-16)+'L'+a+' '+b,5)
   if(move==='markingShot')art+=group(end,top,1-tail,C(0,0,42-16*u,'none',c,4)+P('M0 -47V-26M0 26V47M-47 0H-26M26 0H47','none',c,3))
   art+=group(a,b-67*Math.sin(u*Math.PI),k,group(0,0,1,P('M-20 -6H4V-17H14V17H4V6H-20Z',c,edge,4),`style="rotate:${p*610}deg"`))
  }else if(key==='lurewing'){
   if(move==='diagonalDive')art+=ghost(a,b,k*.85)
   if(move==='returnSweep')art+=group(a,b,k,stroke('M37 -56Q-61 0 37 56',9))
   for(const s of [-1,1])art+=group(a,b+s*56*Math.sin(Math.PI*u),k,P('M-19 0L0 -9L19 0L0 9Z',c,edge,3))
  }else{
   const path=seq(11,j=>{
    const f=j/10,dy=j%2?13*Math.cos(23*p+j):0
    return (j?'L':'M')+(x+(a-x)*f)+' '+(y+(b-y)*f+dy-bend(f)*u)
   })
   art+=stroke(path,8)+P(path,'none','#fffde8',3)
   if(move==='chargeProbe')art+=group(a,b,k,C(0,0,12,edge,c,5))
   else if(p>.28)art+=group(a,b,k,compass(move==='coreRelease'?80:54,c,false))
   if(move==='coreRelease')art+=group(x,y,k,C(0,0,44+55*u,'none',c,7))
  }
 }
 return '<g data-tell="'+key+'" opacity="'+(1-tail)*smoothStep(p,.07,.19)+'">'+art+'</g>'
}

function brokenTell(r,index,t){
 const [x,y]=r.spots[index],u=between(t,.5,.92)
 const outline='data-interrupt="'+index+'" stroke="#0a1126" stroke-width="8" paint-order="stroke"'
 return group(x,y,1,seq(6,i=>group((45+44*u)*Math.cos(i*Math.PI/3),(44+31*u)*Math.sin(i*Math.PI/3),1-u,
  P('M-8 0L0 -20L8 0L0 8Z','#97ffe7','#143545',3)))+
  sign(0,62-21*u,'BREAK','#9effe1',34,outline))
}
function timelineEffects(fx,watched){
 fx=fx.map(o=>({...o,form:swingForms.get(o)||0}))
 const cut=watched.filter(v=>v.cancel&&!fx.some(o=>o.op==='interrupt'&&o.i===v.i)).map(v=>v.i)
 if(!cut.length)return fx
 const source=fx.find(v=>v.ok&&['skill','strike','snip','element'].includes(v.op))
 return fx.map(v=>v===source?{...v,breaks:cut}:v)
}


// The field notebook uses the same jointed plates as the Illustrated deck.
// Keep the copy specific to what a player can see before a hit.
const platesBook=[
 ['Coilwyrm','Watch the neck','Constrict binds both berths on damage. Step out of the row or spend 1 Focus to Disrupt.'],
 ['Riveter','Watch the hammers','Raised hammers signal cover. Hit from Prow to bypass it, or let Pip strip the rivets.'],
 ['Lurewing','Follow the eyes','Folded wings open into decoys. Use Aim, Ground link or an arc to reveal the target.'],
 ['Stormheart','Read the iris','Blue shell, violet evasion, then orange fury. Defenses change at once. Queued rows stay locked.']
]
function fieldPlates(){
 pop('Sky bestiary',`<div class="plateBook">${platesBook.map(([title,hint,copy],i)=>
  `<section><button class="plateDemo" data-do="demo" data-i="${i}" aria-label="Show ${title} wind-up" aria-pressed="false">${svg('-138 -126 276 252',C(0,0,90,'#0c182b','#dfb570',2)+compass(106,'#976739',false)+
    '<g data-design="'+skyCreatures[i]+'" data-phase="'+(i===3?3:1)+'">'+paperCreature(skyCreatures[i],i===3?3:1)+'</g>')}<span>Wind-up</span></button>
    <h3>${title}</h3><b>${hint}</b><p>${copy}</p></section>`).join('')}</div>
    ${btn('guide','Field guide','wide')}`)
 modal.querySelectorAll('.plateBook [data-design]').forEach((el,i)=>animatePaper(el,[100,0,850,0][i]))
}

// Freeze at the tell until the player chooses to release it. The same
// keyframes are available without interpolation under reduced motion.
function previewPlate(index){
 const button=modal.querySelectorAll('.plateDemo')[index]
 const subject=button.querySelector('[data-design]')
 const wind=button.getAttribute('aria-pressed')!=='true'
 button.setAttribute('aria-pressed',String(wind))
 button.querySelector('span').textContent=wind?'Release':'Wind-up'
 button.setAttribute('aria-label',(wind?'Release ':'Show ')+platesBook[index][0]+' wind-up')
 cancelAnimationFrame(button.frame)
 const start=performance.now(),from=button.pose||0,to=wind?.26:1
 const tick=t=>{
  if(!modal.open||!button.isConnected)return
  const p=motion.matches?1:clamp((t-start)/(wind?350:760))
  const pose=p===1?to:from+(to-from)*p
  button.pose=pose===1?0:pose
  animatePaper(subject,[100,0,850,0][index]+pose*970,pose)
  if(p<1)button.frame=requestAnimationFrame(tick)
 }
 tick(start)
}

// These cues have no hit roll. Never send them through the damage or miss
// path. Support flows from the caster to the actual recipient indices.
function stageSpecial(r,o,p,t){
 const source=r.monsters[o.i],[x,y]=r.spots[o.i]
 const phase=o.op==='phaseShift'
 if(phase&&p>=contact&&+source.dataset.phase!==o.phase+1){
  // Only the defense changes here. This turn's forecasts remain as queued.
  const tag=app.querySelector(`[data-live="foe${o.i}"] small`)
  if(tag)tag.textContent=tag.textContent.split(' · ').map(t=>stormPhases.includes(t)?stormPhases[o.phase]:t).join(' · ')
  source.dataset.phase=o.phase+1
  source.innerHTML=paperCreature('stormheart',o.phase+1)
  source.bones=null
  animatePaper(source,t,p)
 }
 const cut=o.op==='interrupt'
 const pose=cut?Math.min(p,.25)*(1-smoothStep(p,.46,.74)):p
 if(!Fleet.frame(t,o,p,o.ms)){
  atRest(r,t)
  if(source.dataset.design)animatePaper(source,t,pose,o.form,o.variant)
  if(cut)readyPose(r.actors[o.n],o,p,t)
  if(cut&&p>=contact)source.setAttribute('transform',tr(39*recoil(p),-11*recoil(p),26*recoil(p)))
 }
 const grow=smoothStep(p,.06,.45),fade=1-smoothStep(p,.77,1)
 const edge='#10162a',aqua='#8fffdc'
 let art=''
 if(cut){
  const [u,v]=r.positions[o.n],k=smoothStep(p,.08,.5)
  const path='M'+u+' '+(v-71)+' Q'+(u+x)/2+' '+Math.min(y,v-71)+' '+x+' '+y
  art=P(path,'none',aqua,6,'pathLength="1" stroke-dasharray="'+k+' 1" opacity="'+(1-smoothStep(p,.5,.75))+'"')
  art+=group(x,y,grow*fade,C(0,0,85,'none',aqua,5)+
   P('M-34 -40L34 28M34 -40L-34 28','none',edge,24)+P('M-34 -40L34 28M34 -40L-34 28','none',aqua,12))
  if(p>=contact)art+=brokenTell(r,o.i,p)
 }else if(o.op==='evade'){
  const reach=smoothStep(p,.13,.5),drift=between(p,.5,.98)
  for(const seat of o.area){
   const [u,v]=r.plan.seats[seat]
   const path='M'+x+' '+y+' Q'+(u+x)/2+' '+Math.min(y,v-86)+' '+u+' '+(v-55)
   art+=P(path,'none','#ffb981',6,'pathLength="1" stroke-dasharray="'+reach+' 1" opacity="'+(1-drift)+'"')
   if(p>=contact)art+=group(u,v-55,1,E(0,0,38+25*drift,13+17*drift,'none',aqua,6*(1-drift))+
    sign(0,-14-24*drift,'CLEAR',aqua,31,'data-clear="'+seat+'" stroke="#10162a" stroke-width="8" paint-order="stroke"'))
  }
 }else if(phase){
  const c=stormColors[o.phase],k=wave(p,0,1)
  art=group(x,y,1,compass(81+24*k,c,false)+seq(8,i=>group(0,0,k,
   P('M-9 -78L0 -110L9 -78Z',c,edge,3),'transform-origin="0 0" style="rotate:'+(45*i+90*p)+'deg"')))
  if(p>=contact)art+=sign(x,y+59,stormPhases[o.phase],c,32,'data-shift="'+o.phase+'" stroke="#10162a" stroke-width="8" paint-order="stroke"')
 }else{
  const cover=o.cue==='buildCover',c=cover?'#ffcd70':'#ffb3ed'
  const k=smoothStep(p,.2,.5)
  for(const i of o.targets){
   const [u,v]=r.spots[i],a=x+(u-x)*k,b=y+(v-y)*k-[58,96,-44][o.form||0]*Math.sin(Math.PI*k)
   const sigil=cover?P('M-41 -20L-18 -38H18L41 -20V28H-41Z',edge,c,5)+
    P('M-28 -11H28M-28 9H28M0 -29V-11M-15 -11V9M13 -11V9M0 9V26','none',c,5):
    P('M0 9Q-57 -70 -56 -6Q-39 24 -14 14L-28 34L0 19L28 34L14 14Q39 24 56 -6Q57 -70 0 9Z',edge,c,5)+C(0,6,9,c)
   if(o.variant==='veilCast')for(const s of [-1,1])art+=group(a+s*(100-62*k),b+32*k,grow*fade*.68,sigil)
   if(o.variant==='braceAfterShot')art+=group(a,b,grow*fade,P('M-54 -34V34H54V-34','none',c,6))
   art+=group(a,b,grow*fade,sigil,'data-aid="'+i+'"')
   if(p>=contact)art+=sign(u,v+62,cover?'Cover':'Decoy',c,31,'stroke="#10162a" stroke-width="8" paint-order="stroke"')
  }
 }
 r.fx.innerHTML='<g data-tell="'+o.enemyId+'" data-cue="'+o.cue+'" opacity="'+fade+'">'+art+'</g>'
}

// Lunge already has a course, and Cut the line already has an interrupt.
// For the six other setups project the affected combatants without adding
// commands or changing the saved timeline.
function setupGesture(s,recipient){
 const n=s.turn,f=s.battle,i=f.target,id=hero(s).id
 const op=['guard','aim','','snip','','aim','aim','riposte'][id]
 const targets=id===0?s.party.flatMap((h,j)=>alive(h)?[j]:[]):id===7?[recipient]:id===5?[i,f.foes.findIndex((e,j)=>j!==i&&alive(e))]:[i]
 return {n,i,op,targets,form:s.number%3,setup:id,title:talent(s).name,ok:true}
}
function paintSetup(r,o,p){
 const [x,y]=r.positions[o.n],id=o.setup,c=jewels[id],flight=smoothStep(p,.1,.52),peak=wave(p,.01,.98)
 const ally=id===0||id===7
 const art=o.targets.map((i,j)=>{
  const [a,b]=(ally?r.positions:r.spots)[i],u=x+(a-x)*flight,v=y-78+(b+(ally?-74:0)-y+78)*flight-48*Math.sin(flight*Math.PI)
  if(id===0)return ward(a+18,b-78,.61*peak,c)
  if(id===7)return group(u,v,peak,C(0,0,14,c,inkD,4)+P('M12 0V-41L33 -30','none',c,7))
  if(id===5){
   const [m,l]=j?r.spots[o.i]:[x,y-78]
   const end=m+(a-m)*flight,top=l+(b-l)*flight
   return P('M'+m+' '+l+'L'+((m+end)/2-12)+' '+(l+top)/2+'l24 -9L'+end+' '+top,'none',c,peak*9)+C(end,top,12*peak,iceD)
  }
  if(id===3)return seq(6,k=>group(u,v,peak,group(35+56*flight,0,1,P('M-16 -7H12V7H-16Z',c,inkD,3)),`style="rotate:${k*60+100*p}deg"`))
  return group(u,v,peak,id===6?C(0,0,29,'none',c,6)+P('M0 -46V46M-46 0H46','none',c,5):compass(43,c))
 }).join('')
 r.fx.insertAdjacentHTML('beforeend','<g data-setup="'+id+'">'+art+'</g>')
}
