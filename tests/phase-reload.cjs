'use strict'
// Reload a committed strike in the middle of the *visual* phase change.
// Also compare the automatic enemy response to the explicit handoff.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {open,url,metal}=require('./browser.cjs')
const {api}=require('./voyage-six-matrix.cjs')
const {fixtures}=require('./voyage-six-fixtures.cjs')
const examples=fixtures()
async function check(browser,width,height,mode){
 const {p,press,load,close}=await open(browser,width,height,{deviceScaleFactor:width<600?3:1})
 await p.goto(url)
 await p.evaluate(m=>Fleet.quality(m),mode)
 const selector=op=>width<600?'[data-order="'+op+'"]':'.desk [data-do="'+op+'"]'
 const order=op=>press(null,null,selector(op))
 const saved=()=>p.evaluate(()=>pack(g))
 const restore=async state=>{
  await p.reload()
  await press('resume')
  assert.equal(await saved(),api.pack(state))
  assert.equal(await p.evaluate(()=>Fleet.available()),mode==='lit')
 }
 for(const [attack,phase,area] of [['staticWake',1,'1 4'],['doubleSurge',2,'0 3 1 4']]){
  const id='stormheart-'+attack
  const queue=p.locator('.predictions [data-cue="'+attack+'"]')
  const state=api.unpack(examples[id])
  await load(id)
  if(phase===1){
   for(const op of ['strike','endTurn']){api.action(state,[op]);await order(op)}
  }
  assert.equal(await queue.getAttribute('data-area'),area)
  api.action(state,['strike'])
  const strike=p.locator(selector('strike')).last()
  if(width<600)await strike.tap()
  else await strike.click()
  await p.waitForFunction(phase=>{
   if(!busy||!document.querySelector('[data-shift]'))return false
   const tag=document.querySelector('[data-live="foe0"] small').textContent
   if(!tag.includes(stormPhases[phase]))throw Error('Stale defense '+tag)
   return true
  },phase)
  await restore(state)
  assert.equal(await queue.getAttribute('data-area'),area)
  assert.equal(await p.locator('[data-monster="0"]').getAttribute('data-phase'),String(phase+1))
  await press('intent')
  assert.match(await p.locator('dialog').innerText(),phase===1?/Surging.*5 pp/:/Fractured.*gone/)
  assert.equal(await p.locator('dialog [data-cue="'+attack+'"]').getAttribute('data-area'),area)
  await press('close')
  const compare=()=>p.evaluate(()=>[g.draws,g.party.map(x=>x.hp),g.battle.foes.map(x=>x.hp),g.battle.seats])
  await order('endTurn')
  if(phase===2){await order('guard');await order('endTurn')}
  const turn=await compare()
  await p.emulateMedia({reducedMotion:'reduce'})
  await load(id)
  await press('menu');await press('changePace')
  await order('strike');await order(phase===1?'strike':'guard')
  assert.deepEqual(await compare(),turn)
  await p.emulateMedia({reducedMotion:'no-preference'})
  console.log(width,mode,attack,'mid-shift reload, Intel and reduced Quick play matched',JSON.stringify(turn))
 }
 await close()
}
async function run(){
 for(const [type,width,height] of [[chromium,1376,733],[webkit,320,568]]){
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{for(const style of ['lit','flat'])await check(b,width,height,style)}finally{await b.close()}
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
