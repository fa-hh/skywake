import { footfall, poise } from './character'
import { signal } from './signals'
import { Quaternion, type Vector3 } from 'three'
import { approach, Course } from './path'
import { V, link, hump, ease, sides, type Phase } from './shop'
import type { Hero } from './crew'
import { phrase, windup } from './phrasing'
import type { Monster } from './foes'

// Closed-form impulse response of a damped spring, sampled in seconds. A slow
// frame cannot accumulate simulation error or make the recoil drift.
export function spring(seconds:number, speed=19, damping=7){
  return seconds>0 ? Math.sin(seconds*speed)*Math.exp(-seconds*damping)*1.62 : 0
}
export const hitWeight=(damage:number)=>damage?Math.min(1.65,.32+.083*damage):.16

export function reach(p:Phase,id:number) {
  return p.op==='return'||(['strike','skill'].includes(p.op)&&[0,2,4].includes(id))
}
const style=[
  // upper arm, forearm, held angle at rest
  [-1.22,.91,.61],[-1.28,1.08,1.38],[-1.21,.88,.84],[-1.32,.93,.32],
  [-1.46,1.24,.82],[-.97,1.1,1.14],[-1.03,1.02,0],[-1.21,.96,.53],
]

// Half stance, stagger, resting lean, crouch, cadence, free arm and turn.
const stances=[
  [20,8,.01,.14,1,.23,.04], [12,3,-.08,0,.72,.05,-.13],
  [18,9,.21,.65,1.27,-.55,.29], [16,3,.12,.19,1.1,.38,-.16],
  [17,8,.24,.68,1.46,-.31,-.27], [13,4,-.08,.04,.68,.67,.06],
  [15,11,.05,.1,.79,-.08,.4], [19,2,-.04,.26,1.17,.41,-.17],
]

type Run={road:Course, count:number, phase:number, walk:boolean}
function gait(road:Course,u:number,walk:boolean):Run{
  const count=road.beats||2
  const phase=u*count
  return {road,count,phase,walk}
}

// Lock the supporting sole in world space. During swing interpolate between
// the previous and next landing, then solve the two-bone leg to the ankle.
function footwork(a:Hero,run:Run|undefined,lean:number,bend:number,lift:number,shift:number){
  const turn=-a.root.rotation.y
  const bob=run&&!run.walk?Math.sin(run.phase*Math.PI)**2:0
  a.hip.position.set(lean*11+shift,55-bend*11-3*bob+lift,0)
  for(const [index,s] of sides.entries()){
    const {boot,thigh,shin,knee}=a.legs[index]
    let up=0,roll=0
    // Feet hold their world heading as the chest winds up and recovers.
    const rest=V(s*stances[a.id][0],0,s*stances[a.id][1]).applyAxisAngle(V(0,1,0),.34)
    boot.position.copy(rest).applyAxisAngle(V(0,1,0),turn)
    boot.position.y=6+lift
    if(run){
      const {road,count,phase,walk}=run
      const step=footfall(a.id,index,count,phase,road.length,walk)
      const anchor=road.at(step.from).lerp(road.at(step.to),step.swing)
      // Let the heel trail the moving hip, easing back to the world
      // anchor before contact. Never scale the supporting leg's offset.
      const offset=anchor.sub(a.root.position)
      up=step.up
      roll=step.roll
      offset.multiplyScalar(1-.94*ease(up,0,9)).clampLength(0,39)
      offset.add(rest)
      offset.applyAxisAngle(V(0,1,0),turn)
      boot.position.set(offset.x,6+up+lift,offset.z)
    }
    boot.rotation.set(-.56*roll,s*.13+.34+turn,0)
    const hip=V(s*12,0,0).add(a.hip.position)
    const ankle=boot.position.clone().add(V(0,6,-2))
    const line=ankle.clone().sub(hip)
    // Round the transition into extension instead of snapping the knee
    // straight as it crosses the reach of the two links.
    const spare=25*25-line.lengthSq()/4
    const height=Math.sqrt((spare+Math.hypot(spare,16))*.5)
    const pole=V(s*.28,0,1)
    if(line.lengthSq()>0)pole.addScaledVector(line,-pole.dot(line)/line.lengthSq()).normalize()
    knee.position.lerpVectors(hip,ankle,.5).addScaledVector(pole,height)
    link(thigh,hip,knee.position,8)
    link(shin,knee.position,ankle,7)
  }
}

