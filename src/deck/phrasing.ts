import { ease, hump, type Phase } from './shop'

// The two alternate passes are authored in the rig's sagittal plane.
// The same offsets drive the SVG joints. Everything falls back to zero
// at rest. The last part of the swing is locked by the contact solver.
export function phrase(id:number,t:number,form=0){
  const high=form===1
  const side=high?1:-1
  const prep=hump(t,high?.035:.09,high?.445:.475)
  const reach=ease(t,.06,.215)-ease(t,.34,.61)
  const follow=hump(t,.51,high?.91:.985)
  const flick=hump(t,.63,.94)
  const rest={lean:0,knee:0,yaw:0,arm:0,elbow:0,hand:0,off:0,grip:0,lift:0}
  if(!form)return rest
  // The blade still meets the same collision volume. Change guard,
  // stance height and the edge of that volume used for the contact.
  const brace=hump(t,.365,.667)
  const point=side*brace
  const s=side*prep,finish=side*follow
  switch(id){
    case 0: // shoulder cleave / low guard rising into the shield
      return {lean:-.29*s+.21*finish-.11*point,knee:(high?.12:.92)*prep+.32*follow+(high?.08:.72)*brace,
        yaw:.72*s-.46*finish,arm:1.16*s-.68*finish,elbow:-.51*s,
        hand:1.51*s-.94*finish,off:-.84*s+.64*finish+.93*point,grip:13*point,lift:0}
    case 1: // high lantern / low orbit, free hand drawing the circle
      return {lean:-.26*s+.19*finish,knee:.55*prep-.16*s,yaw:-.58*s+.45*finish,
        arm:.66*s,elbow:-.22*s,hand:.81*s-.42*finish,off:1.6*s-.67*finish,
        grip:side*19*reach,lift:high?13*reach:0}
    case 2: // cross guard / waist-level backhand
      return {lean:.23*s-.31*finish+.09*point,knee:(high?.26:.95)*prep+.39*flick+(high?.6:.1)*brace,
        yaw:-1.22*s+.92*finish,arm:-1.34*s+.77*finish,elbow:.93*s,
        hand:-1.73*s+1.12*finish,off:1.82*s-.75*finish-1.19*point,grip:-10*point,lift:0}
    case 3: // lob from the shoulder / braced shot from the hip
      return {lean:-.24*s+.28*finish,knee:(high?.24:1.06)*reach+.52*follow,
        yaw:.6*s-.38*finish,arm:.72*s,elbow:.58*s,hand:.47*s-.68*finish,
        off:-.92*s+.81*finish,grip:side*20*reach,lift:0}
    case 4: // hook overhead / ankle sweep, wrist turns over on return
      return {lean:-.31*s+.23*finish-.17*point,knee:.63*prep-.37*s+.61*follow+(high?.13:.86)*brace,
        yaw:.86*s-1.11*finish,arm:1.88*s-.92*finish,elbow:-.63*s,
        hand:2.26*s-1.86*finish,off:-.97*s+.66*finish+1.23*point,grip:14*point,lift:high?18*hump(t,.12,.43):0}
    case 5: // lift the fork and suspend / ground it in a crouch
      return {lean:.28*s-.29*finish,knee:high?.12*prep:1.12*reach,
        yaw:-.85*s+.48*finish,arm:.85*s,elbow:.84*finish,hand:1.28*s,
        off:1.39*s-.54*finish,grip:side*18*reach,lift:high?25*hump(t,.05,.79):0}
    case 6: // lofted draw / low draw from a bent knee
      return {lean:-.25*s+.18*finish,knee:high?.11*prep:1.15*reach+.52*follow,
        yaw:.29*s-.43*finish,arm:.58*s-.74*finish,elbow:-.13*s,
        hand:.64*s+.57*finish,off:.37*s-.79*finish,grip:side*12*reach,lift:0}
    default: // outward strum / pull the soundbox close and rake upward
      return {lean:-.35*s+.33*finish,knee:.5*prep+.39*flick,yaw:1.02*s-.93*finish,
        arm:.94*s-.42*finish,elbow:-.35*s,hand:.93*s-.86*finish,
        off:.45*s+.69*finish,grip:side*17*reach,lift:0}
  }
}

// Keep contact at half time. The quick pass brakes into it, the longer
// pass hangs in anticipation, then accelerates through the last few frames.
export function poseTime(t:number,form=0){
  if(!form||t===0||t===.5||t===1)return t
  return t+(form===1?-.039:.037)*Math.sin(t*2*Math.PI)
}
export function duration(p:Phase,id:number,base:number){
  if(p.op==='center')return 790
  if(p.op==='aim'||p.op==='guard'||p.op==='riposte'||p.op==='snip'||p.op==='interrupt'){
    const beat={aim:545,guard:640,riposte:620,snip:605,interrupt:735}[p.op]
    return beat+[0,70,-40][p.form||0]+[31,52,-19,0,-12,28,21,36][id]+(p.setup!=null?95:0)
  }
  if(!p.form)return base
  const hero=['strike','skill','element','return'].includes(p.op)
  const swing=hero?[126,175,89,129,117,166,123,159][id]:128
  if(base<830)return base+(p.form===1?swing+53:55)
  if(base>1740)return base-(p.form===1?52:swing+64)
  return base+(p.form===1?swing:-Math.round(.7*swing))
}
export function loft(id:number,form=0){
  return !form?0:form===1?[0,52,0,66,0,55,69,55][id]:[0,-21,0,-18,0,-11,-10,-35][id]
}

// Lateral preparation, the snap itself and the settling counter-motion.
// The middle beat has a different sign for left and right appendages.
// Bank before release, twist on contact, counterturn on recovery, lift and reach.
// The rig and paper cutouts use the same local motion in deck coordinates.
const accents:Record<string,[number,number,number,number,number]>={
 pincerCoil:[.95,-.8,.34,18,28],
 seamShot:[-.42,.9,-.35,10,12],
 lowPass:[-.8,.36,-.65,-22,37],
 ventCycle:[.74,-.62,.24,16,26],
 columnSnare:[-.92,.45,-.43,12,16],
 anchorBite:[.28,-.45,.19,-7,35],
 drawAcross:[.86,-1,.46,22,12],
 boltLine:[-.66,.49,-.13,0,9],
 markingShot:[.54,-.27,.13,0,-12],
 braceAfterShot:[-.18,.85,-.37,0,3],
 diagonalDive:[.82,-.68,.37,35,41],
 veilCast:[-.61,.24,-.44,-17,-8],
 returnSweep:[-.98,.91,-.56,13,35],
 offsetPulse:[.71,-.62,.29,17,10],
 chargeProbe:[-.39,.36,-.17,-12,28],
 coreRelease:[-1,1,-.38,29,6]
}
export function windup(form=0,t:number,variant?:string){
 const sign=form===1?1:form===2?-1:0
 const load=hump(t,.02,.43),swing=hump(t,.31,.66),finish=hump(t,.55,.95)
 const wind=sign*load,strike=sign*swing,settle=sign*finish
 const spin=wind-.71*strike+.36*settle
 const move=variant&&accents[variant]
 if(!move)return {wind,strike,settle,turn:spin,lift:0,reach:0}
 const [bank,twist,returning,height,path]=move
 return {wind,strike,settle,turn:bank*load+twist*swing+returning*finish+.29*spin,
  lift:height*(load-.42*swing+.26*finish),reach:path*(swing-.36*load)}
}
