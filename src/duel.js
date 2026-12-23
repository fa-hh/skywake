const motion=matchMedia('(prefers-reduced-motion: reduce)')
let raf=0,busy=false
const tr=(x,y,a=0)=>`translate(${x} ${y}) rotate(${a})`

const restGrip=[-77,-86,-70,-54,-72,-86,-24,-43]
function pose(r,n,q={},time=0,t=0){
 const {x=0,y=0,step=0}=q
 const walk=!!q.walk,phase=q.road?q.travel*q.road.beats:0
 const body=Fleet.poise(n,time,t,walk,phase)
 const idle=walk?1:body.rest,deg=180/Math.PI
 const forward=q.back?-1:1
 // Blend from the actual guard on both sides of the action. The weapon
 // remains under the contact solver throughout the middle of the stroke.
 const joint=(rest,value=rest)=>rest*idle+value*(1-idle)
 const lean=joint(3,q.lean)+body.lean*deg*forward
 const head=joint(0,q.head)+deg*(body.head-.4*body.lean)
 const knee=joint([2,0,9,3,10,0,3,4][n],q.knee)+body.sink
 const flow=joint(0,q.flow)+deg*(body.flow+.5*body.yaw)
 const arm=joint([47,38,61,36,64,28,109,52][n],q.arm)-deg*body.arm
 const off=joint([132,129,168,91,144,128,119,109][n],q.off)+deg*body.off
 const elbow=joint([-19,-43,-34,-10,-15,-40,-23,-38][n],q.elbow)-deg*(body.fore+.42*body.arm)
 const wrist=joint(restGrip[n],q.wrist)-deg*body.edge
 const set=(p,t)=>r[p].setAttribute('transform',t)
 set('actor',tr(200+x,276+y))
 set('shade',tr(200+x,276)+` scale(${Math.max(.5,1+y*.005)} 1)`)
 const offset=[1,-4,8,5,10,-4,1,-2][n]
 set('spine',tr(body.shift,-67+knee,lean+offset+body.yaw*14))
 set('head',`rotate(${head} 5 -61)`)
 set('ribbon',`rotate(${flow} -10 -54) scale(.8 1)`)
 set('tail',tr(body.shift,-67+knee,flow*.7)+' scale(.82 1)')
 let stringHand
 if(n===6&&r.string){
  r.string.setAttribute('d','M-14 -64L'+(-18-(q.draw||0)*49)+' 0L-14 64')
  set('shaft',tr(-49*(q.draw||0),0))
  r.shaft.style.opacity=String(1-(q.loose||0))
  // Solve the other arm in spine coordinates. The two string segments,
  // arrow and drawing hand meet at the same nock until the release.
  const reach=.89*(-18-49*(q.draw||0)),angle=(wrist-lean)/deg
  const dx=36+32*Math.cos(arm/deg)+34*Math.cos(elbow/deg)+reach*Math.cos(angle)
  const dy=32*Math.sin(arm/deg)+34*Math.sin(elbow/deg)+reach*Math.sin(angle)
  const length=Math.max(2.001,Math.min(66,Math.hypot(dx,dy)))
  const bearing=Math.atan2(dy,dx)
  const bend=Math.acos((length*length-32*32-34*34)/(2*32*34))
  const upper=bearing+Math.atan2(34*Math.sin(bend),32+34*Math.cos(bend))
  stringHand={a:upper*deg-18,b:(upper-bend)*deg-18,
   weight:q.draw==null?idle:1-(q.loose||0)}

 }
 soles(r,knee,step,q.road,q.travel,q.scale,n,body.shift,walk)
 for(let i of [-1,1]){
  // Lead the shield with the elbow, lift the reverse knife clear of
  // the boards and keep the drawing hand ahead of the back shoulder.
  let a=i===1?arm:off
  let b=i===1?elbow:joint([152,78,144,62,107,158,2,12][n],q.backElbow??78)+body.off*27
  if(i<0&&stringHand){
   a+=(stringHand.a-a)*stringHand.weight
   b+=(stringHand.b-b)*stringHand.weight
  }
  const w=i===1?wrist:joint(n===2?203+flow:n===1?-19:-6,q.backGrip??(n===2?150+flow:n===1?-19:-6))
  set('arm'+i,tr(i*[27,22,19,24,20,19,18,25][n],-43,a+(i===1?0:[-16,3,-27,4,9,-14,18,8][n])))
  set('elbow'+i,tr(32,0,b-a))
  set('hand'+i,tr(34,0,w-b-lean)+' scale(.89)')
 }
}
function idle(){idleCompany()}
motion.addEventListener('change',()=>{if(!busy)idle()})
function ward(x,y,k,color){
 return group(x,y,k,P('M0 -79L45 -57V10Q41 52 0 80Q-42 52 -45 10V-57Z',color+'55',iceD,4)+P('M0 -68L36 -49V8Q32 47 0 67Q-33 47 -36 8V-49Z','none',color,5)+compass(41,color))
}
function runes(x,y,r,c,t){
 return group(x,y,r,C(0,0,85,c+'2a',c,4)+compass(99,iceD,false)+seq(8,i=>P('M0 -104L6 -89L0 -72L-6 -89Z',c,'none',1,`transform="rotate(${i*45})"`)),`transform-origin="0 0"`).replace('scale('+r+')','scale('+r+') rotate('+t+')')
}
const clamp=v=>Math.max(0,Math.min(v,1)),between=(t,a,b)=>clamp((t-a)/(b-a)),wave=(t,a,b)=>Math.sin(Math.PI*between(t,a,b))
// The first contact frame also owns the first readable damage frame.
const contact=.5
const recoil=t=>t<contact?0:wave(t,contact-.012,.89)
const impactProgress=t=>t<contact?0:.012+.988*between(t,contact,1)
function flash(x,y,c,p,damage){
 if(p<=0||p>=1)return ''
 const burst=seq(14,i=>{
  let u=(i+1)*Math.PI*2/14,d=(20+90*p)*(i%2?.77:1.32)
  return group(x+Math.cos(u)*d,y+Math.sin(u)*d,1-p,P('M-28 0L0 -5L18 0L0 5Z',i%3?c:iceD,'none',1,`transform="rotate(${u*180/Math.PI})"`))
 })
 return burst+`<g opacity="${1-between(p,.6,1)}">${C(x,y,17+p*74,'none',c,10*(1-p))}<text data-damage="${damage}" x="${x}" y="${Math.max(52,y-34-46*p)}" fill="${iceD}" stroke="${inkD}" stroke-width="8" paint-order="stroke" font-size="${damage?56:37}" font-weight="700" text-anchor="middle">${damage?'−'+damage:'BLOCK'}</text></g>`
}
function arc(x,y,a,s,c,flip=1){
 return `<g transform="${tr(x,y,a)} scale(${s} ${s*flip})">${P('M-43 -108Q163 -56 62 111Q103 -31 -43 -108Z',c+'b9')}${P('M-43 -108Q163 -56 62 111Q138 -41 -43 -108Z',iceD)}</g>`
}