export function stance(a:Hero, home:Vector3, dest:Vector3, p:Phase|undefined, t:number, time:number, hit:number, down:boolean, width:number) {
  const {id,arms,root}=a
  const skill=p?.op==='skill', walk=p?.op==='walk', melee=p&&reach(p,id)
  const ready=signal(id,p,t)
  const load=p&&!walk?hump(t,0,.32):0, recovery=p&&!walk?hump(t,.52,1):0
  const drive=p&&!walk?ease(t,.18,.5)-ease(t,.57,.98):0
  const through=p?ease(t,.25,.51)-ease(t,.66,.97):0
  const [, ,pitch,knee,tempo,free,yaw]=stances[id]
  const breath=Math.sin(time*.0029*tempo+id)*.023
  let rise=0, bend=load*.64, lean=.04, twist=.34
  let run:Run|undefined
  let [upper,lower,angle]=style[id]
  let off=-1.24, second=.64, other=2.1
  root.position.copy(home)
  if(walk){
    const push=/^(Squall|Crosswind)/.test(p.title)
    const road=p.road||new Course([home,dest])
    const travel=road.progress(t,true,id)
    run=gait(road,travel,true)
    root.position.copy(road.at(travel))
    const direction=road.at(travel+.06).sub(road.at(travel-.06))
    const weight=ease(t,0,.14)-ease(t,.86,1)
    // Bound heading as a path bends behind another actor. The sine
    // projection has no discontinuity when the heading passes vertical.
    const heading=direction.normalize()
    twist+=(heading.x*.73-.34)*weight
    if(push)lean-=.49*weight
    bend=0
  }else if(p&&melee){
    const road=p.road||new Course([home,approach(dest,id,width)])
    const edge=dest.x-road.at(1).x<62
    const retreat=t>.5
    const end=id===0?.428:id===2?.391:.415
    const charge=road.progress(t,false,id)
    run=gait(road,charge,false)
    root.position.copy(road.at(charge))
    const pump=Math.sin(run.phase*Math.PI)
    const attack=ease(t,.32,.5)-ease(t,.57,.79)
    const prep=ease(t,.13,.33)-ease(t,.33,.495)
    const moving=hump(t,.055,end)**2+hump(t,.59,.98)**2
    lean+=(retreat?-.16:.22)*moving+.37*attack-.21*prep
    twist-=.18*attack
    upper+=.38*pump+.90*attack
    off-=.38*pump
    lower-=.54*attack
    bend=.3*moving+.44*hump(t,.41,.61)
    angle+=edge?.8*attack:.18*attack
    if(p.op==='return'){
      upper-=1.1*prep
      angle-=2.7*prep
      twist+=.89*prep
    }else if(id===0){
      off+=1.02*moving+.7*prep
      twist+=.26*moving
      bend+=.48*hump(t,.54,.79)
      // Brin winds up over his shoulder. Iron wake plants both feet and
      // turns the shield into the blow instead of leading with the sword.
      if(skill){
        twist+=.56*attack
        off+=2.9*attack
        second+=1.1*attack
        other+=1.1*attack
        upper-=1.1*attack
        bend+=.48*attack
      }else{
        const cleave=ease(t,.39,.514)-ease(t,.57,.74)
        upper+=2.05*prep+.25*attack
        angle+=1.56*prep-.57*cleave-.24*recovery
        twist+=.68*prep-.36*cleave
      }
    }else if(id===2){
      const cross=skill?hump(t,.47,.68):0
      twist+=pump*.27*moving
      lean+=.2*moving-.23*hump(t,.57,.72)
      bend+=.48*moving
      bend+=.43*prep
      upper+=.62*prep+.5*attack
      angle-=.58*prep+.92*attack+.95*cross
      twist+=.72*prep-1.6*cross
      off+=2.84*cross
      other-=2.7*cross
      lean+=.24*attack-.37*cross
    }else if(id===4){
      const hook=ease(t,.38,.5)-ease(t,.55,.69)
      const vault=hump(t,.25,.465)
      rise=(skill?24:0)*vault
      twist-=.83*hump(t,.52,.78)
      off+=1.03*hook
      lean+=.26*moving
      if(skill)twist+=1.82*(ease(t,.21,.445)-ease(t,.445,.69))
      else twist-=.51*prep
      upper+=1.2*hook-1.43*prep
      angle-=1.52*prep+.56*hook
      bend+=.67*hump(t,.42,.65)
    }
    if(edge)lean-=.25*attack
  }else if(ready){
    bend=ready.bend
    lean+=ready.lean
    upper+=ready.right
    off+=ready.left
    lower+=ready.fore
    angle+=ready.edge
    other+=ready.wrist
    twist+=ready.yaw
  }else if(p){
    lean+=-.25*load+.23*through
    upper+=.72*drive
    lower-=.33*through
    angle+=.73*load-.79*through
    if(p.op==='element'){
      if(p.element===0){
        upper+=1.72*load
        off+=1.47*drive
        twist-=1.04*drive
        angle+=.95*load
        bend+=.48*hump(t,.36,.67)
      }else if(p.element===1){
        // Open both arms, then set the back foot against the frost recoil.
        upper+=.74*load
        off+=2.31*drive
        twist+=.35*drive
        angle+=.76*through
        lean-=.54*hump(t,.28,.66)
      }else{
        upper+=1.8*drive
        off+=2.43*load
        rise=17*hump(t,.13,.8)
        twist+=.76*Math.sin(13*t)*drive
        angle+=1.44*drive
      }
    }else if(id===1||id===5){
      const cast=skill?hump(t,.04,.89):0
      upper+=1.43*cast
      angle+=.76*cast
      off+=cast*(id===5?2.36:1.04)
      if(id===1){
        const hold=ease(t,.04,.22)-ease(t,.4,.53)
        angle+=hold*.67
        lean-=.19*hold
        second+=.52*hold
      }else{
        rise=cast*24
        upper+=.76*hump(t,.21,.52)
        other-=1.04*through
      }
      twist+=id===5?-.95*through:.42*load
    }else if(id===3){
      const kick=hump(t,.24,.47)
      upper+=skill?1.69*load:.51*kick
      angle+=skill?1.12*load:.5*through
      lean-=.52*kick
      second+=.88*hump(t,.06,.28)
      twist+=.69*hump(t,.25,.6)
      off+=skill?2.57*drive:.94*through
    }else if(id===6){
      const pull=ease(t,.05,.26)-ease(t,.4,.47)
      upper+=.28*drive
      angle+=.43*pull
      other-=1.12*pull
      bend+=.38*pull
      upper-=.66*hump(t,.45,.61)
      angle+=.8*through
      off+=1.45*load
      second+=.96*load
      twist+=.75*load-.62*through
      lean-=.29*recovery
    }else if(id===7){
      const pluck=Math.sin(t*(skill?37:19))*drive
      off+=1.39*drive+.38*pluck
      second+=.83*through
      angle+=.85*through+.14*pluck
      twist-=.68*drive
      bend=.45*drive
      lean+=.35*Math.sin(8*t)*through
      angle+=.6*load
    }
  }
  // Follow through after contact, then settle the wrist and shoulders
  // together. The final pose matches idle even on the last rendered frame.
  if(p&&!walk&&!ready){
    const settle=spring((t-.515)*1.12,18,8)*(1-ease(t,.78,1))
    angle-=.16*settle
    lower+=.12*settle
    lean+=.065*settle
  }
  // Carry long weapons upright between actions. The release blends into
  // the strike pose before contact, including when a hero stands at the rail.
  const carry=p&&!walk?1-ease(t,0,.24)+ease(t,.68,1):1
  angle+=carry*[.78,.09,.43,.65,.26,.45,.16,.79][id]
  upper-=carry*[.11,.1,.09,.12,.08,.23,.39,.19][id]
  lean+=pitch*carry
  bend+=knee*carry
  off+=free*carry
  twist+=yaw*carry
  // Shift over the trailing leg before drive. A resisted stop at the
  // leading foot, followed by a softer counter-rotation, absorbs momentum.
  const attack=p?.op==='strike'||p?.op==='skill'
  const transfer=attack?ease(t,.04,.16)-ease(t,.16,.29):0
  const land=attack?hump(t,.365,.663):0
  const brake=attack?spring(t-.5,21,8)*(1-ease(t,.75,.98)):0
  const mass=[1.16,.63,.79,1,.75,.48,.8,.67][id]
  const trail=attack?hump(t,.55,.88):0
  lean+=mass*(-.155*transfer+.123*land-.16*brake)
  bend+=mass*(.17*transfer+.23*land+.22*brake)
  twist+=mass*(.22*transfer-.16*land+.11*trail)
  angle-=mass*(.27*brake+.23*trail)
  if(skill&&melee&&id!==0)twist*=1-.88*(ease(t,.41,.49)-ease(t,.52,.65))
  const accent=phrase(id,t,attack||p?.op==='element'||p?.op==='return'?p.form:0)
  lean+=accent.lean
  bend+=accent.knee
  twist+=accent.yaw
  rise+=accent.lift
  upper+=accent.arm
  lower+=accent.elbow
  angle+=accent.hand
  off+=accent.off
  const body=poise(id,time,p?t:0,walk,run?.phase)
  lean+=body.lean
  bend+=body.sink/11
  twist+=body.yaw
  upper+=body.arm
  lower+=body.fore
  angle+=body.edge
  off+=body.off
  root.rotation.y=twist
  if(down){bend=1.6;lean=.74}
  root.position.x-=hit*15
  lean-=hit*.58
  bend+=hit*.75
  footwork(a,run,lean,bend,rise,body.shift)
  a.chest.rotation.set(breath,-.13*load,-lean)
  a.head.rotation.set(-.14+breath-hit*.28,.14+load*.25+body.head,lean*.41-hit*.18-body.head*.46+(ready?.head||0))
  const lag=p&&!walk?spring((t-.52)*.85,17,5)*(1-ease(t,.78,1)):0
  a.cape.rotation.set(.24+(run?.24*Math.sin(run.phase*Math.PI)**2:0)+body.flow+.48*load+hit*.33+lag*.3,-.32+breath*2,.15*recovery+lag*.22)
  a.tail.rotation.set(0,.35+breath*3+drive*.48+(id===5?.63*lag:0),-.1+body.flow+breath*4+load*.71)
  for(const [i,s] of sides.entries()){
    const arm=arms[i], u=i?upper:off, l=i?lower:second
    arm.shoulder.rotation.set(0,-s*.15,s*(u+breath+hit*.63))
    arm.elbow.rotation.set(0,-s*.29,s*l)
    arm.tool.rotation.x=0
    arm.tool.rotation.y=i?(id===6?-.24:0)*carry:id===0&&skill?-drive*1.41:0
    arm.tool.rotation.z=(i?angle:other)-s*(u+l)
  }
  handle(a,p,dest,t,accent.grip,body)
}

