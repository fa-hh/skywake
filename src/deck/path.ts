import type { Vector3 } from 'three'
import { V, sat, tilt, deckPoint, type Pair, type Layout, type Phase } from './shop'

const depth=Math.sin(tilt)
const metric=(a:Vector3)=>V(a.x,0,a.z*depth)
const safe=(a:Vector3,b:Vector3,obstacles:Vector3[],radius:number)=>{
  const ab=b.clone().sub(a)
  const d=ab.lengthSq()
  return obstacles.every(c=>{
    const ac=c.clone().sub(a)
    const u=d?sat(ac.dot(ab)/d):0
    return ac.addScaledVector(ab,-u).lengthSq()>=radius*radius
  })
}

// Route in projected deck space so a path also clears the silhouettes of
// actors in other rows. Square off the corners of a visibility graph with
// eight tangent candidates per actor. No inputs from the random streams.
function around(a:Vector3,b:Vector3,obstacles:Vector3[],width:number,height:number){
  for(const radius of [106,94,83,70,56]){
    if(safe(a,b,obstacles,radius))return [a,b]
    const nodes=[a,b]
    for(const c of obstacles)for(let k=0;k<8;k++){
      const angle=Math.PI*k/4
      const pt=c.clone().add(V(Math.cos(angle),0,Math.sin(angle)).multiplyScalar(radius*1.1))
      if(Math.abs(pt.x)<width/2-61 && pt.z>125-height/2 && pt.z<height/2-42)nodes.push(pt)
    }
    const distance=nodes.map((_,i)=>i?Infinity:0)
    const from=nodes.map(()=>-1), visited=new Set<number>()
    for(;;){
      let next=-1
      for(let j=0;j<nodes.length;j++)
        if(!visited.has(j)&&Number.isFinite(distance[j])&&(next<0||distance[j]<distance[next]))next=j
      if(next<0)break
      if(next===1){
        const result=[]
        for(let i=1;i>=0;i=from[i])result.unshift(nodes[i])
        return result
      }
      visited.add(next)
      for(let k=1;k<nodes.length;k++){
        if(visited.has(k))continue
        const score=distance[next]+nodes[next].distanceTo(nodes[k])
        if(score<distance[k]&&safe(nodes[next],nodes[k],obstacles,radius)){
          distance[k]=score
          from[k]=next
        }
      }
    }
  }
  return [a,b]
}

export class Course {
  length=0
  projected=0
  private distances:number[]=[0]
  constructor(public points:Vector3[]){
    for(let i=1;i<points.length;i++){
      this.length+=points[i].distanceTo(points[i-1])
      this.projected+=metric(points[i]).distanceTo(metric(points[i-1]))
      this.distances.push(this.length)
    }
  }
  delta(progress:number) {
    const v=metric(this.at(progress).sub(this.points[0]))
    return [v.x,v.z]
  }
  at(progress:number) {
    const d=sat(progress)*this.length
    let i=1
    while(i<this.points.length-1&&this.distances[i]<d)i++
    // Round each corner with a quadratic segment tangent to both legs.
    // The blend is local, so it leaves the exact launch and plant intact.
    for(const j of [i-1,i]){
      if(!j||j===this.points.length-1)continue
      const center=this.distances[j],incoming=center-this.distances[j-1],outgoing=this.distances[j+1]-center
      const r=Math.min(34,incoming*.42,outgoing*.42)
      if(!r||Math.abs(d-center)>=r)continue
      const v=this.points[j],u=(d-center+r)/(2*r)
      const a=v.clone().lerp(this.points[j-1],r/incoming)
      const b=v.clone().lerp(this.points[j+1],r/outgoing)
      return a.lerp(v,u).lerp(v.clone().lerp(b,u),u)
    }
    const u=(d-this.distances[i-1])/Math.max(.001,this.distances[i]-this.distances[i-1])
    return this.points[i-1].clone().lerp(this.points[i],u)
  }
}

export function approach(target:Vector3,id:number,width:number){
  const reach=[118,90,91,88,84,86,87,82][id]
  const edge=target.x-reach<85-width/2
  return V(Math.max(80-width/2,target.x-reach),0,target.z+(edge?140:25))
}

export function course(l:Layout,positions:Pair[],p:Phase,id:number){
  const home=metric(deckPoint(positions[p.n],l))
  const target=deckPoint(l.spots[p.i],l).add(V(0,69,69/Math.tan(tilt)))
  const aim=metric(p.op==='walk'?deckPoint(l.seats[p.to!],l):approach(target,id,l.w))
  const obstacles=positions.filter((_,i)=>i!==p.n).map(v=>metric(deckPoint(v,l)))
  l.spots.forEach((v,i)=>{
    if(i!==p.i&&l.enemies[i].alive)obstacles.push(metric(deckPoint(v,l)).add(V(0,0,65)))
  })
  const waypoints=around(home,aim,obstacles,l.w,l.h)
  return new Course(waypoints.map(v=>V(v.x,0,v.z/depth)))
}
