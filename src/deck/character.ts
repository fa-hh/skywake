import { ease, hump } from './shop'

// One set of acting cues for both stages. Angles in radians, hip motion
// and foot clearance in deck units. All samples are absolute, even when
// the browser drops frames or a turn is redrawn between two poses.
const pace=[
 // breath period, launch, brake, sole height, stance fraction, rebound
 [3560,.21,.23,15, .95, .96], // Brin
 [4240,.18,.19,11, .77, .44], // Orris
 [2280,.13,.21,21, .70, .83], // Nix
 [2680,.23,.14,20,1.00,1.15], // Pip
 [2020,.12,.17,24, .69,1.07], // Kit
 [4760,.24,.25,12, .65, .58], // Yva
 [3380,.16,.22,14, .91, .61], // Tao
 [2520,.17,.18,23, .79,1.21], // Una
]

// Integral of a cubic velocity ramp. Velocity and acceleration meet the
// cruise segment continuously. Retain the original launch and plant times.
export function distanceAt(u:number,id:number){
 const [,a,b]=pace[id]
 const ramp=(x:number,r:number)=>r*x**3*(1-.5*x)
 const total=1-(a+b)/2
 if(u<a)return ramp(u/a,a)/total
 if(u>1-b)return 1-ramp((1-u)/b,b)/total
 return (u-a/2)/total
}

// A toe stays fixed while the opposite foot advances. The shortened first
// and last swings start and finish with both feet on the boards.
export function footfall(id:number,side:number,count:number,phase:number,length:number,walk:boolean){
 const [, , ,height,hold]=pace[id]
 const k=Math.floor((phase-side)/2)*2+side
 const a=Math.max(0,k),b=Math.min(count,k+2)
 const plant=Math.min(.46,hold*(walk?22:24)*count/Math.max(1,length))
 const u=ease(phase,k<0?0:a+plant,k+2>count?count:b-plant)
 // A double-time pickup on Kit's trailing foot, a skip for Una. Keep
 // both endpoint slopes zero and the anchor monotone in either direction.
 const shape=[-.14,.13,.24,-.26,side?.55:-.32,.08,-.09,side?-.44:.42][id]
 const curve=u+shape*u*(1-u)
 const swing=curve<.00001?0:curve>.99999?1:curve
 // Weight the pickup or the landing without translating a planted toe.
 const pickup=[-.25,.12,.32,-.32,.42,.03,-.21,side?.38:-.28][id]
 const lift=Math.sin(Math.PI*swing)*(1+pickup*(1-2*swing))
 return {from:a/count,to:b/count,swing,up:height*lift,roll:lift*(1-2*swing)}
}

