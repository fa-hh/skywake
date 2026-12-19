import { Group, Vector3 } from 'three'
import { Workshop, V, gold, ivory, joint, link, show, span, hump, type Phase } from './shop'
import { flight, fragment, sweep } from './physics'
import { type Hero, colors } from './crew'
import { loft } from './phrasing'
import { reach } from './motion'

const palette=[0xff8127,0x88fcff,0xd584ff,0xffdd85,0xf85b68,0x80ffc5]
const axis=V(0,1,0)
const forward=V(0,36,97) // Depth bias along the orthographic view vector.

export class Effects {
  private particles:Group[]
  private ribbons:Group[]
  private hoops:Group[]
  private darts:Group[]
  private bomb:Group
  private count=0
  private segments=0
  private circles=0
  private previous:Vector3|undefined
  private origin:Vector3|undefined
  private contact:Vector3|undefined
  private history:Vector3[]=[]
  private last?:Phase
  constructor(w:Workshop) {
    const m=w.make.bind(w)
    this.particles=Array.from({length:64},(_,i)=>m(w.root,'jewel',i%3?gold:ivory,0,0,0,1,1,1,true))
    this.ribbons=Array.from({length:42},(_,i)=>m(w.root,'barrel',i%4?ivory:gold,0,0,0,1,1,1,true))
    this.hoops=Array.from({length:8},(_,i)=>m(w.root,'ring',i%2?ivory:gold,0,0,0,1,1,1,true))
    this.darts=palette.map(c=>{
      const g=joint(w.root)
      m(g,'jewel',c,0,0,0,11,23,11,true)
      m(g,'facet',ivory,0,5,0,8,11,8,true)
      return g
    })
    this.bomb=joint(w.root)
    m(this.bomb,'globe',0x1b253e,0,0,0,19,19,19)
    m(this.bomb,'ring',0x91ffbb,0,0,0,20,20,20,true)
    m(this.bomb,'cuff',gold,0,19,0,6,9,6)
    m(this.bomb,'jewel',0xff9f22,0,27,0,6,11,6,true)
    this.clear()
  }
  clear(){
    this.count=this.segments=this.circles=0
    for(const group of [this.particles,this.ribbons,this.hoops,this.darts])for(const mesh of group)show(mesh,0)
    show(this.bomb,0)
  }
  private ring(at:Vector3,r:number,lean=0){
    const g=this.hoops[this.circles++]
    if(!g)return
    g.position.copy(at)
    g.rotation.x=lean
    show(g,r)
  }
  private streak(a:Vector3,b:Vector3,r:number){
    const g=this.ribbons[this.segments++]
    if(g)link(g,a,b,r)
  }
  private spark(at:Vector3,size:number,angle=0){
    const g=this.particles[this.count++]
    if(!g)return
    g.position.copy(at)
    g.rotation.set(0,0,angle)
    g.scale.set(size,size*1.83,size)
  }
  private bolt(a:Vector3,b:Vector3,seconds:number){
    let prev=a
    for(let i=1;i<=8;i++){
      const v=a.clone().lerp(b,i/8)
      if(i!==8)v.add(V(13*Math.sin(i*18+seconds*45),20*Math.sin(i*14+seconds*100),0))
      this.streak(prev,v,3)
      prev=v
    }
  }
  private impact(at:Vector3,seconds:number,rate:number,block:boolean){
    const fade=1-span(seconds,.1,.34)
    if(!fade)return
    this.ring(at.clone().add(forward),(block?49:25)+seconds*144,-.35)
    for(let i=0;i<rate;i++){
      const angle=i*2.399
      const v=V(Math.cos(angle)*289,105+Math.sin(angle)*297,Math.sin(i*16)*262)
      this.spark(fragment(at,v,seconds).add(forward),fade*(i%3+3),angle+seconds*8)
    }
  }