// Authored and IK rotations can pass through a half turn.
// Choosing the shortest arc per frame flips the bend at that crossing.
// Bisect the authored arc so both halves interpolate in the same direction,
// independent of which frames ran before this one.
function blendGrip(q:Quaternion,target:Quaternion,mix:number){
  if(q.dot(target)<0 && mix<1){
    const mid=new Quaternion(q.x+target.x,q.y+target.y,q.z+target.z,q.w+target.w)
    if(mid.lengthSq()>1e-8){
      mid.normalize()
      if(mix<=.5)return q.slerp(mid,2*mix)
      return q.copy(mid).slerp(target,2*mix-1)
    }
  }
  return q.slerp(target,mix)
}

const bowArmGuide=V(-.4,-.25,1).normalize()
const bowArmGuideRotation=new Quaternion().setFromUnitVectors(V(-1,0,0),bowArmGuide)

// Bend toward a hand target in chest space. The upper and lower arms keep
// their lengths, even when the off hand cannot reach a distant tool.
function grip(a:Hero,i:number,goal:Vector3,mix:number,axis?:Vector3){
  if(mix<=0)return
  const arm=a.arms[i], side=sides[i]
  const to=goal.clone().sub(arm.shoulder.position).clampLength(1,47.8)
  const pole=V(.25*side,-.86,i?-.5:.5)
  pole.addScaledVector(to,-pole.dot(to)/to.lengthSq()).normalize()
  const elbow=to.clone().multiplyScalar(.5).addScaledVector(pole,Math.sqrt(576-to.lengthSq()*.25))
  const along=V(side,0,0)
  const drawArm=a.id===6&&i===0
  const upperDirection=elbow.normalize()
  // The drawing hand can pass directly across the shoulder. Use a
  // forward swing as the reference so this path has no antipodal axis.
  const upper=drawArm?new Quaternion().setFromUnitVectors(bowArmGuide,upperDirection).multiply(bowArmGuideRotation):
    new Quaternion().setFromUnitVectors(along,upperDirection)
  const lowerDirection=to.sub(elbow.multiplyScalar(24)).normalize()
  const upperInverse=upper.clone().invert()
  // The drawing arm folds enough that a chest-space forearm rotation
  // can swing around its antipodal direction. Solve that bend in the
  // upper arm's frame, where the hinge determines the orientation.
  const lower=drawArm?null:new Quaternion().setFromUnitVectors(along,lowerDirection)
  const bend=lower?upperInverse.multiply(lower):
    new Quaternion().setFromUnitVectors(along,lowerDirection.applyQuaternion(upperInverse))
  blendGrip(arm.shoulder.quaternion,upper,mix)
  blendGrip(arm.elbow.quaternion,bend,mix)
  if(axis){
    const held=new Quaternion().setFromUnitVectors(V(1,0,0),axis.normalize())
    const forearm=lower??upper.clone().multiply(bend)
    blendGrip(arm.tool.quaternion,forearm.invert().multiply(held),mix)
  }
}

