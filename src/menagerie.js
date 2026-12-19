// Art keys are independent of historical combat types and translated names.
const skyCreatures=['coilwyrm','riveter','lurewing','stormheart']
function creatureDesign(e){
 return skyCreatures.find(key=>[e.design,e.species,e.kind,e.family,e.id,e.type,e.name?.toLowerCase()].includes(key))||''
}
const creaturePhase=e=>e.stagePhase||e.phase||1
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
 const hue=phase>1?'#ff7339':'#86f9ff'
 return C(0,0,68,'#11213f',hue,4)+C(0,0,56,ink,gold,4)+
  part('wheel',seq(8,i=>'<g transform="rotate('+45*i+')">'+part('ray'+i,
   line(i%2?'M-13 12L-6 -23L16 -37L11 7Z':'M-20 1L0 -48L20 1L0 17Z',i%2?gold:'#49538a')+
   P('M-7 0L0 -26L8 -3L0 6Z',hue))+'</g>'))+
  pair(()=>'<ellipse rx="87" ry="36" transform="rotate(48)" fill="none" stroke="'+gold+'" stroke-width="4"/>')+
  C(0,0,38,ink,gold,5)+part('pupil',line('M-34 0Q0 -47 34 0Q0 47 -34 0',hue)+P('M0 -21L11 0L0 21L-10 0Z',ink)+C(-8,-9,6,pearl))
}
function animatePaper(node,time,p=0){
 const j=node.bones??=Object.fromEntries([...node.querySelectorAll('[data-joint]')].map(n=>[n.dataset.joint,n]))
 const set=(piece,pose)=>j[piece].setAttribute('transform',pose)
 const clock=time/1000,wind=between(p,0,.24)-between(p,.28,.46),hit=between(p,.26,.47)-between(p,.5,.89)
 const index=skyCreatures.indexOf(node.dataset.design)
 const a=Math.sin(clock*[2,3,4,1.8][index])
 node.setAttribute('transform',tr(12*wind-18*hit,[3,0,8,4][index]*a,[4,0,10,0][index]*a-7*hit))
 if(index===0){
  for(let i=0;i<18;i++){
   const k=i*.59+.22*a,v=Math.max(0,i-11)/7
   const x=i<12?(70-2*i)*Math.cos(k)*(1-.29*wind):43-60*v+16*Math.sin(5*v+.4*a)-23*v*hit
   const y=i<12?34+22*Math.sin(k)-i:30-72*v+24*v*wind+5*v*a
   set('vertebra'+i,tr(x,y,27*i))
   if(i===17)set('head',tr(x,y,8*a-16*hit))
  }
  set('jaw',tr(0,11*wind+4*hit))
 }else if(index===1){
  for(const s of [-1,1]){
   set('pipe'+s,tr(0,4*s*a-8*wind))
   set('arm'+s,tr(33,0,4*s*a-54*wind+23*hit)+' translate(-33)')
  }
 }else if(index===2){
  for(const s of [-1,1]){
   set('fan'+s,tr(0,0,11*a+24*wind-12*hit)+' scale('+(1-.39*wind+.06*Math.sin(clock*6))+' 1)')
   set('sail'+s,tr(0,0,14*Math.cos(clock*5)+9*hit))
  }
 }else{
  const open=+node.dataset.phase>1
  set('wheel',tr(0,0,clock*(open?31:14)+36*wind-21*hit))
  set('pupil','scale(1 '+(1-.8*wind+.25*hit)+')')
  for(let i=0;i<8;i++)set('ray'+i,tr(0,-43-4*Math.sin(i+3*clock)-11*wind+8*hit-(open?6:0),(open?23:0)+33*wind-16*hit))
 }
}


