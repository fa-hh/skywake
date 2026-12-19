import { Workshop, joint, sides, gold, iron, ivory, sun, V, ease } from './shop'
import type { Vector3 } from 'three'
import { windup } from './phrasing'
import type { Phase } from './shop'

// Each moving part is attached to a joint in the same instanced workshop as
// the crew. The clock and recoil are display inputs only.
type Motion=(clock:number,wind:number,snap:number,fold:number,hit:number,turn:number)=>void
const deep=0x10334b, teal=0x0f9690, foam=0x77ffd4, copper=0xaa4324, scarlet=0xff6725
const violet=0x502376, rose=0xff5d96, arc=0x7ceeff
type Parent=ReturnType<typeof joint>

function wyrm(w:Workshop,body:Parent):Motion{
 const m=w.make.bind(w)
 const scales=Array.from({length:20},(_,i)=>{
  const segment=joint(body)
  const r=6+14*Math.sin(Math.PI*(i+2)/26)
  m(segment,'facet',i%3?teal:deep,0,0,0,r+2,r,r)
  m(segment,'cuff',i%4?foam:gold,0,-r*.32,0,r+2,5,r+2)
  if(i%2)m(segment,'cone',gold,0,0,-r,6,23,6).rotation.x=-1.24
  return segment
 })
 const head=joint(body),jaw=joint(head,2,-7,8)
 m(head,'facet',deep,0,0,0,31,24,26)
 m(head,'facet',teal,-14,8,7,30,19,23)
 m(head,'cuff',deep,-26,0,12,16,16,23)
 m(jaw,'facet',teal,-17,-5,2,24,10,17)
 for(const s of sides){
  m(head,'cone',gold,16*s,24,-6,9,47,10).rotation.z=-.66*s
  m(head,'jewel',foam,26*s,8,0,15,27,6).rotation.z=-s*1.04
  m(head,'jewel',iron,-12+13*s,6,26,13,11,4).rotation.z=.34*s
  m(head,'globe',sun,-12+12*s,6,30,5,6,3,true)
  m(head,'cone',ivory,-21+13*s,-12,26,5,23,5).rotation.z=3.14-.21*s
 }
 m(head,'jewel',foam,-12,18,24,6,12,6,true)
 // The tail follows a travelling bend around a horizontal coil, then
 // climbs a sinusoidal spine into the hinged head.
 return (t,a,b,d,hit,turn)=>{
  const point=(i:number)=>{
   const u=i/12,spin=u*7.35+.24*Math.sin(t*2)+a*.43+.78*turn
   if(i<=12)return V((70-u*22)*Math.cos(spin)*(1-.25*a),-36+16*u+9*Math.sin(spin),44*Math.sin(spin))
   const v=(i-12)/8
   return V(23+24*Math.sin(v*4.9+t*.27)*Math.sin(v*Math.PI)-35*v-46*b*v+turn*29*Math.sin(Math.PI*v),
     -27+56*v+6*Math.cos(t*2)*v-24*a*v+7*b*v+turn*24*v,39-28*Math.sin(v*3)+9*v)
  }
  scales.forEach((s,i)=>{
   s.position.copy(point(i))
   s.quaternion.setFromUnitVectors(V(0,1,0),point(i+1).sub(point(i)).normalize())
  })
  head.position.copy(point(20)).add(V(-6,7,0))
  head.rotation.set(-.21,-.19+.23*a,.1-.29*b+hit*.3+turn*.48)
  jaw.rotation.z=.13+.63*a+.23*b+d*.5
 }
}

