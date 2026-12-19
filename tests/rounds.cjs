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

// The first two voyages keep the original version-10 rules. The remainder
// exercise all twelve new slots, including an actual reload after disruption.
const orders=(...ops)=>ops.flatMap(op=>[op,'endTurn'])
const sequences=[
 ['coilwyrm-stagger',orders('guard','strike')],
 ['lurewing-stagger',orders('strike','strike')],
 ['riveter-stagger',orders('strike','strike')],
 ['stormheart-stagger',orders('strike','guard','guard')],
 ['coilwyrm-stagger',orders('disrupt','strike')],
 ['coilwyrm-stagger',['step:1',...orders('strike','guard')]],
 ['lurewing-shape',orders('guard','guard')],
 ['riveter-shape',orders('strike','strike')],
 ['coilwyrm-shape',orders('strike','strike')],
 ['stormheart-shape',orders('strike','strike','strike')]
]
if(process.env.SEQUENCES)scenes.length=0
scenes.push(...sequences)
const selected=process.env.CASE
const runs=selected?scenes.filter(([name])=>name===selected):scenes
assert.ok(runs.length,'Unknown replay name')
const active=p=>p.evaluate(()=>[...document.querySelectorAll('.predictions [data-intent-id]')].map(e=>({
 id:e.dataset.intentId,area:e.dataset.area,variant:e.dataset.variant,cancel:e.classList.contains('cancelled')
})))
async function play(browser,width,height,mode){
 const tag=width+'-'+mode
 const phone=width<600,opts={deviceScaleFactor:phone?3:1}
 if(record)opts.recordVideo={dir:folder,size:{width,height}}
 const {p,press,load,close}=await open(browser,width,height,opts)
 const started=Date.now()
 const pause=ms=>record?p.waitForTimeout(ms):undefined
 p.setDefaultTimeout(20000)
 const video=p.video()
 await p.addInitScript(m=>localStorage.setItem('skywake-stage',m),mode)
 await p.goto(url)
 const log=[]
 for(const [name,commands] of runs){
  await load(name)
  const initial=await active(p)
  if(name.endsWith('-stagger'))assert.equal(initial.filter(x=>x.variant).length,2)
  const locked=initial.filter(x=>x.variant)
  assert.equal(await p.evaluate(()=>Fleet.available()),mode==='lit')
  const s=sim.unpack(fs.readFileSync(__dirname+'/fixtures/'+name+'.json','utf8'))
  console.log(tag,name,await gpu(p))
  if(folder)await p.screenshot({path:path.join(folder,tag+'-'+name+'.png'),scale:'css'})
  const forms=s.party.map(()=>new Set())
  await pause(600)
  for(const [turn,cmd] of commands.entries()){
   const atMs=Date.now()-started
   const [op,n]=cmd.split(':')
   const input=n==null?[op]:[op,+n]
   const actor=s.turn
   if(op==='step'){
    await press('chooseStep',null,phone?'[data-order="chooseStep"]':'#orders [data-do=chooseStep]')
    await press('planStep',+n)
   }
   const forecast=await active(p)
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
       const fx=document.querySelector('[data-impact]')
       const outline=document.querySelector('.telegraph')
       const shift=fx?.querySelector('[data-shift]')
       if(shift){
        const defense=stormPhases[+shift.dataset.shift]
        const card=document.querySelector('[data-live="foe0"] small')?.textContent
        if(!card?.includes(defense)||!banner.textContent.includes(defense))throw Error('Mismatched defense '+card)
       }
       const beat=fx?.dataset.intentId?{
        id:fx.dataset.intentId,variant:fx.dataset.variant,call:banner.dataset.intentId,
        announced:document.querySelector('.activeCue')?.dataset.intentId,
        outline:outline?.dataset.intentId,area:[...document.querySelectorAll('[data-threatened]')].map(el=>+el.dataset.threatened),
        recipients:[...document.querySelectorAll('[data-recipient]')].map(el=>+el.dataset.recipient),
        contact:fx.dataset.contact,miss:!!fx.querySelector('[data-miss]'),cut:!!fx.querySelector('[data-interrupt]'),
        clear:[...fx.querySelectorAll('[data-clear]')].map(e=>+e.dataset.clear),
        aid:[...fx.querySelectorAll('[data-aid]')].map(e=>+e.dataset.aid)
       }:null
       window.swingFrames.push([Math.round(performance.now()-start),+banner.dataset.phase,+banner.dataset.form,
        +banner.dataset.duration,banner.textContent,visible,data,beat])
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
   if(name==='stormheart-stagger'&&turn===0){
    assert.ok(s.fx.some(o=>o.op==='phaseShift'&&o.phase===2))
    assert.deepEqual((await active(p)).filter(e=>e.variant),locked)
   }
   if(op==='disrupt'){
    const saved=await active(p)
    assert.deepEqual(saved.filter(e=>e.variant).map(e=>e.cancel),[true,false])
    await p.reload();await press('resume')
    assert.deepEqual(await active(p),saved)
    assert.equal(await p.evaluate(()=>pack(g)),actual)
    assert.equal(await p.evaluate(()=>Fleet.available()),mode==='lit')
   }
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
    let proof
    if(o.intentId){
     const row=forecast.find(v=>v.id===o.intentId)
     assert.ok(row&&!row.cancel)
     const first=segment[0][7]
     for(const key of ['id','call','announced','outline'])assert.equal(first[key],o.intentId,key)
     assert.equal(first.variant,o.variant||'')
     const resolved=segment.find(f=>f[7]?.contact!=='pending')
     const at=resolved[7]
     assert.equal(at.id,o.intentId)
     if(o.timing&&o.op!=='interrupt')assert.equal(segment[0][3],o.timing.durationMs)
     if(o.op==='foe'){
      assert.deepEqual(first.area,o.area)
      assert.equal(first.area.join(' '),row.area)
      if(!o.ok)assert.equal(at.miss,true)
      else assert.equal(resolved,impact)
     }else if(o.op==='evade'){
      assert.equal(at.contact,'clear')
      assert.equal(at.miss,false)
      assert.deepEqual(first.area,o.area)
      assert.deepEqual(at.clear,o.area)
      assert.equal(row.area,first.area.join(' '))
     }else if(o.op==='interrupt'){
      assert.equal(at.cut,true)
      assert.deepEqual(first.recipients,[o.i])
     }else{
      assert.deepEqual(first.recipients,o.targets)
      assert.deepEqual(at.aid,o.targets)
     }
     proof={id:o.intentId,variant:o.variant,forecast:row.area,outline:first.area,recipients:first.recipients,
      contact:at.contact,contactMs:resolved[0]-segment[0][0],nominalMs:o.op==='interrupt'?undefined:o.timing?.impactMs}
    }
    observed.push({move:o.title,form,proof,ms:segment[0][3],ok:o.ok,frames:segment.length,
     start:segment[0][0],impact:impact?.[0],damage:impact?.[5],area:o.area})
   }
   log.push({name,turn,actor,cmd,atMs,observed})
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
 if(!selected){
  const cues=log.flatMap(s=>s.observed).flatMap(o=>o.proof||[])
  assert.ok(cues.some(c=>c.contact==='clear'&&c.variant==='anchorBite'))
  assert.equal(new Set(cues.map(c=>c.variant).filter(Boolean)).size,12)
  const cut=log.findIndex(s=>s.cmd==='disrupt')
  assert.equal(log[cut+1].observed.length,0)
  assert.ok(log[cut+3].observed.some(o=>o.proof?.variant==='drawAcross'))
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