// Anticipate, load and recover on the same contact clock as the deck rigs.
// Angles are in the local frame of each arm. The feet still follow the road.
function flourish(id,q,t,skill,landed){
 const brace=wave(t,.03,.3),throwing=smoothStep(t,.13,.224)-smoothStep(t,.26,.56)
 const press=smoothStep(t,.31,.49)-smoothStep(t,.53,.74)
 const rebound=wave(t,.51,.73)-.38*wave(t,.73,.94)
 const stop=wave(t,.22,.46)
 const strength=[1.25,.78,.62,.9,.84,.42,.71,.64][id]
 const tune=(key,value,u)=>q[key]+=(value-q[key])*u
 q.lean+=strength*(-12*brace+8*press-6*rebound)
 q.knee+=strength*(12*brace+8*press-5*rebound)
 q.flow+=17*rebound
 q.head-=10*press
 if([0,2,4].includes(id)){
  const miss=landed?0:-35
  tune('arm',skill&&id===0?36:4,press)
  tune('elbow',-8,press)
  tune('wrist',miss+(id===4?-7:4),press)
  q.wrist+=23*rebound
  if(id===0&&skill){tune('off',-9,press);q.backElbow=78-86*press}
  if(id===2&&skill){
   const slash=wave(t,.45,.72)
   q.backElbow=78-110*slash
   q.backGrip=150-171*slash
   tune('off',-13,slash)
  }
  if(id===4&&skill)q.y-=34*wave(t,.26,.48)
 }else if(id===1){
  q.off-=76*throwing
  q.wrist+=38*throwing-17*rebound
  q.knee+=12*stop
 }else if(id===3){
  q.x+=27*stop
  q.y+=12*stop
  q.lean-=11*stop
  tune('arm',-8,throwing)
  tune('elbow',-4,throwing)
  tune('wrist',skill?-24:-2,throwing)
  q.off-=54*throwing
 }else if(id===5){
  q.flow-=36*stop
  q.arm-=52*brace
  q.off-=116*press
  q.wrist+=33*throwing
 }else if(id===6){
  const reach=smoothStep(t,.022,.17)-smoothStep(t,.42,.85)
  q.draw=smoothStep(t,.022,.19)-smoothStep(t,.194,.23)
  q.loose=smoothStep(t,.22,.23)-smoothStep(t,.82,.97)
  q.x+=28*stop
  tune('arm',0,reach)
  tune('elbow',-4,reach)
  tune('wrist',-5,reach)
  q.off=116-95*reach+39*q.draw
  q.backElbow=78-100*reach
  q.lean+=8*reach-5*stop
 }else if(id===7){
  const pluck=Math.sin(t*(skill?37:19))*wave(t,.01,.9)
  q.backElbow=78-77*press+31*pluck
  q.off-=18*pluck
  q.wrist+=21*pluck
  q.head+=11*pluck
 }
}

// Convert the shared pose (radians, positive Y up) to SVG joint angles.
function articulate(id,form,q,t){
 const a=Fleet.phrase(id,t,form),deg=180/Math.PI
 q.lean+=a.lean*deg
 q.knee+=a.knee*16
 q.y-=a.lift
 q.arm-=a.arm*deg*.82
 q.elbow-=a.elbow*deg+a.grip*.85
 q.wrist-=a.hand*deg+a.grip*1.25
 q.off+=a.off*deg*.71
 q.flow+=a.yaw*22
 q.head-=a.lean*26
}