function riveter(w:Workshop,body:Parent):Motion{
 const m=w.make.bind(w)
 m(body,'facet',iron,0,-6,0,44,35,34)
 m(body,'cuff',copper,0,4,0,42,38,33)
 m(body,'cuff',gold,0,19,0,43,9,34)
 m(body,'box',iron,0,6,33,63,18,10)
 m(body,'box',scarlet,0,7,40,47,8,3,true)
 for(let i=-1;i<2;i++)m(body,'stud',sun,i*16,9,42,4,4,3,true)
 const pistons=sides.map(s=>{
  const chimney=joint(body,22*s,30,-15)
  m(chimney,'barrel',iron,0,0,0,10,46,10)
  m(chimney,'barrel',gold,0,22,0,13,8,13)
  m(chimney,'barrel',scarlet,0,27,0,8,4,8,true)
  for(const z of [-1,1]){
   const leg=joint(body,28*s,-18,16*z)
   m(leg,'box',gold,17*s,0,0,37,11,13).rotation.z=.35*s
   m(leg,'cuff',iron,34*s,-14,0,12,40,12).rotation.z=.42*s
   m(leg,'box',copper,44*s,-36,3,28,12,25)
  }
  const jack=joint(body,32*s,4,16)
  m(jack,'barrel',gold,19*s,0,0,10,46,10).rotation.z=Math.PI/2
  const hammer=joint(jack,40*s,0,5)
  m(hammer,'box',iron,0,0,0,34,50,33)
  m(hammer,'box',scarlet,0,3,0,38,31,36)
  m(hammer,'box',gold,0,-22,0,42,9,40)
  for(let i=-1;i<2;i++)m(hammer,'box',iron,i*11,2,19,6,18,4).rotation.z=-.38
  m(hammer,'cuff',ivory,0,-31,0,9,14,9)
  return {jack,hammer,chimney}
 })
 return (t,a,b,d,hit,turn)=>{
  pistons.forEach(({jack,hammer,chimney},i)=>{
   const s=sides[i]
   jack.rotation.z=s*(.11+.07*Math.sin(t*3+i*3)+a*.92-b*.49-d)+.91*turn
   hammer.rotation.z=-jack.rotation.z+.11*s+.51*turn
   hammer.position.y=8*a-14*b+hit*4+10*s*turn
   chimney.position.y=27+4*Math.sin(t*5+i*3)+10*a-11*b
  })
  body.position.y=-11-10*a+9*b
 }
}

function lurewing(w:Workshop,body:Parent):Motion{
 const m=w.make.bind(w)
 const wings=sides.map(s=>{
  const wing=joint(body,s*9,8,0)
  m(wing,'facet',violet,45*s,14,0,55,31,7).rotation.z=s*.62
  m(wing,'jewel',rose,52*s,28,5,64,25,6).rotation.z=s*.65
  m(wing,'globe',iron,53*s,26,12,22,21,5)
  m(wing,'ring',sun,53*s,26,18,18,18,7,true)
  m(wing,'jewel',0xffafd7,53*s,26,19,9,17,5,true)
  const tail=joint(wing,s*29,-13,0)
  m(tail,'facet',rose,s*10,-13,0,29,25,6)
  m(tail,'jewel',violet,s*17,-28,3,13,46,5).rotation.z=s*.31
  m(tail,'stud',ivory,s*26,-58,7,6,7,4,true)
  m(body,'barrel',gold,s*12,32,13,2,41,2).rotation.z=-s*.5
  m(body,'globe',rose,s*22,51,13,6,6,6,true)
  return {wing,tail}
 })
 m(body,'facet',iron,0,0,0,18,44,17)
 m(body,'globe',ivory,0,16,9,19,17,13)
 m(body,'jewel',rose,0,-19,16,8,24,7,true)
 for(const s of sides)m(body,'globe',iron,s*8,18,22,5,7,4)
 return (t,a,b,d,_hit,turn)=>{
  wings.forEach(({wing,tail},i)=>{
   const s=sides[i]
   wing.rotation.set(.16+.27*turn,s*(.26+.29*Math.sin(6*t)+.99*a-.42*b)+.68*turn,s*(.12*Math.cos(6*t)-.46*a+.21*b-1.42*d)+.46*turn)
   tail.rotation.z=s*(.36*Math.sin(6*t-1)+.72*b)+.73*turn
  })
 }
}