  // Local effects keep a lower berth's trap out of the row above it.
  // On a miss, let the projected blow travel past the dodging shoulder.
  private hazard(p:Phase,t:number,target:Vector3){
    const c=target.clone().add(forward)
    const wind=span(t,.13,.5),release=span(t,.5,.81)
    const glow=hump(t,.13,.81)
    if(!glow)return
    if(!p.ok)c.x+=50*wind
    const at=(x:number,y:number,z=0)=>c.clone().add(V(x,y,z))
    const radial=(r:number,angle:number)=>at(r*Math.cos(angle),r*Math.sin(angle))
    if(p.title.includes('Claw')){
      // Three offset diagonal cuts converge from above the outside shoulder.
      for(let j=-1;j<2;j++){
        const sweep=span(t-j*.019,.27,.54)
        const x=89-136*sweep-20*release+j*17
        this.streak(at(x, x-j*17),at(x+52*glow,x-j*17+64*glow),5*glow)
      }
    }else if(p.title.includes('Crush')){
      const y=95-150*wind*wind
      this.ring(at(0,y),66*glow,1.56)
      for(let j=-2;j<=2;j++){
        this.streak(at(j*27,y),at(j*27,y+37*glow),6*glow)
        this.spark(at(j*27,-65+42*release),12*Math.sin(release*Math.PI),-j*.26)
      }
      if(release)this.ring(at(0,-69),34+64*release,1.57)
    }else if(/Squall|Crosswind/.test(p.title)){
      // Two intertwined horizontal gusts sweep through the station.
      for(let j=0;j<2;j++){
        const base=(j?Math.PI:0)+t*18
        const point=(k:number)=>at((1-wind)*65+63*Math.cos(base+k*.42),
          49-9*k-45*release,54*Math.sin(base+k*.42))
        for(let i=0;i<10;i++)this.streak(point(i),point(i+1),(2+i*.34)*glow)
      }
    }else if(p.title==='Tripwire'){
      for(const side of [-1,1]){
        const end=at(82*side,-70),knot=at(-side*58*release,-70+67*(wind-release))
        this.spark(end,10*glow)
        this.streak(end,knot,3*glow)
        this.spark(knot,6*glow,side*.77)
      }
    }else if(p.title==='Firework'){
      if(!release){
        const lift=at((1-wind)*46,wind*78-78)
        this.streak(at(46,-78),lift,3)
        this.spark(lift,14*glow,.54)
      }else for(let j=0;j<12;j++){
        const a=Math.PI*j/6+.12
        const r=(j%2?70:94)*Math.sqrt(release)
        this.streak(radial(r*.58,a),radial(r,a),glow*4)
        this.spark(radial(r,a),glow*7,a)
      }
    }else if(p.title==='Mirror burst'){
      for(let j=0;j<7;j++){
        const angle=t*3+j*.898
        this.spark(radial(71-52*wind+67*release,angle),13*glow,-angle)
      }
    }else if(p.op==='burn'){
      for(let j=0;j<10;j++)
        this.spark(at(44*Math.sin(j*17),-52+((t*3+j*.3)%1)*100),7*glow,.5*Math.sin(t*23+j))
    }else{
      // Bell toll and fatigue pulse out from the marked berth.
      for(let j=0;j<2;j++)this.ring(at(0,0),glow*(j*22+62*wind),-.34)
    }
  }