function handle(a:Hero,p:Phase|undefined,dest:Vector3,t:number,shift:number,body:ReturnType<typeof poise>){
 const attack=p?.op==='strike'||p?.op==='skill'
 const skill=p?.op==='skill'
 const sight=p?.op==='aim'?ease(t,0,.33)-ease(t,.6,.98):0
 const cast=attack?ease(t,.02,.18)-ease(t,.43,.85):sight
 const release=attack?ease(t,.15,.23)-ease(t,.25,.49):0
 const springBack=attack?spring(t-.23,24,9)*(1-ease(t,.53,.9)):0
 const pick=attack?Math.sin(t*(skill?37:19))*cast:0
 const {id,bow,moving,arms,chest}=a
 const socket=arms[1].tool
 const local=(point:Vector3)=>chest.worldToLocal(socket.localToWorld(point.clone()))
 // Bring the prop across the body and solve the support hand against
 // its socket, even between orders. Let go before the attack constraint.
 const hold=p?.op==='walk'&&bow?1:body.rest
 if(hold){
   if(id===6){
     grip(a,1,V(21+8*body.arm,24+16*body.arm,28),hold,V(1,body.edge-.16,.19))
     grip(a,0,local(V(-20,0,0)),hold)
   }else if(id===7){
     grip(a,1,V(21+5*body.arm,22+10*body.arm,28),hold,V(1,.95+body.edge,.17))
     grip(a,0,local(V(-12,13*(body.off-.26),12)),hold)
   }else if(id===3){
     grip(a,1,V(26,22+15*body.arm,25),hold,V(1,.35+body.edge,.3))
     grip(a,0,V(14,18+10*body.off,27),hold)
   }
 }
 if(bow){
   // The string, nock and drawing hand share a point until loose.
   const pull=attack?ease(t,.015,.19)*(1-ease(t,.169,.255)):.83*sight
   const x=-20-39*pull+6*springBack
   const nock=V(x,0,0)
   if(cast){
    grip(a,1,V(55,35+5*springBack+shift,23),cast,V(1,.03+.09*springBack+shift*.021,.18))
    grip(a,0,local(nock),sight||cast*(1-ease(t,.205,.28)))
   }
   for(const [j,s] of sides.entries())link(bow.cords[j],nock,V(1,s*45,0),1.25)
   bow.arrow.position.copy(nock)
   bow.arrow.scale.setScalar(attack?1-ease(t,.223,.239)+ease(t,.78,.96):1)
 }
 if(id===1)moving.rotation.set(.41,cast*2.7,.67+cast*3.1)
 if(id===3)moving.position.x=-11*springBack
 if(id===4)moving.rotation.z=.51*cast
 if(id===5)moving.scale.setScalar(.14+1.6*cast+.41*release)
 if(id===7)moving.rotation.z=.064*pick
 if(sight){
   const up=(p?.line||0)*.44+(p?.form===1?.21:p?.form===2?-.21:0)
   if(id===3||id===0||id===5)grip(a,1,V(51,29+21*up,22),sight,V(1,up,.18))
   if(id===3)grip(a,0,V(20,17+12*up,26),sight)
   if(id===7)moving.rotation.z=.12*Math.sin(t*16)*sight
 }
 if(!attack)return
 if(id===3){
   grip(a,1,V(48-9*springBack,30+7*springBack+shift,24),cast,V(1,(skill?.34:.07)+.35*springBack+shift*.021,.2))
   grip(a,0,V(11,17+shift*.73,26),cast)
 }else if(id===7){
   grip(a,1,V(27,21+shift*.61,30),cast,V(1,.63+shift*.037,.1))
   grip(a,0,local(V(-11,9*pick*(p.form===2?-1:1),15)),cast)
 }else if(id===1||id===5){
   const wand=id===1
   const tip=V(1,shift*.061+(wand?1.65:1.04)-release*(wand?1.03:.91),.22)
   grip(a,1,V(46,27+shift+(wand?12:21)*cast-9*release,19),cast,tip)
   grip(a,0,V(6,(wand?25:47)-shift,31),cast,V(1,.27,.15))
 }else if(id===0||id===2||id===4){
   const strike=ease(t,id===0?.369:.389,.492)-ease(t,.525,.668)
   const miss=p.ok?0:30
   const aim=chest.worldToLocal(dest.clone().add(V(0,miss+shift,9)))
   const point=V(id===0?57:60,25+(id===4?8:0)+shift*.55,16)
   const angle=aim.clone().sub(point)
   if(id===0&&skill){
    grip(a,0,V(21,27+shift*.6,19),strike,V(0,.1+shift*.013,-1))
   }else{
    grip(a,1,point,strike,angle)
    if(id===2&&skill){
     const reverse=ease(t,.49,.572)-ease(t,.586,.708)
     const second=V(20,24,18)
     grip(a,0,second,reverse,aim.sub(second))
    }
   }
 }
}