// These strokes sit on the shared deck projection. The targets come from the
// resolved action. Empty struck lists on misses still show the attempted path.
function signatureStroke(r,o,p){
 const node=r.monsters[o.i],key=node?.dataset.design
 if(!key||o.op!=='foe'||!r.plan)return ''
 const [x,y]=r.spots[o.i]
 const u=smoothStep(p,.17,.5),k=wave(p,.07,.87),tail=smoothStep(p,.5,.82)
 const c={coilwyrm:'#69ffca',riveter:'#ffc259',lurewing:'#ffa4df',stormheart:+node.dataset.phase>1?'#ff8b49':'#a6faff'}[key]
 const edge='#130e2f'
 const stroke=(d,width)=>P(d,'none',edge,width+4)+P(d,'none',c,width)
 const ghost=(x,y,k)=>group(x,y,k,P('M0 0Q-16 -44 -54 -43Q-58 6 -15 5L-29 28L0 15L29 28L15 5Q58 6 54 -43Q16 -44 0 0Z',edge,c,4)+
  C(-27,-14,9,c)+C(27,-14,9,c)+C(0,0,9,'#fffed9'))
 const hits=o.struck?.length?o.struck.map(([i])=>i):[o.n]
 let art=''
 if(key==='lurewing'){
  for(const s of [-1,1])art+=ghost(x-74*k,y+s*65*k,k*.83)
 }
 if(key==='riveter'){
  for(const s of [-1,1])art+=group(x+s*59,y-4-55*wave(p,0,.49),k,
   P('M-16 -8H16V10H-16Z',edge,c,4)+P('M-8 -22L0 -30L8 -22','none',c,5))
 }
 for(const i of hits){
  const [tx,ty]=r.positions[i]
  const end=tx+(o.ok?0:64),top=ty-71-(o.ok?0:47)
  const a=x+(end-x)*u,b=y+(top-y)*u
  if(key==='coilwyrm'){
   const path=seq(19,j=>{
    const f=j/18*u,dx=x+(end-x)*f,dy=y+(top-y)*f+Math.sin(f*13-p*21)*29*Math.sin(Math.PI*f)
    return (j?'L':'M')+dx+' '+dy
   })
   art+=stroke(path,8)+group(a,b,k,P('M-22 0L6 -11L24 0L6 11Z',c,edge,3))
   if(p>.34&&o.ok)art+=seq(2,j=>group(end,top+14+j*26,wave(p,.34,.87),
    stroke('M-66 -7Q-12 20 66 -10Q0 42 -66 -7',6)))
  }else if(key==='riveter'){
   art+=group(a,b-67*Math.sin(u*Math.PI),k,group(0,0,1,P('M-20 -6H4V-17H14V17H4V6H-20Z',c,edge,4),`style="rotate:${p*610}deg"`))
  }else if(key==='lurewing'){
   for(const s of [-1,1])art+=group(a,b+s*56*Math.sin(Math.PI*u),k,P('M-19 0L0 -9L19 0L0 9Z',c,edge,3))
  }else{
   const path=seq(11,j=>{
    const f=j/10,dy=j%2?13*Math.cos(23*p+j):0
    return (j?'L':'M')+(x+(a-x)*f)+' '+(y+(b-y)*f+dy)
   })
   art+=stroke(path,8)+P(path,'none','#fffde8',3)
   if(p>.28)art+=group(a,b,k,compass(61,c,false))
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
 const cut=watched.filter(v=>v.cancel).map(v=>v.i)
 if(!cut.length)return fx
 const source=fx.find(v=>v.ok&&['skill','strike','snip','element'].includes(v.op))
 return fx.map(v=>v===source?{...v,breaks:cut}:v)
}


// The field notebook uses the same jointed plates as the Illustrated deck.
// Keep the copy specific to what a player can see before a hit.
const platesBook=[
 ['Coilwyrm','Watch the neck','The coils tighten before the jaws snap forward. Check both berths of the marked row.'],
 ['Riveter','Watch the hammers','The twin pistons rise before the smith drives a rivet home. Look for cover before choosing your next target.'],
 ['Lurewing','Follow the eyes','The spotted wings fold, then open into a fan of decoys. Check the target preview before spending Focus.'],
 ['Stormheart','Read the iris','The blue core turns to fire as the outer cage opens. Recheck Intel when the phase changes.']
]
function fieldPlates(){
 pop('Sky bestiary',`<div class="plateBook">${platesBook.map(([title,hint,copy],i)=>
  `<section><button class="plateDemo" data-do="demo" data-i="${i}" aria-label="Show ${title} wind-up" aria-pressed="false">${svg('-138 -126 276 252',C(0,0,90,'#0c182b','#dfb570',2)+compass(106,'#976739',false)+
    '<g data-design="'+skyCreatures[i]+'" data-phase="'+(i===3?2:1)+'">'+paperCreature(skyCreatures[i],i===3?2:1)+'</g>')}<span>Wind-up</span></button>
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
  const pose=from+(to-from)*p
  button.pose=pose===1?0:pose
  animatePaper(subject,[100,0,850,0][index]+pose*970,pose)
  if(p<1)button.frame=requestAnimationFrame(tick)
 }
 tick(start)
}