function heart(w:Workshop,body:Parent,phase:number):Motion{
 const m=w.make.bind(w),open=(phase-1)/2,c=[arc,0xdf8eff,0xff7840][phase-1]
 const cage=joint(body)
 m(body,'facet',deep,0,0,0,41,43,37)
 m(body,'ring',gold,0,0,3,58,58,54)
 m(body,'ring',c,0,0,4,68,68,17,true)
 m(body,'globe',iron,0,0,28,36,32,12)
 const pupil=joint(body,0,0,44)
 m(pupil,'globe',c,0,0,0,27,21,6,true)
 m(pupil,'jewel',iron,0,0,6,10,22,4)
 m(pupil,'globe',ivory,-7,6,10,6,6,3,true)
 const rays=Array.from({length:8},(_,i)=>{
  const arm=joint(cage)
  arm.rotation.z=i*Math.PI/4
  const blade=joint(arm,0,46,-7)
  const plate=m(blade,'jewel',i%2?gold:indigoSteel,0,18,0,i%2?12:21,i%2?25:38,13)
  m(blade,'jewel',c,0,20,12,7,23,6,true)
  return {blade,plate}
 })
 const hoops=sides.map(()=>m(body,'ring',gold,0,0,6,84,38,53))
 return (t,a,b,d,hit,turn)=>{
  cage.rotation.z=t*(.23+.42*open)+a*.55-b*.38+turn*1.35
  pupil.scale.y=1-.78*a+.27*b-.63*d
  pupil.position.x=-6-5*b+3*Math.sin(t*2)
  hoops.forEach((ring,i)=>ring.rotation.set(.34*Math.sin(t),sides[i]*.32+turn*.83,sides[i]*(.84-.38*a+.46*b)))
  rays.forEach(({blade,plate},i)=>{
   blade.position.y=44+5*Math.sin(t*3+i)+12*a-8*b+(7*open)+10*hit
   blade.rotation.z=(.56*open)+.7*a-.39*b+d*1.36
   blade.position.y+=(i%2?1:-1)*turn*12
   plate.rotation.y=a*.8+turn*.62
  })
 }
}
const indigoSteel=0x354977
const patterns={coilwyrm:wyrm,riveter,lurewing,stormheart:heart}
export type Design=keyof typeof patterns
export function forge(w:Workshop,design:Design,phase:number){
 const root=joint(w.root),body=joint(root)
 const move=patterns[design](w,body,phase)
 return {root,body,design,move}
}
export type Creature=ReturnType<typeof forge>
export function perform(e:Creature,home:Vector3,p:Phase|undefined,t:number,time:number,hit:number,fall:number){
 const i=Object.keys(patterns).indexOf(e.design)
 const clock=time/1000
 const cut=p?.op==='interrupt'
 if(cut){
  hit+=Math.sin(Math.PI*ease(t,.5,.89))*.94
  t=Math.min(t,.25)*(1-ease(t,.46,.74))
 }
 const gather=p?ease(t,0,.24)-ease(t,.28,.46):0
 const snap=p?ease(t,.26,.47)-ease(t,.5,.89):0
 const fold=ease(fall,.01,.81)
 const wave=Math.sin(clock*[2,3,4,1.8][i])
 e.root.position.copy(home)
 e.root.position.x+=[8,3,22,0][i]*gather-[5,10,24,9][i]*snap+hit*23
 e.root.position.y+=[3,0,8,4][i]*wave+[5,0,11,-4][i]*gather-55*fold+8*hit
 e.body.rotation.set((i===3?-.26:.14)+.24*gather,(i===2?-.08:-.19)+.23*snap,[.08,0,.17,0][i]*wave-.17*snap+.32*hit+fold*1.26)
 const {wind,strike,turn,reach,lift}=windup(p?.form,t,p?.variant)
 e.root.position.x-=reach
 e.root.position.y+=lift
 e.body.rotation.y+=turn*[.49,.33,.32,.65][i]
 e.body.rotation.z+=turn*[.26,.08,.54,.27][i]
 e.root.position.y+=(wind-.8*strike)*[10,0,26,12][i]
 e.move(clock,gather,snap,fold,hit,turn)
}
