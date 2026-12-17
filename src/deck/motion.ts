import type { Vector3 } from 'three'
import { V, link, hump, ease, span, sides, type Phase } from './shop'
import type { Hero } from './crew'
import type { Monster } from './foes'

// Closed-form impulse response of a damped spring, sampled in seconds. A slow
// frame cannot accumulate simulation error or make the recoil drift.
export function spring(seconds:number, speed=19, damping=7){
  return seconds>0 ? Math.sin(seconds*speed)*Math.exp(-seconds*damping)*1.62 : 0
}
export function reach(p:Phase,id:number) {
  return p.op==='return'||(['strike','skill'].includes(p.op)&&[0,2,4].includes(id))
}
const style=[
  // upper arm, forearm, held angle at rest
  [-1.22,.91,.61],[-1.28,1.08,1.38],[-.83,.56,.24],[-1.16,.85,.14],
  [-1.46,1.33,.68],[-.97,1.1,1.14],[-1.03,1.02,0],[-1.21,.96,.53],
]

function footwork(a:Hero, distance:number, pace:number, gait:number, lean:number, bend:number, lift:number, heading:Vector3){
  const turn=-a.root.rotation.y
  const forward=heading.clone().applyAxisAngle(V(0,1,0),turn)
  const bob=Math.abs(Math.sin(pace*Math.PI))*gait
  a.hip.position.set(lean*5,42-bend*11-4*bob+lift,0)
  for(const [index,s] of sides.entries()){
    const {boot,thigh,shin,knee}=a.legs[index]
    // Alternate stance and swing. During stance the boot travels back one
    // stride relative to the hip so it stays put on the deck.
    const u=(pace+index)%2
    const swing=u>=1
    const stride=(swing?ease(u,1,2)-.5:.5-u)*distance*gait
    const up=(swing?Math.sin((u-1)*Math.PI)*14:0)*gait
    boot.position.set(s*17,6+up+lift,s*5)
    boot.position.addScaledVector(forward,stride)
    boot.rotation.set(-up*.017,s*.15,0)
    const hip=V(s*12,0,0).add(a.hip.position)
    const ankle=boot.position.clone().add(V(0,6,-2))
    const line=ankle.clone().sub(hip)
    const height=Math.sqrt(Math.max(0,19*19-line.lengthSq()/4))
    const pole=V(s*.28,0,1)
    if(line.lengthSq()>0)pole.addScaledVector(line,-pole.dot(line)/line.lengthSq()).normalize()
    knee.position.lerpVectors(hip,ankle,.5).addScaledVector(pole,height)
    link(thigh,hip,knee.position,9)
    link(shin,knee.position,ankle,8)
  }
}