// Attacks project from the enemy's own airspace. Each creature has a
// distinct posture, wing beat, and follow-through. No body crosses the crew.
export function hover(e:Monster,home:Vector3,p:Phase|undefined,t:number,time:number,hit:number,fall:number){
  const beetle=e.type===0,rook=e.type===1
  const flap=Math.sin(time*(beetle?.003:rook?.008:.0045)+e.type)
  const load=p?hump(t,0,.38):0, strike=p?ease(t,.24,.5)-ease(t,.54,.88):0
  const claw=p?.title.includes('Claw'),crush=p?.title.includes('Crush')
  const rake=claw?strike:0, slam=crush?strike:0, gale=p&&!claw&&!crush?strike:0
  const fold=ease(fall,.04,.68)
  const spin=beetle?1.58:rook?-1.26:2.5
  // Coalbacks brace and tuck. Rooks wheel into a bank. Phantoms coil
  // sideways and unwind like a spring before launching their attack.
  const brace=beetle?load:0,bank=rook?load:0,coil=!beetle&&!rook?load:0
  const stagger=hit*(beetle?.86:rook?1.16:1)
  e.root.position.copy(home)
  e.root.position.x+=stagger*21-44*rake-9*slam+12*gale+32*coil-21*bank
  e.root.position.y+=flap*(beetle?2:6)+load*(crush?29:13)+24*bank-23*brace+stagger*7-34*slam-57*fold+13*hump(fall,.59,.9)
  if(beetle){
    e.root.position.y-=8+7*brace
    e.root.position.x+=14*brace
  }
  if(rook)e.root.position.x-=bank*9
  if(e.type===2)e.root.position.y+=9+6*flap+coil*7
  e.body.rotation.set(.15+load*.41-.5*slam,-.34+load*.47-.67*rake+fold+coil*.88,flap*.04-.74*bank+.41*coil+.48*stagger+.65*rake-.2*slam+spin*fold)
  const {turn,wind,strike:follow}=windup(p?.form,t)
  e.body.rotation.y+=turn*(beetle?.65:.42)
  e.body.rotation.z+=turn*(rook?.58:.35)
  e.root.position.y+=(wind-follow)*(beetle?7:22)
  e.skull.rotation.set(-.2-.34*load+.22*strike+.53*fold,-.11,flap*.04)
  e.jaw.rotation.x=.14+load*.88+strike*.45+fold*.61
  for(const [i,s] of sides.entries()){
    const {wing,tip,claw:talon}=e.fins[i]
    const beat=flap*(beetle?.07:rook?.51:.23)
    wing.rotation.set(.18+slam*.82+brace*.85,s*(.18+beat+stagger*.53),s*(beat+.55*load-.86*slam+gale*.89-1.48*fold))
    if(beetle){
      wing.rotation.y+=s*(.47+brace*.66)
      wing.rotation.z-=s*(.28+brace*.64)
    }
    if(rook){
      wing.rotation.z+=bank*.64-s*.17
      wing.rotation.y-=s*(.12+beat*.55)
    }
    if(e.type===2){
      wing.rotation.z+=s*(.22+coil*.64)
      wing.rotation.y+=s*(.28+coil*.8)
    }
    wing.rotation.z+=turn*.6
    tip.rotation.set(0,s*beat,s*(beat+.45*load+fold))
    talon.rotation.z=s*(.25+load*1.52-rake*(i?1.8:.3)-.73*slam+fold)
  }
}
