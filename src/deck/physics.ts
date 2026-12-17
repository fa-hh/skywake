import type { Vector3 } from 'three'
import { V, sat } from './shop'

// A parabolic path with constant acceleration, parameterized by flight time.
// Stop on the near side of the impact sphere. The action log decides misses.
export function flight(origin:Vector3, center:Vector3, height:number, radius:number, t:number) {
  const approach=center.clone().sub(origin).add(V(0,-4*height,0)).normalize()
  const end=center.clone().addScaledVector(approach,-radius)
  const u=sat(t)
  const p=origin.clone().lerp(end,u)
  p.y+=4*height*u*(1-u)
  return p
}

// Swept sphere vs. sphere. A long render interval must not tunnel through
// the target. Clamp round-off near the contact point at the end of the chord.
export function sweep(a:Vector3,b:Vector3,center:Vector3,radius:number) {
  const v=b.clone().sub(a), m=a.clone().sub(center)
  const c=m.lengthSq()-radius*radius
  if(c<=1e-6)return a.clone()
  const d=m.dot(v), disc=d*d-v.lengthSq()*c
  if(disc<0||d>=0)return
  const t=(-d-Math.sqrt(disc))/v.lengthSq()
  if(t<=1.000001)return a.clone().lerp(b,sat(t))
}

// Analytical time to deck, then a smaller hop with normal restitution and
// tangential friction. Independent of elapsed render frames and of the RNG.
export function fragment(start:Vector3,velocity:Vector3,t:number){
  const pos=start.clone(), v=velocity.clone(), gravity=3100
  for(let bounce=0;bounce<4 && t>0;bounce++){
    const contact=(v.y+Math.sqrt(v.y*v.y+2*gravity*Math.max(0,pos.y-2)))/gravity
    const dt=Math.min(contact,t)
    pos.addScaledVector(v,dt)
    pos.y-=gravity*dt*dt/2
    t-=dt
    if(t>0){
      pos.y=2
      v.y=(gravity*dt-v.y)*.39
      v.x*=.66
      v.z*=.66
    }
  }
  return pos
}