export function stance(a:Hero, home:Vector3, dest:Vector3, p:Phase|undefined, t:number, time:number, hit:number, down:boolean, width:number) {
  const {id,arms,root}=a
  const skill=p?.op==='skill', walk=p?.op==='walk', melee=p&&reach(p,id)
  const parry=p?.op==='guard'||p?.op==='riposte'
  const load=p?hump(t,0,.32):0, recovery=p?hump(t,.52,1):0
  const drive=p?ease(t,.18,.5)-ease(t,.57,.98):0
  const through=p?ease(t,.25,.51)-ease(t,.66,.97):0
  const breath=Math.sin(time*.0029+id)*.035
  const dir=dest.clone().sub(home)
  dir.y=0
  const length=dir.length()
  dir.normalize()
  let travel=0, gait=0, phase=0, rise=0, bend=load*.64, lean=.04, twist=.34
  let stride=Math.min(38,length/2)
  let [upper,lower,angle]=style[id]
  let off=-1.24, second=.64, other=2.1
  if(walk){
    const push=p.title.startsWith('Squall')
    const long=length>255
    // A long diagonal crosses several body lengths. Spring off the rear
    // foot, carry momentum through the gap, then plant the lead boot.
    if(push||long){
      const air=span(t,.17,.76)
      const take=ease(t,.03,.24), land=ease(t,.69,.97)
      travel=.065*take+.87*air+.065*land
      rise=(push?75:157)*air*(1-air)
      bend=.67*hump(t,0,.24)+.9*hump(t,.69,1)
      gait=hump(t,.06,.96)
      phase=take+.57*air+.43*land
      stride=38
    }else{
      travel=ease(t,.035,.965)
      const count=Math.ceil(length/42)
      stride=length/count
      phase=travel*count
      gait=ease(t,0,.13)-ease(t,.87,1)
      bend=.4*hump(t,.71,.99)
    }
    const swing=Math.sin(phase*Math.PI)*gait
    twist+=(Math.atan2(dir.x,dir.z)-.34)*gait
    lean=(push?-.44:.26)*gait
    upper+=swing*.61
    off+=swing*.67
  }else if(p&&melee){
    const charge=ease(t,.105,.46)-ease(t,.585,.98)
    const close=[115,86,94,85,81,91,89,87][id]
    // A lateral stance keeps the blade's contact legible even for a
    // cross-deck approach viewed from above.
    const stop=dest.clone().add(V(-close,0,0))
    const edge=stop.x < -width/2+85
    stop.x=Math.max(-width/2+83,stop.x)
    if(edge)stop.z+=145
    else stop.z+=32
    stop.y=0
    dir.copy(stop).sub(home).normalize()
    root.position.lerpVectors(home,stop,charge)
    phase=charge*4
    rise=12*(hump(t,.115,.45)+hump(t,.61,.955))
    gait=hump(t,.08,.48)+hump(t,.58,.99)
    const strike=ease(t,.255,.5)-ease(t,.58,.93)
    lean=-.43*load+.48*strike
    twist-=.19*strike
    if(edge)lean-=.24*strike
    upper+=2.6*load+1.24*strike
    lower-=.83*strike
    angle+=1.96*load-.59*strike-.78*recovery+(edge?.74:.18)*strike
    if(p.op==='return'){
      upper-=1.1*load
      angle-=2.7*load
      twist+=.89*load
    }else if(id===0&&skill){
      // Iron wake leads with the shield.
      twist+=.54*strike
      off+=2.9*strike
      second+=1.1*strike
      other+=1.1*strike
      upper-=1.08*strike
      bend+=.62*strike
    }else if(id===2){
      const cross=skill?hump(t,.41,.8):0
      twist-=1.75*cross
      off+=2.78*cross
      other-=2.7*cross
      angle-=.95*cross
      rise+=skill?18*hump(t,.16,.59):0
    }else if(id===4){
      rise=(skill?42:16)*hump(t,.14,.56)
      if(skill)twist+=Math.PI*2*ease(t,.12,.52)
      upper+=.74*strike
      angle-=.43*strike
      bend+=.61*hump(t,.45,.74)
    }
  }else if(parry){
    bend=.88*drive
    lean=-.23*drive
    upper+=1.4*drive
    angle+=1.12*drive
    off+=1.1*drive
    other-=1.45*drive
    twist-=.64*drive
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
    }else if(p.op==='snip'){
      other-=1.6*through
      upper+=Math.sin(t*23)*drive*.77
      off+=1.41*drive
    }else if(id===1||id===5){
      const cast=skill?hump(t,.04,.89):0
      upper+=1.43*cast
      angle+=.76*cast
      off+=cast*(id===5?2.36:1.04)
      rise=cast*(id===5?24:8)
      twist+=id===5?-.95*through:.42*load
    }else if(id===3){
      const kick=hump(t,.24,.47)
      upper+=skill?1.69*load:.51*kick
      angle+=skill?1.12*load:.5*through
      lean-=.52*kick
      off+=skill?2.57*drive:.94*through
    }else if(id===6){
      upper+=.28*drive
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
    }
  }
  if(!melee)root.position.lerpVectors(home,dest,travel)
  root.rotation.y=twist
  if(down){bend=1.6;lean=.74}
  root.position.x-=hit*15
  lean-=hit*.58
  bend+=hit*.75
  footwork(a,stride,phase,gait,lean,bend,rise,dir)
  a.chest.rotation.set(breath,-.13*load,-lean)
  a.head.rotation.set(-.14+breath-hit*.28,.14+load*.25,lean*.41-hit*.18)
  const lag=p?spring((t-.52)*.85,17,5):0
  a.cape.rotation.set(.24+.67*gait+.48*load+hit*.33+lag*.3,-.32+breath*2,.15*recovery+lag*.22)
  a.tail.rotation.set(0,.35+breath*3+drive*.48,-.1+breath*4+load*.71)
  for(const [i,s] of sides.entries()){
    const arm=arms[i], u=i?upper:off, l=i?lower:second
    arm.shoulder.rotation.set(0,-s*.15,s*(u+breath+hit*.63))
    arm.elbow.rotation.set(0,-s*.29,s*l)
    arm.tool.rotation.y=(!i&&id===0&&skill)?-drive*1.41:0
    arm.tool.rotation.z=(i?angle:other)-s*(u+l)
  }
}

export function hover(e:Monster,home:Vector3,target:Vector3,p:Phase|undefined,t:number,time:number,hit:number,down:boolean){
  const claw=p?.title.includes('Claw'), crash=p?.title.includes('Crush')
  const flap=Math.sin(time*.005+e.type)
  const load=p?hump(t,0,.34):0, strike=p?ease(t,.21,.5)-ease(t,.56,.97):0
  const close=target.clone().add(V(57,17,0))
  e.root.position.lerpVectors(home,close,(claw||crash)?strike:0)
  e.root.position.x+=hit*23
  e.root.position.y+=flap*4+load*(crash?35:13)+hit*8
  if(down)e.root.position.y-=25
  e.body.rotation.set(.15+load*.45,-.34+load*.47,-.19*load+.51*hit+.42*strike+(down?1.15:0))
  e.skull.rotation.set(-.2-.34*load+.17*strike,-.11,flap*.04)
  e.jaw.rotation.x=.14+load*.88+strike*.45
  for(const [i,s] of sides.entries()){
    const {wing,tip,claw:talon}=e.fins[i]
    wing.rotation.set(.18,s*(.18+.36*flap+hit*.63),s*(flap*.17+load*.58-strike*.58))
    tip.rotation.set(0,s*flap*.24,s*(flap*.19+.45*load))
    talon.rotation.z=s*(.25+load*1.52-strike*(claw?1.5:.76))
  }
}
