'use strict'
// Real-time, offline replays of the same inputs in both presentations.
// MEDIA=out RECORD=1 node tests/highlights.cjs to record live WebM files.
const {chromium,webkit}=require('playwright')
const {open,url,metal,gpu}=require('./browser.cjs')
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const dir=process.env.MEDIA,record=!!process.env.RECORD
if(record&&!dir)throw Error('Set MEDIA to select a capture directory')
if(dir)fs.mkdirSync(dir,{recursive:true})
const cast=['iron-wake','encore'].map(id=>[id,Array.from({length:4},()=>['skill','endTurn']).flat()])
const trials=[
 ['coilwyrm-constrict',['skill','endTurn','guard','endTurn']],
 ['coilwyrm-constrict',['disrupt']],
 ['riveter-cover',['talent','strike','endTurn','guard','endTurn']],
 ['lurewing-decoy',['talent','skill','endTurn','guard','endTurn']],
 ['room-route-choice',['roomLeave:1','enter:1']],
 ['stormheart-staticWake',['strike','endTurn','strike','endTurn','guard','endTurn']],
 ['stormheart-doubleSurge',['strike','endTurn','guard','endTurn']],
 ['stormheart-heartbreak',['guard','endTurn','guard','endTurn']]
]
const scenes=process.env.SIX?[...trials,...(process.env.CAST?cast:[])]:[...cast,['combat-only-siphon',['aim','strike','endTurn','strike','endTurn','teaPicker','confirmTea:1','tea:1','skill']]]
const expected=new Map()
async function film(b,width,height,style){
 const phone=width<600,tag=width+'-'+style
 const opts={deviceScaleFactor:phone?3:1}
 if(record)opts.recordVideo={dir,size:{width,height}}
 const {p,press,load,close}=await open(b,width,height,opts)
 const pause=ms=>record?p.waitForTimeout(ms):undefined
 p.setDefaultTimeout(18000)
 await p.addInitScript(m=>localStorage.setItem('skywake-stage',m),style)
 await p.goto(url)
 const video=p.video()
 for(const [id,commands] of scenes.slice(Number(process.env.START||0))){
  await load(id)
  const scene=id+(commands[0]==='disrupt'?'-cut':'')
  const board=async()=>p.evaluate(()=>{
   const foe=g.battle?.foes[0]
   const marker=document.querySelector('[data-monster="0"]')
   const forecast=document.querySelector('.predictions [data-enemy-id=stormheart]')
   return {hp:foe?.hp,phase:foe?.enemyId==='stormheart'?stormPhase(foe):null,rig:marker?.dataset.phase,
     attack:forecast?.dataset.cue,area:forecast?.dataset.area}
  })
  const before=await board()
  const capture=async (label='')=>{
   if(dir&&(!record||process.env.STILLS))await p.screenshot({path:path.join(dir,tag+'-'+scene+label+'.png'),scale:'css'})
  }
  assert.equal(await p.evaluate(()=>[...document.querySelectorAll('[data-monster][data-enemy-id]')].every(e=>e.dataset.design===e.dataset.enemyId)),true)
  if(phone&&before.attack){
   const b=await p.locator('[data-order=strike]').boundingBox()
   assert.ok(b&&b.y+b.height<=height,JSON.stringify(b))
  }
  if(id!=='room-route-choice')assert.equal(await p.evaluate(()=>Fleet.available()),style==='lit')
  if(scene===scenes[0][0])console.log(tag,await gpu(p))
  await capture()
  await p.evaluate(()=>{
   const seen=window.seen={labels:[],miss:false,interrupt:false,tells:[],shifts:[],areas:[]}
   function observe(){
    const label=document.querySelector('.callout')?.textContent
    if(label&&label!==seen.labels.at(-1))seen.labels.push(label)
    seen.miss||=!!document.querySelector('[data-miss]')
    seen.interrupt||=!!document.querySelector('[data-interrupt]')
    const shift=document.querySelector('[data-shift]')?.dataset.shift
    if(shift&&!seen.shifts.includes(shift))seen.shifts.push(shift)
    const area=[...document.querySelectorAll('[data-threatened]')].map(e=>e.dataset.threatened).join(' ')
    if(area&&!seen.areas.includes(area))seen.areas.push(area)
    for(const node of document.querySelectorAll('[data-tell]')){
     if(!seen.tells.includes(node.dataset.tell))seen.tells.push(node.dataset.tell)
    }
    window.observer=requestAnimationFrame(observe)
   }
   observe()
  })
  await pause(680)
  const replay=[]
  for(const cmd of commands){
   const [op,n]=cmd.split(':')
   if(phone&&['disrupt','talent'].includes(op)){
    await press('commands')
    await pause(420)
   }
   if(['aim','strike','skill','endTurn','guard','snip'].includes(op)){
    const selector=phone?'[data-order="'+op+'"]':'.desk [data-do="'+op+'"]'
    await press(null,null,selector)
   }else if(op==='target')await press(null,null,'.aimpoint[data-i="'+n+'"]')
   else await press(op,n)
   replay.push(await p.evaluate(()=>pack(g)))
   if(before.attack&&op==='strike'){
    const after=await board()
    assert.equal(after.attack,before.attack)
    assert.equal(after.area,before.area)
    assert.equal(Number(after.rig),after.phase+1)
    if(after.phase!==before.phase){
     assert.equal(after.phase,before.phase+1)
     await capture('-shift')
     await pause(460)
    }
   }
   if(op==='disrupt'){
    assert.match(await p.locator('.predictions [data-cue=constrict]').innerText(),/Cancelled/)
    await capture('-resolved')
   }
   if(op==='roomLeave')await pause(480)
   if(op==='enter')await capture('-entered')
   await pause(250)
  }
  await pause(540)
  const seen=await p.evaluate(()=>{cancelAnimationFrame(observer);return window.seen})
  console.log(tag,scene,JSON.stringify(seen))
  assert.equal(await p.evaluate(()=>Fleet.available()),style==='lit')
  if(before.attack){
   assert.ok(seen.areas.includes(before.area),'locked '+before.area)
   assert.ok(seen.tells.includes('stormheart'))
   if(before.phase!==2)assert.deepEqual(seen.shifts,[String(before.phase+1)])
  }
  if(scene.endsWith('-cut'))assert.ok(seen.interrupt&&!seen.miss)
  if(scene==='coilwyrm-constrict')assert.ok(seen.miss&&!seen.interrupt&&seen.tells.includes('coilwyrm')&&seen.tells.includes('lurewing'))
  if(id==='riveter-cover')assert.ok(seen.tells.includes('riveter'))
  if(id==='iron-wake')assert.ok(seen.miss)
  if(id==='combat-only-siphon')assert.ok(seen.interrupt)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  if(expected.has(scene))assert.deepEqual(replay,expected.get(scene))
  else expected.set(scene,replay)
  if(!record){
   await p.reload()
   await press('resume')
   assert.equal(await p.evaluate(()=>pack(g)),replay.at(-1))
  }
 }
 await close()
 if(video){await video.saveAs(path.join(dir,tag+'.webm'));await video.delete()}
}
async function run(){
 for(const [type,width,height] of [[chromium,1376,733],[webkit,320,568]]){
  if(process.env.WIDTH&&+process.env.WIDTH!==width)continue
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{for(const style of process.env.STYLE?[process.env.STYLE]:['lit','flat'])await film(b,width,height,style)}finally{await b.close()}
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