  draw(actor:Hero,p:Phase,t:number,seconds:number,targets:Vector3[],caster:Vector3,rich:boolean){
    if(this.last!==p){
      this.last=p
      this.previous=this.origin=this.contact=undefined
      this.history=[]
    }
    const {id}=actor, target=targets[0], skill=p.op==='skill', enemy=p.op==='foe'
    const melee=reach(p,id), spell=p.op==='element', trap=p.op==='trap'
    const swing=hump(t,.07,.95)
    const socket=actor.arms[1].tool
    const hand=socket.localToWorld(V([78,52,56,52,42,68,48,45][id],0,0))
    const color=spell?palette[p.element!]:enemy||trap?palette[4]:colors[id]
    if(spell&&t<.39){
      const charge=hump(t,0,.39)
      for(let j=0;j<6;j++){
        const a=t*17+j*Math.PI/3
        this.spark(hand.clone().add(V(28*Math.sin(a),26*Math.cos(a),8)),charge*4,a)
      }
    }
    if(p.op==='walk'){
      if(rich)for(let i=0;i<6;i++)this.spark(actor.root.position.clone().add(V(28*Math.sin(i*23),2+7*Math.abs(Math.sin(t*23+i)),17*Math.cos(i))),3*swing,i)
    }else if(['guard','riposte','aim','snip'].includes(p.op)){
      const center=p.op==='aim'?target:caster.clone().add(V(14,3,44))
      this.ring(center,57*swing,.21)
      this.ring(center,49*swing,.21)
      for(let i=0;i<6;i++){
        const angle=i*Math.PI/3+t*4
        this.spark(center.clone().add(V(Math.cos(angle)*44,Math.sin(angle)*44,1)),7*swing,angle)
      }
    }else{
      if(melee&&t>.32&&t<.66){
        const tip=skill&&id===0?actor.arms[0].tool.localToWorld(V(0,23,12)):hand
        this.history.unshift(tip)
        this.history.length=Math.min(5,this.history.length)
        for(let i=1;i<this.history.length;i++)this.streak(this.history[i-1],this.history[i],(8-i)*.73)
        if(id===0&&skill){
          const shield=actor.arms[0].tool.localToWorld(V(0,0,15))
          this.ring(shield.add(forward),42*hump(t,.17,.82),-.33)
        }
        if(id===2&&skill&&t>.44&&p.ok){
          const second=actor.arms[0].tool.localToWorld(V(48,0,0))
          this.streak(second,target,3*hump(t,.44,.77))
        }
      }
      if(trap||enemy||p.op==='burn'){
        for(const to of targets)this.hazard(p,t,to)
      }else if(id===1&&skill){
        const u=span(t,.12,.5),glow=hump(t,.06,.69)
        for(let j=0;j<5;j++){
          const a=t*(p.form===2?-10:7)+j*Math.PI*.4
          const v=target.clone().add(forward).add(V(94*Math.cos(a),99*Math.sin(a),0).multiplyScalar(1-u))
          v.y+=(p.form===2?-68:122)*(1-u)
          v.x+=(p.form===1?-124:0)*(1-u)+(p.ok?0:101)
          this.spark(v,glow*14,a)
          this.streak(v,v.clone().add(V(29*Math.cos(a),50,0)),3*glow)
        }
      }else if(!enemy&&!melee){
        const u=span(t,.225,.5)
        if(t>=.225){
          if(!this.origin)this.origin=hand.clone()
          const bomb=id===3&&skill
          const height=(spell?62:bomb?95:id===6?13:id===7?48:26)+loft(id,p.form)
          const aim=target.clone()
          if(!p.ok)aim.add(V(83,43,-35))
          const at=flight(this.origin,aim,height,32,u)
          const prev=this.previous||this.origin
          if(p.ok&&!this.contact)this.contact=sweep(prev,at,target,32)
          this.previous=at
          if(t<=.5||!p.ok&&t<.73){
            const shot=bomb?this.bomb:this.darts[spell?p.element!:id===5?2:id===1?1:id===3?5:3]
            show(shot,spell?1.35:1)
            shot.position.copy(at)
            if(!p.ok)shot.position.x+=span(t,.5,.73)*90
            const dir=at.clone().sub(prev).normalize()
            shot.quaternion.setFromUnitVectors(axis,dir)
            if(bomb)shot.rotation.z=t*25
            if(id===5||spell&&p.element===2)this.bolt(hand,at,seconds)
            else if(id===6)this.streak(at,at.clone().addScaledVector(dir,-71),2)
            else for(let i=1;i<=8;i++){
              const v=flight(this.origin,aim,height,32,Math.max(0,u-i*.023))
              if(id===7)v.y+=12*Math.sin(i+t*20)
              this.spark(v,9-i,i*.25)
            }
          }
        }
      }
      if(seconds>=0&&p.ok){
        for(const [i,to] of targets.entries()){
          const spot=i?to:this.contact||to
          this.impact(spot,seconds,rich?14:7,p.struck?.[i]?.[1]===0)
          if(i&&!trap&&!enemy&&seconds<.24)this.bolt(target,to,seconds)
        }
        if(spell||p.op==='burn'){
          const u=hump(t,.5,.92)
          const base=target.clone().add(forward)
          if(p.element===0||p.op==='burn'){
            for(let i=-3;i<=3;i++){
              const flame=base.clone().add(V(17*i,63*u-52,0))
              this.spark(flame,u*(16-2*Math.abs(i)),.28*Math.sin(40*t+i))
            }
          }else if(p.element===1){
            for(let j=0;j<8;j++){
              const theta=j*Math.PI/4
              this.spark(base.clone().add(V(61*Math.sin(theta),61*Math.cos(theta),0)),10*u,-theta)
            }
          }else if(t<.78){
            this.bolt(hand,base,seconds)
            this.ring(base,52*u,.14)
          }
        }
        if(spell&&p.element===1||skill&&id===0)this.ring(caster.clone().add(forward),66*hump(t,.5,1))
        if(id===7&&skill||id===1&&skill)this.ring(caster,144*hump(t,.5,1),1.57)
      }
    }
    return color
  }
}