export function poise(id:number,time:number,t=0,walk=false,phase=0){
 const [period,,,,,weight]=pace[id]
 const cycle=time*(2*Math.PI/period)+id*2.39996
 const inhale=Math.sin(cycle),lag=Math.sin(cycle-.79)
 const glance=((1+Math.cos(cycle*.5+.7))/2)**6
 const pulse=Math.sin(cycle*2-.45)
 // Take the idle hand off the weapon path before the release. Settle
 // the hips first, the gaze and tip of the weapon a little later.
 const rest=1-ease(t,0,.16)+ease(t,.69,1)
 const breathe=inhale*rest
 const run=walk?ease(t,0,.18)-ease(t,.79,1):0
 const stride=Math.sin(phase*Math.PI)*run
 const sway=Math.cos(phase*Math.PI)*run
 const bounce=stride*stride
 const brake=(hump(t,.69,.89)**2-.39*hump(t,.85,1)**2)*weight
 const brace=walk?hump(t,0,.16)**2:0
 let shift=0,sink=0,lean=0,yaw=0,head=0,arm=0,fore=0,edge=0,off=0,flow=0
 switch(id){
  case 0: // Shield first. Load the back leg, peek round the rim, stamp.
   shift=-3*lag*rest+5*sway
   sink=-2*breathe+6*bounce+4*brace+5*brake
   lean=.047*lag*rest+.16*run+.095*brake
   yaw=-.16*glance*rest-.14*stride
   head=.21*glance*rest-.08*run
   arm=.095*breathe+.39*stride; edge=-.11*breathe+.22*stride-.15*brake
   off=(.28*glance+.06*inhale)*rest+.29*run-.17*stride
   break
  case 1: // Orris cranes over the lantern. Keep the light level in transit.
   shift=2*lag*rest+3*sway
   sink=-3.6*breathe+2*bounce+2*brake
   head=rest*(.34*glance-.092*lag)-.1*sway
   lean=-.06*breathe+.06*run; yaw=.14*lag*rest+.13*stride
   arm=.15*breathe-.22*run; fore=-.09*lag*rest+.12*stride
   edge=.09*lag*rest-.09*stride; off=.31*glance*rest-.43*stride
   break
  case 2: // Nix rocks on bent knees and passes the knives in opposition.
   shift=5*lag*rest+7*sway; sink=3*pulse*rest+3*brace-3*bounce+6*brake
   lean=.09*breathe+.26*run+.12*brake
   yaw=.23*lag*rest+.39*stride; head=-.19*lag*rest-.14*stride
   arm=.16*breathe+.63*stride; off=-.21*breathe-.74*stride
   edge=rest*(.41*glance-.12*lag)+.34*stride-.31*brake
   fore=-.15*run+.21*sway
   break
  case 3: // Pip checks the dial, then cradles the heavy barrel over short steps.
   shift=3*breathe-3*sway; sink=2.2*lag*rest+6*bounce+5*brake
   head=.27*glance*rest+.07*stride; lean=.06*lag*rest+.18*run-.13*brake
   yaw=-.19*glance*rest+.09*stride
   arm=.32*glance*rest+.28*stride; fore=-.26*glance*rest-.11*sway
   edge=.22*glance*rest-.16*stride+.21*brake; off=.59*run+.16*bounce
   break
  case 4: // Kit crouches, checks both flanks and bounds with the hook trailing.
   shift=4*pulse*rest+6*sway; sink=-3.4*breathe-6*bounce+7*brace+6*brake
   head=.21*lag*rest-.12*run; lean=.073*breathe+.22*run-.13*brake
   yaw=.23*glance*rest-.33*stride
   arm=.17*pulse*rest-.34*run+.77*stride; off=.22*lag*rest-.62*stride
   edge=.27*breathe+.58*stride-.31*brake; flow=.45*stride
   break
  case 5: // Yva floats the fork with a slow unfolding of the free hand.
   shift=-2.2*breathe+2*sway; sink=-4*lag*rest-2*bounce+2*brake
   head=.09*breathe; lean=-.065*lag*rest+.045*run
   yaw=-.2*breathe+.17*stride; arm=.19*lag*rest+.14*sway
   edge=.15*breathe+.11*stride; off=.36*lag*rest+.33*run-.27*stride
   flow=.29*lag*rest+.27*run
   break
  case 6: // Tao scans along the bow. Side-on, low and quiet through each plant.
   shift=3.8*lag*rest+5*sway; sink=2*breathe+4*run+2*brake
   head=.23*lag*rest-.13*stride; yaw=-.14*breathe-.29*stride
   lean=.038*breathe+.16*run; arm=.165*glance*rest+.24*stride
   fore=.12*glance*rest; edge=.19*lag*rest-.21*stride
   off=.33*glance*rest-.47*stride
   break
  case 7: // Una marks time with a pluck and a syncopated heel lift.
   shift=5*breathe+6*sway; sink=2.5*pulse*rest-5*bounce+3*stride+3*brake
   head=.115*pulse*rest+.075*stride; lean=.082*lag*rest-.12*stride
   yaw=.19*lag*rest+.28*stride
   arm=.13*breathe+.24*stride; edge=.13*lag*rest-.25*stride+.23*brake
   off=.32*pulse*rest-.49*stride; flow=.19*lag*rest+.31*sway
 }
 // The prop leads a small gesture, then the free hand follows. Blend
 // out before either hand is used by a release or contact constraint.
 const check=rest*((1+Math.cos(cycle*1.5+id))/2)**5
 const follow=rest*((1+Math.cos(cycle*1.5+id-.62))/2)**5
 const finish=hump(t,[.72,.69,.74,.7,.76,.69,.72,.74][id],1)**2
 // The wrist settles after the elbow. Both return to the current breath.
 const tip=hump(t,.805,1)**2
 switch(id){
  case 0: // Cross the guard, then return the shield to the rail.
   off+=.23*rest+.27*check+.26*finish; arm+=.12*follow-.21*finish
   edge+=.16*check+.22*tip; yaw-=.085*finish; fore+=.12*sway
   break
  case 1: // Turn a page while the astrolabe balances upright.
   fore+=.24*check-.18*finish; off+=.38*follow+.25*finish
   head-=.19*follow; edge-=.14*tip+.09*stride
   break
  case 2: // Reverse one blade, sweep the other behind the hip.
   edge+=.09*rest-.23*check+.41*tip; arm+=.14*follow-.22*finish
   off-=.22*check-.31*finish; flow+=.25*sway
   break
  case 3: // Inspect the sight and catch the falling muzzle.
   arm+=.22*rest+.24*check-.23*finish; fore-=.2*follow-.22*tip
   edge+=.14*follow-.28*finish+.1*tip; off+=.41*rest+.15*sway
   break
  case 4: // A quick hook flip with a late shoulder check.
   edge+=.15*rest+.39*check-.46*tip; off+=.42*follow-.24*finish
   arm+=.26*finish; head-=.2*check; flow+=.2*sway
   break
  case 5: // Bring the fork and wing tips together, then fan out.
   edge+=.22*check-.25*tip; flow+=.29*follow+.27*finish
   arm+=.24*finish; off-=.27*check+.2*sway
   break
  case 6: // Brace the bow, glance over the nock, lower on the exhale.
   arm+=.33*rest+.18*check+.24*finish; fore-=.21*follow+.19*tip
   edge-=.22*rest+.21*tip; off+=.31*follow+.24*stride
   break
  case 7: // Two strums and a delayed offbeat on the return.
   arm+=.16*rest+.16*check; edge-=.28*rest-.22*tip
   off+=.26*rest+.35*(check-follow)+.31*(finish-tip)
   head+=.13*follow; flow+=.28*finish
 }
 return {shift,sink,lean,yaw,head,arm,fore,edge,off,flow:flow+.09*lag*rest+.21*run+.23*brake,rest}
}
