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
const scenes=[...cast,['combat-only-siphon',['aim','strike','endTurn','strike','endTurn','teaPicker','confirmTea:1','tea:1','skill']]]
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
 for(const [id,commands] of scenes){
  await load(id)
  assert.equal(await p.evaluate(()=>Fleet.available()),style==='lit')
  if(id===scenes[0][0])console.log(tag,await gpu(p))
  if(dir&&!record)await p.screenshot({path:path.join(dir,tag+'-'+id+'.png'),scale:'css'})
  await p.evaluate(()=>{
   const seen=window.seen={labels:[],miss:false,interrupt:false,tells:[]}
   function observe(){
    const label=document.querySelector('.callout')?.textContent
    if(label&&label!==seen.labels.at(-1))seen.labels.push(label)
    seen.miss||=!!document.querySelector('[data-miss]')
    seen.interrupt||=!!document.querySelector('[data-interrupt]')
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
   if(['aim','strike','skill','endTurn','guard','snip'].includes(op)){
    const selector=phone?'[data-order="'+op+'"]':'.desk [data-do="'+op+'"]'
    await press(null,null,selector)
   }else if(op==='target')await press(null,null,'.aimpoint[data-i="'+n+'"]')
   else await press(op,n)
   replay.push(await p.evaluate(()=>pack(g)))
   await pause(310)
  }
  await pause(540)
  const seen=await p.evaluate(()=>{cancelAnimationFrame(observer);return window.seen})
  console.log(tag,id,JSON.stringify(seen))
  if(id==='iron-wake')assert.ok(seen.miss)
  if(id==='combat-only-siphon')assert.ok(seen.interrupt)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  if(expected.has(id))assert.deepEqual(replay,expected.get(id))
  else expected.set(id,replay)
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
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{for(const style of ['lit','flat'])await film(b,width,height,style)}finally{await b.close()}
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
