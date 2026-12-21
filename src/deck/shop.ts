import {
  BoxGeometry, Color, ConeGeometry, CylinderGeometry, DodecahedronGeometry,
  DynamicDrawUsage, Group, InstancedMesh, MeshBasicMaterial, MeshPhongMaterial,
  OctahedronGeometry, Scene, SphereGeometry, TorusGeometry, Vector3,
} from 'three'

const forms = {
  box: new BoxGeometry(),
  jewel: new OctahedronGeometry(1),
  facet: new DodecahedronGeometry(1),
  globe: new SphereGeometry(1, 12, 8),
  stud: new SphereGeometry(1, 7, 5),
  barrel: new CylinderGeometry(1, 1, 1, 12),
  cone: new ConeGeometry(1, 1, 7),
  cuff: new CylinderGeometry(1, .72, 1, 10),
  ring: new TorusGeometry(1, .055, 5, 32),
}
type Form = keyof typeof forms
type Piece = { node: Group, shape: Form, color: Color, glow: boolean }
export const V = (x=0, y=0, z=0) => new Vector3(x,y,z)
export const gold=0xf2ab40, sun=0xffdf83, iron=0x172438, indigo=0x293d5c, ivory=0xffecc5
export const sides = [-1,1]
export function joint(parent: Group, x=0,y=0,z=0) {
  const part = new Group()
  parent.add(part)
  part.position.set(x,y,z)
  return part
}

// Transform hierarchies are cheap on the CPU. Submit each shape/material pair
// as one instanced draw, including all the small fittings on the models.
export class Workshop {
  root = new Group()
  private parts: Piece[] = []
  private batches = new Map<string,InstancedMesh>()
  private paint = new MeshPhongMaterial({shininess:24,specular:0x363342})
  private enamel = new MeshBasicMaterial()
  private counts = new Map<string,number>()
  constructor(private scene: Scene) {}
  make(parent: Group, shape: Form, tint:number, x:number,y:number,z:number,
       w:number,h:number,d:number, glow=false) {
    const node=joint(parent,x,y,z)
    node.scale.set(w,h,d)
    this.parts.push({node,shape,color:new Color(tint),glow})
    return node
  }
  finish(){
    for(const {shape,glow} of this.parts) {
      const key=shape+Number(glow)
      this.counts.set(key,(this.counts.get(key)||0)+1)
    }
    for(const [key,count] of this.counts) {
      const shape=key.slice(0,-1) as Form
      const mesh=new InstancedMesh(forms[shape],key.endsWith('1')?this.enamel:this.paint,count)
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      mesh.frustumCulled=false
      mesh.castShadow=!key.endsWith("1")
      this.scene.add(mesh)
      this.batches.set(key,mesh)
    }
    for (const p of this.parts) {
      const key=p.shape+Number(p.glow)
      const batch=this.batches.get(key)!
      const i=batch.count-this.counts.get(key)!
      batch.setColorAt(i,p.color)
      this.counts.set(key,this.counts.get(key)!-1)
    }
  }
  sync(){
    this.root.updateMatrixWorld(true)
    for (const [k] of this.counts) this.counts.set(k,0)
    for (const part of this.parts) {
      const key=part.shape+Number(part.glow)
      const i=this.counts.get(key)!
      this.batches.get(key)!.setMatrixAt(i,part.node.matrixWorld)
      this.counts.set(key,i+1)
    }
    for(const mesh of this.batches.values()) mesh.instanceMatrix.needsUpdate=true
  }
  dispose(){
    for(const mesh of this.batches.values()) {
      this.scene.remove(mesh)
      mesh.dispose()
    }
    this.paint.dispose()
    this.enamel.dispose()
  }
}

export function link(mesh:Group, a:Vector3, b:Vector3, width:number) {
  const dir=b.clone().sub(a)
  mesh.position.lerpVectors(a,b,.5)
  mesh.scale.set(width,dir.length(),width)
  mesh.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize())
}
export const sat=(n:number)=>Math.max(0,Math.min(1,n))
export const span=(t:number,a:number,b:number)=>sat((t-a)/(b-a))
export function ease(t:number,a:number,b:number){
  const u=span(t,a,b)
  return u*u*(3-2*u)
}
export const hump=(t:number,a:number,b:number)=>Math.sin(Math.PI*span(t,a,b))
export const show=(part:Group, k:number)=>part.scale.setScalar(Math.max(.00001,k))
export type Pair=[number,number]
export type Phase={setup?:number,line?:number,form?:number,phase?:number,road?:import('./path').Course, defeated?:number[], op:string,title:string,n:number,i:number,ok:boolean,chain?:number[],struck?:Pair[],
  protect?:number,from?:number,to?:number,dmg?:number,element?:number,arcDamage?:number,chainDamage?:Record<number,number>,
  enemyId?:string,cue?:string,area?:number[],intentId?:string,variant?:string,sequence?:string,beat?:number,beats?:number,shape?:string,
  timing?:{durationMs:number,impactMs:number}}
export type Layout={w:number,h:number,spots:Pair[],seats:Pair[],positions:Pair[],tall:boolean,
  units:{id:number,alive:boolean}[],enemies:{design?:import('./tempest').Design,stagePhase?:number,type:number,boss:boolean,alive:boolean}[],turn:number,target:number}
export const tilt=.355
export const deckPoint=(p:Pair,l:Layout)=>V(p[0]-l.w/2,0,(p[1]-l.h/2)/Math.sin(tilt))
export const toHUD=(v:Vector3,l:Layout)=>[v.x+l.w/2,v.z*Math.sin(tilt)-v.y*Math.cos(tilt)+l.h/2]
