import {
  Scene, OrthographicCamera, WebGLRenderer, HemisphereLight, DirectionalLight, PointLight,
  Mesh, PlaneGeometry, ShadowMaterial, PCFShadowMap, CanvasTexture, MeshBasicMaterial,
} from 'three'
import { Workshop, V, ease, tilt, deckPoint, type Phase, type Layout, type Pair, gold, joint, show } from './shop'
import { recruit, type Hero } from './crew'
import { forge, perform, type Creature } from './tempest'
import { hatch, type Monster } from './foes'
import { course } from './path'
import { stance, hover, spring, reach, hitWeight } from './motion'
import { ship } from './planks'
import { duration } from './phrasing'
export { poise, footfall, distanceAt } from './character'
export { playable } from './cues'
export { signal } from './signals'
export { phrase, poseTime, loft, windup } from './phrasing'
import { Effects } from './effects'

type Quality='lit'|'light'|'flat'
const options:Quality[]=['lit','light','flat']
let preference:Quality='lit'
try{
  const saved=localStorage.getItem('skywake-stage')
  if(options.includes(saved as Quality))preference=saved as Quality
}catch{ /* Local file storage is optional. */ }
const canvas=document.createElement('canvas')
canvas.setAttribute('aria-hidden','true')
canvas.className='littleWorld'
let failed=false
let view:Display|undefined
let field:HTMLElement|undefined
let layout:Layout
let lastFrame=-Infinity

