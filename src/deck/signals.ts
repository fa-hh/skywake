import { ease, hump, type Phase } from './shop'

// Shared action curves in joint space. All angles here are in radians.
// Keep weight on the deck. Legs solve against the planted ankles.
export function signal(id:number,p:Phase|undefined,t:number){
 const op=p?.op
 if(!p||!(op==='center'||op==='aim'||op==='snip'||op==='riposte'||op==='guard'||op==='interrupt'))return
 const side=[0,1,-1][p.form||0]
 const draw=ease(t,.015,.29)-ease(t,.56,.96)
 const release=hump(t,.30,.68),gather=hump(t,.01,.37),exit=hump(t,.59,.98)
 const sweep=draw*(ease(t,.06,.65)-.5)
 const feint=side*(gather-.55*exit+.27*draw)
 const swing=draw+.21*release
 let lean=0,bend=0,yaw=0,right=0,left=0,edge=0,wrist=0,fore=0,head=0
 const mark=p.setup!=null
 if(op==='center'){
  // Lower the weapon to inhale, bring both palms to the chest, then open out.
  const exhale=hump(t,.44,.94)
  bend=.9*gather+.36*draw
  lean=.44*gather-.24*release
  head=-.3*gather+.36*release
  right=(id===3||id===6?.58:.99)*draw+.83*exhale
  left=1.48*draw-.31*exhale
  edge=-.76*draw+1.84*exhale
  wrist=-1.24*draw
  fore=-.81*draw
  yaw=.52*gather-.44*release
 }else if(op==='guard'){
  // Brace high with a shield, bind paired blades or turn a long haft across the body.
  const brace=ease(t,.12,.43)-ease(t,.68,.99)
  const set=hump(t,.30,.66)
  bend=(id===0?1.12:.73)*brace+.26*set
  lean=.24*brace-.21*set+.15*gather
  yaw=-.66*brace
  left=1.88*brace-.69*gather
  right=1.22*brace+.32*gather
  edge=1.17*brace
  wrist=-1.24*brace
  fore=-.48*brace
  if(id===0){left+=.42*set;right-=.99*brace;edge-=1.52*brace;yaw-=.41*set}
  if(id===2){edge+=1.17*brace;wrist+=1.41*brace;left-=.63*brace}
  if(id===4||id===7){right-=.61*brace;edge-=1.61*brace}
  if(id===3||id===6){lean-=.34*draw;edge+=.48*draw;right-=.63*draw}
  head=.23*brace
 }else if(op==='riposte'){
  // Invite a hit then close the distance with a short, crossing parry.
  lean=-.38*gather+.4*release-.21*exit
  yaw=.81*gather-.93*release+.38*exit
  bend=.61*draw+.47*release
  right=1.84*gather-.64*release+1.23*exit
  left=-.44*gather+1.86*release
  fore=-.73*draw+.5*exit
  edge=1.1*gather-1.36*release+.92*exit
  wrist=-1.42*release
  head=.18*gather-.26*release
 }else if(op==='snip'||op==='interrupt'){
  // Pull the line taut, cut it at half time and let the shoulders unwind.
  const cut=op==='interrupt',cross=ease(t,.27,.5)-ease(t,.54,.91)
  bend=(cut?.29:.93)*draw+.35*cross
  lean=(cut?-.26:.28)*gather+.37*cross-.17*exit
  yaw=.83*gather-.92*cross
  right=1.8*gather+(cut?.98:-.51)*cross+.32*exit
  left=1.6*draw-1.74*cross
  fore=-.93*cross
  edge=1.52*gather-1.6*cross
  wrist=-.97*draw+1.4*cross
  head=cut?.18*gather:-.29*draw
 }else{
  // Weapon-specific sighting. The approaching arc picks a high or low line.
  const line=(p.line||0)*draw
  head=-.19*draw+.12*feint
  lean=.14*draw-.12*gather
  switch(id){
   case 0: // Shield drops, sword levels.
    right=.98*draw;left=-.61*draw;edge=-1.16*swing;fore=-.74*draw;yaw=.35*draw;break
   case 1: // Lift the lens and trace a circle with the free paw.
    right=1.51*draw;edge=-.47*draw+.77*sweep;left=1.4*draw+1.67*sweep;yaw=-.48*draw;lean=-.18*swing;break
   case 2: // Peer between the two blades.
    bend=.97*draw;right=1.28*swing;left=1.52*draw;edge=-1.16*draw;wrist=-1.95*draw;yaw=-.57*draw;break
   case 3: // Shoulder the launcher and sight along the barrel.
    bend=.61*draw;right=.88*swing;left=1.76*draw;edge=-.56*swing;fore=-.49*draw;yaw=-.23*swing;break
   case 4: // Turn the hook up, sight through the gap.
    right=1.43*draw;edge=.88*draw;lean=-.24*draw;left=1.04*swing;fore=-.45*draw;yaw=.47*swing;break
   case 5: // Separate the tuning fork from the off hand, tip forward.
    lean=-.29*gather+.34*release;right=1.31*draw;left=1.31*gather-.72*release
    edge=.65*gather-1.12*release;yaw=.6*sweep;break
   case 6: // Draw to the cheek. The archer keeps the arrow nocked.
    right=.72*draw;left=1.15*draw;fore=-.48*draw;edge=-.17*draw;lean=-.17*draw;yaw=.25*draw;break
   case 7: // Tune the neck, then test one string.
    right=.67*draw;left=1.83*draw+.57*Math.sin(t*16)*draw;edge=-.71*draw;wrist=-.64*draw;yaw=-.57*draw;break
  }
  right+=line*.29
  edge+=line*.41
 }
 if(mark){
  const extend=ease(t,.2,.46)-ease(t,.64,.99)
  left+=.6*extend
  right+=.51*extend
  lean-=.21*extend
  yaw+=.42*extend
 }
 return {lean:lean+.16*feint,bend:bend+.32*Math.abs(feint),yaw:yaw+.45*feint,right:right+.5*feint,
  left:left-.57*feint,edge:edge+.58*feint,wrist,fore,head,draw}
}
