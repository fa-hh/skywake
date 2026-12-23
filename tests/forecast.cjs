'use strict'
const {webkit}=require('playwright')
const {open,url}=require('./browser.cjs')
const assert=require('node:assert/strict')
const dir=process.env.MEDIA
;(async()=>{
 const b=await webkit.launch()
 try{
  const {p,press,load,close}=await open(b,320,568,{deviceScaleFactor:3,reducedMotion:'reduce'})
  const snap=async name=>{if(dir)await p.screenshot({path:dir+'/'+name+'.png',scale:'css'})}
  await p.goto(url)
  const expected=[['A','Crush','Helm',[0,3]],['B','Claw','Prow 1',[2]],['C','Squall','Rigging',[1,4]],['!','Firework','Prow 2',[5]]]
  for(const mode of ['lit','flat']){
   await p.evaluate(m=>Fleet.quality(m),mode)
   await load()
   for(const stage of ['start','moved']){
    assert.equal(await p.evaluate(()=>Fleet.available()),mode==='lit')
    const line=await p.locator('.theatre .threatLine').innerText()
    assert.match(line,/Next · A Crush → Helm/)
    assert.match(line,/! Trap · Firework → Prow 2/)
    assert.equal(await p.evaluate(()=>scrollY===0&&document.documentElement.scrollWidth===320&&
     document.querySelectorAll('[data-unit]').length===4&&document.querySelectorAll('.aimpoint').length===3&&
     [...document.querySelectorAll('.field,.theatre .threatLine,.deckKeys button')].every(e=>e.getBoundingClientRect().bottom<=568)),true)
    await snap('garden-'+mode+'-'+stage)
    await press('intent')
    for(const [glyph,name,area,ids] of expected){
     const intel=p.locator('.detailRisk [data-threat="'+glyph+'"]')
     const text=await intel.textContent()
     assert.ok(text.includes(name)&&text.includes(area),text)
     assert.deepEqual(await p.locator('[data-glyph="'+glyph+'"]').evaluateAll(list=>list.map(e=>+e.dataset.warning)),ids)
     assert.equal(await intel.getAttribute('data-area'),ids.join(' '))
     if(glyph==='A')assert.equal(text.includes('Kit'),stage==='start')
     if(glyph==="C")assert.equal(text.includes("Kit −5"),stage==='moved')
    }
    await snap('intel-'+stage)
    await press('close')
    if(stage==='start'){
     const before=await p.evaluate(()=>pack(g))
     await press('planStep',1)
     assert.match(await p.locator('.places .chosen').innerText(),/C Squall 86% · 5\sdmg/)
     assert.match(await p.locator('dialog .threatLine').innerText(),/Trap · Firework → Prow 2/)
     assert.equal(await p.evaluate(()=>pack(g)),before)
     await snap('garden-step')
     await press('step',1)
    }
   }
   // Cleared rows and cancelled traps must not consume a die, trigger a
   // phantom animation or inflict damage. Probe a copy of the exact turn.
   const ignored=kind=>p.evaluate(kind=>{
    const s=unpack(pack(g))
    const v=s.battle.line.find(v=>v.kind===kind)
    const state=()=>[s.draws,s.party.map(h=>h.hp),s.fx.length]
    const before=state()
    runIntent(s,v)
    return [before,state()]
   },kind)
   const [before,evaded]=await ignored('foe')
   assert.deepEqual(evaded,before)
   await load('wire-cutters')
   assert.ok(await p.locator('[data-glyph="!"]').count())
   await press('planStep',6)
   await press('step',6)
   assert.equal(await p.locator('[data-glyph="!"],.theatre .threatLine strong').count(),0)
   await press('intent')
   assert.match(await p.locator('.detailRisk [data-threat="!"]').innerText(),/Cancelled/)
   await press('close')
   const [armed,disarmed]=await ignored('trap')
   assert.deepEqual(disarmed,armed)
   await load('lantern-pier')
   await snap('pier-'+mode)
   console.log(mode,'320x568 markers, Step, hazards and Intel matched before and after')
  }
  await close()
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
