'use strict'
// A live WebKit replay on the unmodified HTML, followed by a separate
// controlled pixel comparison. No instrumentation ships in the game.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {webkit}=require('playwright')
const {open,url,gpu}=require('./browser.cjs')
const save=fs.readFileSync(path.join(__dirname,'motion','brin.json'),'utf8')
const media=process.env.MEDIA
if(media)fs.mkdirSync(media,{recursive:true})

function comparisonRenderer(){
 // Bundle the exact renderer source with an extra test-only visibility mask.
 // Hold shadow maps fixed so the comparison counts geometry, not cast shade.
 const dir=path.join(__dirname,'../src/deck')
 const src=fs.readFileSync(path.join(dir,'index.ts'),'utf8')
 const mark='this.workshop!.sync()'
 assert.ok(src.includes(mark))
 const contents=src.replace(mark,`
    this.renderer.shadowMap.autoUpdate=false
    for(const i of (globalThis.omit||[]))show(this.crew[i].root,0)
    ${mark}`)
 return require('esbuild').buildSync({stdin:{contents,loader:'ts',resolveDir:dir},bundle:true,
  write:false,format:'iife',globalName:'Probe',target:'es2022',minify:true}).outputFiles[0].text
}

async function live(b,w,h){
 const {p,close}=await open(b,w,h,{deviceScaleFactor:3,reducedMotion:'no-preference',
  recordVideo:media?{dir:media,size:{width:w,height:h}}:undefined})
 const v=p.video()
 try{
  await p.goto(url)
  await p.evaluate(raw=>{Fleet.quality('lit');start(unpack(raw))},save)
  assert.equal(await p.evaluate(()=>pack(g)),save)
  assert.equal(await p.evaluate(()=>Fleet.available()),true)
  const renderer=await gpu(p)
  await p.waitForTimeout(900)
  await p.locator('.emptySeat[data-i="6"]').tap()
  await p.locator('dialog [data-do=step]').tap()
  await p.waitForFunction(()=>!busy)
  const before=await p.evaluate(()=>pack(g))
  await p.waitForTimeout(400)
  await p.evaluate(()=>{
   window.rows=[]
   document.addEventListener('click',()=>{
    const start=performance.now()
    const sample=()=>{
     const cue=document.querySelector('.callout')
     rows.push([Math.round(performance.now()-start),cue?.dataset.op,Number(cue?.dataset.duration),!!document.querySelector('[data-damage]')])
     if(busy)requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
   },{once:true,capture:true})
  })
  await p.locator('[data-order=skill]').tap()
  await p.waitForFunction(()=>!busy&&g.waiting?.op==='skill')
  const rows=await p.evaluate(()=>window.rows)
  const after=await p.evaluate(()=>pack(g))
  const hit=rows.find(v=>v[3])
  assert.ok(hit&&hit[1]==='skill')
  console.log(w,renderer,{first:rows[0][0],contact:hit[0],planned:hit[2]/2,unlock:rows.at(-1)[0]})
  await p.waitForTimeout(680)
  if(media)fs.writeFileSync(path.join(media,w+'-real.json'),JSON.stringify(rows))
  return {before,after,duration:hit[2]}
 }finally{
  await close()
  if(v){await v.saveAs(path.resolve(media,w+'-brin.webm'));await v.delete()}
 }
}

async function measure(b,w,h,live){
 const {p,close}=await open(b,w,h,{deviceScaleFactor:3})
 try{
  await p.goto(url)
  await p.addScriptTag({content:comparisonRenderer()})
  const result=await p.evaluate(({before})=>{
   Fleet.quality('lit')
   start(unpack(before))
   cancelAnimationFrame(raf)
   const r=stageRig(),l=r.plan
   const host=document.createElement('div')
   const width=app.querySelector('.field').clientWidth
   host.style.cssText='position:fixed;left:0;top:0;width:'+width+'px;pointer-events:none'
   document.body.append(host)
   Probe.quality('lit')
   Probe.mount(host,{w:l.w,h:l.h,spots:r.spots,seats:l.seats,positions:r.positions,tall:true,
    turn:g.turn,target:g.battle.target,units:g.party.map(p=>({id:p.id,alive:alive(p)})),
    enemies:g.battle.foes.map(e=>({type:e.type,enemyId:e.enemyId,design:creatureDesign(e),stagePhase:creaturePhase(e),boss:e.boss,alive:alive(e)}))})
   const [px,py]=r.positions[3]
   if(g.party[3].id!==3||g.party[0].id!==0)throw Error('wrong crew')
   action(g,['skill'])
   const cue=prepareCue(r,timelineEffects(g.fx,[]).find(v=>v.op==='skill'))
   const gl=host.querySelector('canvas').getContext('webgl2')
   const k=gl.drawingBufferWidth/l.w
   const x0=Math.floor((px-115)*k),y0=Math.floor((l.h-py-18)*k)
   const widthPx=Math.round(230*k),heightPx=Math.round(200*k)
   const pixels=(t,ms,omit)=>{
    window.omit=omit
    if(!Probe.frame(2450+ms,cue,t,cue.ms))throw Error('No WebGL 2')
    const data=new Uint8Array(widthPx*heightPx*4)
    gl.readPixels(x0,y0,widthPx,heightPx,gl.RGBA,gl.UNSIGNED_BYTE,data)
    return data
   }
   const different=(a,b,j)=>Math.max(...[0,1,2,3].map(i=>Math.abs(a[j+i]-b[j+i])))>20
   const samples=[]
   // Compare Pip's visible pixels with and without Brin in the foreground.
   // Preserve the very same pose, projection, combat effects and lighting.
   for(let ms=0;ms<cue.ms+cue.pause;ms+=10){
    const raw=clamp((ms-Math.min(cue.pause,Math.max(0,ms-cue.ms/2)))/cue.ms)
    const t=Fleet.poseTime(raw,cue.form),[dx,dy]=cue.road.delta(cue.road.progress(t,false,0))
    const offsetX=r.positions[0][0]+dx-px,offsetY=r.positions[0][1]+dy-py
    if(Math.abs(offsetX)>265||Math.abs(offsetY)>240)continue
    const a=pixels(t,ms,[0]),b=pixels(t,ms,[0,3]),c=pixels(t,ms,[]),d=pixels(t,ms,[3])
    let total=0,lost=0,center=0,centralLoss=0
    for(let j=0;j<a.length;j+=4){
     if(!different(a,b,j))continue
     total++
     const x=(x0+j/4%widthPx)/k-px,y=l.h-(y0+Math.floor(j/4/widthPx))/k-py
     const core=Math.abs(x)<=30&&y>=-121&&y<=-38
     if(core)center++
     if(!different(c,d,j)){lost++;if(core)centralLoss++}
    }
    if(!total||!center)throw Error('Missing reference pixels')
    samples.push({ms,total,lost,center,centralLoss})
   }
   return {samples,ms:cue.ms,save:pack(g)}
  },live)
  assert.equal(result.save,live.after)
  assert.equal(result.ms,live.duration)
  const rows=result.samples
  assert.ok(rows.some(row=>row.ms<live.duration/2)&&rows.some(row=>row.ms>live.duration/2))
  assert.ok(rows.every(row=>row.centralLoss/row.center<.05),'Pip’s central silhouette was obscured')
  for(const key of ['lost','centralLoss']){
   const visible=rows.filter(r=>r[key]>0)
   const fraction=r=>r[key]/r[key==='lost'?'total':'center']
   const peak=rows.reduce((a,b)=>fraction(a)>fraction(b)?a:b)
   console.log(w,key,'10ms bins',visible.length,'at',visible.map(r=>r.ms).join(','),'peak',+(fraction(peak)*100).toFixed(2)+'%')
  }
  if(media)fs.writeFileSync(path.join(media,w+'-masks.json'),JSON.stringify(rows))
 }finally{await close()}
}

;(async()=>{
 const b=await webkit.launch()
 try{
  for(const [w,h] of [[320,568],[390,844]]){
   const replay=await live(b,w,h)
   if(!process.env.LIVE_ONLY)await measure(b,w,h,replay)
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
