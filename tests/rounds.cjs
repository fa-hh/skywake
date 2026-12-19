'use strict'
// Game speed. Import through the file picker, play three complete rounds
// and compare each click/tap against the rules engine. No injected clock.
const {open,url,metal,gpu}=require('./browser.cjs')
const {chromium,webkit}=require('playwright')
const {rules}=require('../scripts/build.cjs')
const sim=new Function(rules()+'\nreturn {action,unpack,pack,swingForms}')()
const fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict')
const folder=process.env.MEDIA,record=!!process.env.RECORD
if(record&&!folder)throw Error('Choose a MEDIA directory')
if(folder)fs.mkdirSync(folder,{recursive:true})
const scenes=['brass-rounds','silk-rounds'].map(name=>[name,Array(12).fill('strike')])

async function play(browser,width,height,mode){
 const tag=width+'-'+mode
 const phone=width<600,opts={deviceScaleFactor:phone?3:1}
 if(record)opts.recordVideo={dir:folder,size:{width,height}}
 const {p,press,load,close}=await open(browser,width,height,opts)
 const pause=ms=>record?p.waitForTimeout(ms):undefined
 p.setDefaultTimeout(20000)
 const video=p.video()
 await p.addInitScript(m=>localStorage.setItem('skywake-stage',m),mode)
 await p.goto(url)
 const log=[]
 for(const [name,commands] of scenes){
  await load(name)
  assert.equal(await p.evaluate(()=>Fleet.available()),mode==='lit')
  const s=sim.unpack(fs.readFileSync(__dirname+'/fixtures/'+name+'.json','utf8'))
  console.log(tag,name,await gpu(p))
  if(folder)await p.screenshot({path:path.join(folder,tag+'-'+name+'.png'),scale:'css'})
  const forms=s.party.map(()=>new Set())
  await pause(600)
  for(const [turn,cmd] of commands.entries()){
   const [op,n]=cmd.split(':')
   const input=n==null?[op]:[op,+n]
   const actor=s.turn
   sim.action(s,input)
   await p.evaluate(()=>{
    window.swingFrames=[]
    document.addEventListener('click',()=>{
     const start=performance.now()
     requestAnimationFrame(function observe(){
      if(!busy)return
      const banner=document.querySelector('.callout')
      if(banner?.dataset.phase!=null){
       const visible=[...document.querySelectorAll('[data-damage]')].map(e=>Number(e.dataset.damage))
       const data=Object.fromEntries([...document.querySelectorAll('[data-live]')].map(e=>[e.dataset.live,Number(e.dataset.value)]))
       window.swingFrames.push([Math.round(performance.now()-start),+banner.dataset.phase,+banner.dataset.form,
        +banner.dataset.duration,banner.textContent,visible,data])
      }
      requestAnimationFrame(observe)
     })
    },{once:true})
   })
   if(op==='target')await press(null,null,'.aimpoint[data-i="'+n+'"]')
   else if(['strike','skill','guard','endTurn','aim'].includes(op)){
    const selector=phone?'[data-order="'+op+'"]':'.desk [data-do="'+op+'"]'
    await press(null,null,selector)
   }else await press(op,n)
   const {actual,frames}=await p.evaluate(()=>({actual:pack(g),frames:window.swingFrames}))
   assert.equal(actual,sim.pack(s))
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
   const observed=[]
   for(const [i,o] of s.fx.entries()){
    const segment=frames.filter(f=>f[1]===i)
    assert.ok(segment.length,name+' '+cmd+' '+o.title+' absent')
    const form=sim.swingForms.get(o)||0
    assert.equal(segment[0][2],form,o.title)
    if(o.op==='strike')forms[actor].add(form)
    const impact=segment.find(f=>f[5].length)
    const strikes=o.struck??(o.dmg!=null&&o.op!=='guard'?[[o.i,o.dmg],...(o.chain||[]).map(j=>[j,o.arcDamage??5])]:[])
    if(!o.ok||!strikes.length)assert.ok(!impact,o.title+' false impact')
    else{
     assert.ok(impact,o.title+' missing impact')
     assert.deepEqual(impact[5].slice().sort(),strikes.map(a=>a[1]).sort())
     for(const [index,dmg] of strikes){
      const key=(o.struck?'hero':'foe')+index
      const before=segment[0][6][key]
      const change=segment.find(f=>f[6][key]!==before)
      assert.equal(change,dmg?impact:undefined,key+' HP timing')
      assert.equal(impact[6][key],Math.max(0,before-dmg))
     }
    }
    observed.push({move:o.title,form,ms:segment[0][3],ok:o.ok,frames:segment.length,
     impact:impact?.[0],damage:impact?.[5],area:o.area})
   }
   log.push({name,turn,actor,cmd,observed})
   await pause(190)
   if(!record&&turn===3){
    await p.reload();await press('resume')
    assert.equal(await p.evaluate(()=>pack(g)),actual)
   }
  }
  if(name.endsWith('-rounds'))assert.deepEqual(forms.map(set=>set.size),[3,3,3,3])
  console.log(tag,name,forms.map(set=>[...set].join('')).join(' '),s.draws,'draws')
  await pause(460)
 }
 if(folder)fs.writeFileSync(path.join(folder,tag+'.json'),JSON.stringify(log,null,2))
 await close()
 if(video){await video.saveAs(path.join(folder,tag+'.webm'));await video.delete()}
}
;(async()=>{
 for(const [type,width,height] of [[chromium,1376,733],[webkit,320,568]]){
  if(process.env.WIDTH&&+process.env.WIDTH!==width)continue
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{for(const style of process.env.STYLE?[process.env.STYLE]:['lit','flat'])await play(b,width,height,style)}
  finally{await b.close()}
 }
})().catch(error=>{console.error(error);process.exitCode=1})