class Display{
  scene=new Scene()
  camera=new OrthographicCamera(-1,1,1,-1,1,9000)
  renderer:WebGLRenderer
  private sun=new DirectionalLight(0xffedcc,2.24)
  private rim=new DirectionalLight(0x9bdcff,2.17)
  private spark=new PointLight(0xffd061,0,410,1.3)
  private floor=new Mesh(new PlaneGeometry(4000,4000),new ShadowMaterial({opacity:.45,color:0x070d1d}))
  private workshop?:Workshop
  private crew:Hero[]=[]
  private enemies:(Monster|Creature)[]=[]
  private shade:Mesh[]=[]
  private effects!:Effects
  private perches:ReturnType<typeof joint>[]=[]
  private circles:ReturnType<typeof joint>[]=[]
  private key=''
  private feet:Pair[]=[]
  private ground=new PlaneGeometry(165,141)
  private shadow:MeshBasicMaterial
  calls=0
  triangles=0
  frames=0
  recoil:number[]=[]
  falls:number[]=[]
  private fallen=new Set<number>()
  constructor(){
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
    if(!gl)throw Error('WebGL 2 unavailable')
    this.renderer=new WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
    this.renderer.debug.onShaderError=()=>{fallback()}
    this.renderer.shadowMap.type=PCFShadowMap
    this.scene.add(new HemisphereLight(0xeceaff,0x9284b4,1.68),this.sun,this.rim,this.spark,this.floor)
    this.sun.position.set(-620,1370,790)
    this.rim.position.set(1,1,-1.7)
    this.sun.shadow.mapSize.set(1024,1024)
    Object.assign(this.sun.shadow.camera,{left:-930,right:930,top:980,bottom:-980,near:1,far:3600})
    this.sun.shadow.camera.updateProjectionMatrix()
    this.sun.shadow.normalBias=1.45
    this.sun.shadow.bias=-.00035
    this.floor.rotation.x=-Math.PI/2
    this.floor.position.y=2.2
    this.floor.receiveShadow=true
    const map=document.createElement('canvas')
    map.width=map.height=64
    const ctx=map.getContext('2d')!
    const fill=ctx.createRadialGradient(32,32,1,32,32,32)
    fill.addColorStop(0,'rgba(2,7,18,.91)')
    fill.addColorStop(.52,'rgba(4,8,19,.51)')
    fill.addColorStop(1,'rgba(4,8,19,0)')
    ctx.fillStyle=fill
    ctx.fillRect(0,0,64,64)
    this.shadow=new MeshBasicMaterial({map:new CanvasTexture(map),transparent:true,depthWrite:false})
    this.camera.position.set(0,3400*Math.sin(tilt),3400*Math.cos(tilt))
    this.camera.lookAt(0,0,0)
  }
  mount(l:Layout){
    const rich=preference==='lit'
    this.sun.castShadow=this.renderer.shadowMap.enabled=rich
    this.floor.visible=rich
    Object.assign(this.camera,{left:-l.w/2,right:l.w/2,top:l.h/2,bottom:-l.h/2})
    this.camera.updateProjectionMatrix()
    this.resize()
    this.feet=l.positions.slice()
    this.fallen.clear()
    const signature=JSON.stringify([l.w,l.units.map(h=>h.id),l.enemies.map(e=>[e.type,e.boss,e.design,e.stagePhase]),preference])
    if(signature===this.key)return
    this.key=signature
    this.workshop?.dispose()
    const w=this.workshop=new Workshop(this.scene)
    this.perches=ship(w,l)
    this.crew=l.units.map(u=>recruit(w,u.id))
    this.enemies=l.enemies.map(e=>e.design?forge(w,e.design,e.stagePhase||1):hatch(w,e.type,e.boss))
    this.effects=new Effects(w)
    this.circles=l.spots.map(()=>{
      const group=joint(w.root)
      w.make(group,'ring',gold,0,0,0,85,85,38,true)
      return group
    })
    for(const mesh of this.shade)this.scene.remove(mesh)
    this.shade=[...this.crew,...this.enemies].map(()=>{
      const blob=new Mesh(this.ground,this.shadow)
      blob.rotation.x=-Math.PI/2
      this.scene.add(blob)
      return blob
    })
    w.finish()
  }
  resize(){
    if(!field)return
    const ratio=preference==='lit'?Math.min(2,Math.max(1.35,window.devicePixelRatio)):1
    const width=Math.max(1,Math.min(1500,Math.round(field.clientWidth*ratio)))
    const height=Math.round(width*layout.h/layout.w)
    if(canvas.width!==width||canvas.height!==height)this.renderer.setSize(width,height,false)
  }
  frame(time:number,p?:Phase,t=0,duration=720){
    const l=layout
    const ritual=p&&['enemySupport','interrupt','phaseShift','evade'].includes(p.op)
    if(p?.op==='phaseShift'&&p.phase!=null&&t>=.5&&l.enemies[p.i].stagePhase!==p.phase+1){
      // Change the display snapshot only. Keep the queue, moved feet and
      // already defeated actors intact through the change of materials.
      const fallen=[...this.fallen]
      l.enemies[p.i].stagePhase=p.phase+1
      this.mount({...l,positions:this.feet})
      for(const i of fallen)this.fallen.add(i)
    }
    const seconds=(t-.5)*duration*.001
    const contact=p?.ok && seconds>=0 && (p.dmg||p.struck?.length)
    const kick=contact?spring(seconds+.008)*(1-ease(t,.8,1)):0
    const incoming=p?.op==='foe'||p?.op==='trap'
    const moving=p?.op==='walk'
    const homes=this.feet.map(pos=>deckPoint(pos,l))
    const bodies=homes.map(v=>v.clone().add(V(0,76,0)))
    const nests=l.spots.map(pos=>deckPoint(pos,l).add(V(0,69,69/Math.tan(tilt))))
    this.perches.forEach((g,i)=>show(g,
      l.seats[i][0]===this.feet[l.turn][0]&&l.seats[i][1]===this.feet[l.turn][1]?1:.00001))
    this.effects.clear()
    this.spark.intensity=0
    this.crew.forEach((unit,i)=>{
      const hit=p?.struck?.find(([n])=>n===i)
      const active=(!ritual||p?.op==='interrupt')&&!incoming&&p?.n===i&&p.op!=='burn'?p:undefined
      const dest=active&&moving?deckPoint(l.seats[active.to!],l):nests[p?.i??0]
      unit.chest.scale.setScalar(l.w===1100?1.06:1)
      stance(unit,homes[i],dest,active,t,time,hit?kick*hitWeight(hit[1]):0,!l.units[i].alive,l.w)
      show(unit.root,l.units[i].alive?1:.69)
      if(incoming&&!p.ok&&p.n===i){
        const dodge=ease(t,.28,.49)-ease(t,.57,.84)
        unit.chest.rotation.z+=.51*dodge
        unit.hip.position.x-=11*dodge
      }
      const shadow=this.shade[i]
      shadow.position.copy(unit.root.position)
      shadow.position.y=2.3
      if(active&&moving&&t===1)this.feet[i]=l.seats[active.to!]
    })
    this.recoil=[]
    this.falls=[]
    this.enemies.forEach((e,i)=>{
      const alive=l.enemies[i].alive&&!this.fallen.has(i)
      const damage=p&&!incoming&&p.ok?(p.i===i?p.dmg:p.chain?.includes(i)?p.chainDamage?.[i]??p.arcDamage??5:0):0
      const fall=p?.defeated?.includes(i)?Math.max(0,(t-.5)*2):0
      const shock=damage?kick*hitWeight(damage):0
      const move=p&&p.i===i&&(p.op==='foe'||ritual)?p:undefined
      if('design' in e)perform(e,nests[i],move,t,time,shock,fall)
      else hover(e,nests[i],move,t,time,shock,fall)
      if(damage&&damage>=10&&seconds>0){
        const stagger=ease(seconds,0,.135)-ease(seconds,.155,.38)
        e.body.rotation.z+=stagger*.32
        e.root.position.y-=stagger*13
      }
      this.recoil.push(e.root.position.x-nests[i].x)
      this.falls.push(fall)
      const scale=(l.tall?.92:1.04)*(l.enemies[i].boss?1.06:1)
      show(e.root,alive?scale*(1-ease(fall,.72,1)):.00001)
      if(fall===1)this.fallen.add(i)
      const halo=this.circles[i]
      halo.position.copy(e.root.position)
      halo.position.z-=5
      halo.rotation.x=-tilt
      show(halo,l.target===i&&alive&&!fall&&p?.op!=='foe'?scale:.00001)
      const shadow=this.shade[i+this.crew.length]
      shadow.visible=alive&&fall<.91
      shadow.position.copy(e.root.position)
      shadow.position.y=2.3
    })
    if(p&&!ritual){
      const targets=incoming?(p.struck?.length?p.struck.map(([i])=>bodies[i]):[bodies[p.n]]):
        [nests[p.i],...(p.chain||[]).map(i=>nests[i])]
      const tint=this.effects.draw(this.crew[p.n],p,t,seconds,targets,bodies[p.protect??p.n],preference==='lit')
      if(p.ok&&seconds>=0&&seconds<.19){
        this.spark.position.copy(targets[0]).add(V(0,45,103))
        this.spark.color.setHex(tint)
        this.spark.intensity=1800*(1-seconds/.19)
      }
    }
    this.workshop!.sync()
    this.renderer.render(this.scene,this.camera)
    this.frames++
    const result=this.renderer.info.render
    this.calls=result.calls
    this.triangles=result.triangles
  }
}

