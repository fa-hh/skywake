// The SVG and WebGL actors share a clock and a set of joint cues. All
// indicators are projected onto the deck after the character pose is drawn.
function readyPose({parts,id},o,p,time){
 const s=Fleet.signal(id,o,p)
 if(!s)return
 const deg=180/Math.PI
 const elbow=-20-deg*(s.fore+s.right)
 pose(parts,id,{arm:53-deg*s.right,elbow,wrist:restGrip[id]-deg*s.edge,
  off:116+deg*s.left,backElbow:78+deg*s.left*.48,
  backGrip:(id===2?150:id===1?-19:-6)-deg*s.wrist,
  knee:19*s.bend,lean:3+deg*s.lean,head:-deg*s.head-18*s.yaw,
  draw:id===6?.83*s.draw:0,flow:28*s.yaw+17*s.lean},time,p)
}
function signalArt(r,o,t){
 const id=r.actors[o.n].id
 const [x,y]=r.positions[o.n],[X,Y]=r.spots[o.i]
 const c=jewels[id],b=y-78,k=wave(t,.02,.97)
 const line=(d,col,width)=>P(d,'none',inkD,width+4)+P(d,'none',col,width)
 const wind=[0,1,-1][o.form||0]
 const fade=1-smoothStep(t,.71,.99)
 if(o.op==='center'){
  const inhale=smoothStep(t,.05,.5),out=smoothStep(t,.48,.94)
  const mint='#94fff7',radius=99-78*inhale+47*out
  const trail=seq(7,j=>{
   const a=j*2*Math.PI/7+inhale*1.7+out
   return group(Math.cos(a)*radius,Math.sin(a)*radius*.76,k,P('M0 -14L7 0L0 14L-7 0Z',mint,inkD,3))
  })
  return group(x,b,1,trail+E(0,66,radius,18,'none',mint,4)+
    seq(o.focus,j=>group((j-(o.focus-1)*.5)*38,11-51*out,wave(t,.32,1),
     P('M0 -30L18 0L0 30L-18 0Z',inkD,mint,4)+P('M0 -18L10 0L0 18L-10 0Z',mint))),
     `opacity="${k}" data-focus-pulse="${o.focus}"`)
 }
 if(o.op==='guard'){
  const ready=smoothStep(t,.13,.48)*fade
  // The ward hinges open on the forward arm, then locks into the deck.
  const plates=seq(3,j=>group((j-1)*18,(j-1)*55*ready,1,
   line('M-25 -19L4 0L-25 19',iceD,5),'transform-origin="0 0"'))
  return group(x+59,b+19*wind*k,.71*ready,
   ward(0,0,1.05,c)+plates+`<path d="M-20 89Q65 71 46 -65" stroke="${c}" stroke-width="8" fill="none"/>`)
 }
 if(o.op==='riposte'){
  const cross=smoothStep(t,.15,.57)
  return arc(x+45,b,128+171*cross,k*.69,c,-1)+
   group(x+69,b,fade*cross,line('M-17 42Q-62 -15 12 -23L-6 -44M12 -23L-8 -3',iceD,8))
 }
 if(o.op==='snip'){
  const open=23+27*Math.cos(2*Math.PI*t)
  const cut=o.ok?smoothStep(t,.49,.8):0
  return group(x+52,b+18,k,[-1,1].map(s=>group(0,0,1,
   line('M-37 0L46 0',c,7)+C(-36,0,12,inkD,iceD,4),`style="rotate:${s*open}deg"`)+
   line('M'+(-s*36*cut)+' '+s*41*cut+'L0 '+s*54,'#ffc0f1',5)).join('')+C(0,0,7,iceD,inkD,3))
 }
 if(o.op!=='aim')return ''
 const lock=smoothStep(t,.02,.49),miss=o.ok?0:68*smoothStep(t,.32,.7)
 const a=X+wind*73*(1-lock)+miss,d=Y+92*(1-lock)-miss
 const span=(1-lock)*37+54+miss*.6
 const track=group(a,d,1,seq(4,j=>group(0,0,1,
  line(`M-20 ${-span}H20M0 ${-span-11}V${-span+19}`,c,6),
  `style="rotate:${90*j+(1-lock)*(wind||1)*65}deg"`))+
  C(0,0,span-10,'none',iceD,2)+C(0,0,5,c,inkD,3))
 const q=smoothStep(t,.08,.51)
 const spark=seq(3,j=>{
  const u=Math.max(0,q-j*.095)
  return C(x+52+(a-x-52)*u,b+(d-b)*u-28*wind*Math.sin(u*Math.PI),6-j,c,inkD,2)
 })
 return `<g opacity="${smoothStep(t,.02,.2)*fade}">${track}${q<1?spark:''}</g>`
}

// Damage and ward labels project at the location of the actual contact,
// ahead of any subsequent push. Use the same dimensions for both renderers.
function hitBadge(x,y,dmg,k,ally=true){
 const color=dmg?(ally?'#ffbf90':'#fff4bd'):'#94ffe3'
 const text=dmg?'−'+dmg:'BLOCK',width=dmg?106:145
 const top=Math.max(36,y-25*k)
 return group(x,top,1,
  `<rect x="${-width/2}" y="-28" width="${width}" height="55" rx="14" fill="#081529" stroke="${color}" stroke-width="3"/>`+
  sign(0,16,text,color,dmg?47:35,`data-damage="${dmg}"`),
  `opacity="${1-between(k,.74,1)}"`)
}
function impactRing(x,y,dmg,k){
 const c=dmg?'#ffb380':'#91ffe2',radius=53+29*k
 return group(x,y,1,
  E(0,0,radius,18,'none',c,7)+
  (dmg?seq(6,i=>group(0,0,1,P(`M-6 ${-radius+8}l6 -25l6 25z`,c,inkD,2),`style="rotate:${i*60+25*k}deg"`)):ward(46,-56,.57,c)),
  `opacity="${1-between(k,.4,1)}"`)
}
function incomingArt(r,o,t){
 const k=impactProgress(t)
 if(k<=0||k>=1||!o.ok)return ''
 return o.struck.map(([i,d])=>{
  const [x,y]=r.positions[i]
  return impactRing(x,y-15,d,k)+hitBadge(x,y-108,d,k)
 }).join('')
}
function markContacts(list){
 const panel=app.querySelector('.plates [data-impact]')
 if(!motion.matches||!panel)return
 const contacts=new Map()
 for(const o of list)for(const [i,d] of o.struck||[])contacts.set(i,d+(contacts.get(i)||0))
 const rig=stageRig()
 for(const [i,d] of contacts){
  const pos=rig.positions[i]
  if(!pos)continue
  const [x,y]=pos
  const c=d?'#ffc691':'#93ffe9',label=d?'−'+d:'BLOCK'
  const half=rig.plan.span/2-6,w=d?77:116
  panel.insertAdjacentHTML('beforeend',group(x,y,1,
   E(0,-8,59,13,'none',c,5)+
   rectPlate(-half,-36,w,40,'#061526',c,9)+sign(w/2-half,-5,label,c,d?33:30),
   `data-last-hit="${i}" data-absorbed="${d===0}"`))
 }
}