// Never retain or mutate a simulation object. The display gets a snapshot
// of the layout before play and the read-only timeline after the command.
function fallback(){
  failed=true
  field?.classList.remove('litStage')
  field?.dispatchEvent(new Event('illustrate'))
  canvas.remove()
}

canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault()
  fallback()
})
window.addEventListener('resize',()=>{
  if(available()){
    try{
      view!.resize()
      lastFrame=-Infinity
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)frame(0)
    }catch{fallback()}
  }
})
export function available(){return !!(view&&!failed&&canvas.isConnected)}
export function mode(){return failed?'flat':preference}
export function quality(next:Quality){
  if(!options.includes(next))return
  preference=next
  try{localStorage.setItem('skywake-stage',next)}catch{ /* Session only */ }
}
export function mount(node:HTMLElement,snapshot:Layout){
  field=node
  layout=snapshot
  if(preference==='flat'||failed)return
  try{
    node.append(canvas)
    view??=new Display()
    view.mount(snapshot)
    lastFrame=-Infinity
    frame(matchMedia('(prefers-reduced-motion: reduce)').matches?0:performance.now())
    if(!failed)node.classList.add('litStage')
  }catch{fallback()}
}
export function frame(time:number,p?:Phase,t=0,duration=720){
  if(!available())return false
  if(document.hidden)return true
  if(!p&&time>=lastFrame&&time-lastFrame<15)return true
  try{
    view!.frame(time,p,t,duration)
    lastFrame=time
    return !failed
  }catch{
    fallback()
    return false
  }
}
// Playback metadata is computed from a snapshot. It never enters the
// command log, which already contains the result before frame one.
export function plan(p:Phase,positions:Pair[]){
  const id=layout.units[p.n].id
  const walk=p.op==='walk'
  const road=walk||reach(p,id)?course(layout,positions,p,id):undefined
  let ms=['skill','element'].includes(p.op)?1040:['aim','snip','riposte'].includes(p.op)?510:720
  if(road)ms=Math.max(ms,road.ms)
  if(p.defeated?.length)ms=Math.max(980,ms)
  const damage=Math.max(p.dmg??0,...(p.struck??[]).map(([,d])=>d))
  const pause=p.defeated?.length?66:p.ok&&damage>=10?48:0
  const line=Math.max(-1,Math.min(1,(positions[p.n][1]-78-(layout.spots[p.i]?.[1]??positions[p.n][1]))/295))
  return {...p,line,road,ms:duration(p,id,ms),pause}
}
export function stats(){
  const gl=view?.renderer.getContext()
  return {mode:mode(),available:available(),frames:view?.frames,falls:view?.falls,recoil:view?.recoil,calls:view?.calls,triangles:view?.triangles,
    geometries:view?.renderer.info.memory.geometries,textures:view?.renderer.info.memory.textures,
    size:[canvas.width,canvas.height],lost:gl?.isContextLost()??failed}
}
