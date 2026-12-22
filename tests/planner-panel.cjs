'use strict'
// Test the offline release with real pointer events. WebKit does not
// automatically focus a tapped or clicked button before opening a dialog.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {chromium,webkit}=require('playwright')
const {open,url,metal}=require('./browser.cjs')
const kit=fs.readFileSync(path.join(__dirname,'initiative/kit-plan-and-tao-bonus-announcement.json'),'utf8')

async function exercise(b,width,height,input){
 const engine=b.browserType().name(),tag=engine+'-'+width+'-'+input
 const {p,close}=await open(b,width,height,{hasTouch:input==='tap',reducedMotion:'reduce'})
 const key=input==='keyboard'
 const tab=()=>p.keyboard.press(engine==='webkit'?'Alt+Tab':'Tab')
 const shot=async label=>{
  if(process.env.MEDIA)await p.screenshot({path:path.join(process.env.MEDIA,tag+'-'+label+'.png'),scale:'css'})
 }
 const save=()=>p.evaluate(()=>pack(g))
 const control=(name,n)=>p.locator(`[data-do="${name}"]${n==null?'':'[data-i="'+n+'"]'}:visible`).last()
 const focus=()=>p.evaluate(()=>document.activeElement?.dataset.do)
 const activate=async(name,n)=>{
  const el=control(name,n)
  if(key){
   // Walk the actual dialog order, including the first-use dismissal.
   if(name==='turnPlan')return p.keyboard.press('p')
   for(let i=0;i<12&&!await el.evaluate(button=>document.activeElement===button);i++)await tab()
   assert.ok(await el.evaluate(button=>document.activeElement===button),tag+' Tab to '+name)
   await p.keyboard.press('Enter')
  }else await el[input]()
 }
 const back=async()=>{
  await p.waitForFunction(()=>{
   const el=document.activeElement,r=el.getBoundingClientRect()
   return !modal.open&&el.dataset.do==='turnPlan'&&r.top>=0&&r.bottom<=innerHeight&&
    r.left>=0&&r.right<=innerWidth&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  })
 }
 const show=async(first)=>{
  const before=await p.locator('.field').boundingBox()
  await activate('turnPlan')
  assert.equal(await focus(),'close')
  assert.equal(await p.locator('[data-tip=turn-plan]').count(),Number(first))
  const pane=await p.locator('dialog').boundingBox()
  const field=await p.locator('.field').boundingBox()
  assert.equal(field.height,before.height,tag+' board height')
  assert.equal(field.width,before.width,tag+' board width')
  for(const sel of ['.field','.foelist .chosen','.theatre .threatLine','.bonusWatch',width<600?'.phoneTurn':'.party .mate']){
   const r=await p.locator(sel).first().boundingBox()
   assert.ok(r&&r.y>=0&&r.y+r.height<=height&&
     (r.y+r.height<=pane.y||r.x+r.width<=pane.x),tag+' panel covers '+sel)
  }
  assert.ok(await p.evaluate(()=>!scrollY&&!modal.scrollTop&&modal.scrollWidth<=modal.clientWidth))
  if(first){
   const tip=await p.locator('[data-tip=turn-plan]').boundingBox()
   const head=await p.locator('.modalhead').boundingBox()
   const got=await control('dismissHint').boundingBox()
   assert.ok(tip.y>=head.y+head.height&&tip.y+tip.height<=pane.y+pane.height,tag+' first tip')
   assert.ok(got.height>=44&&got.width>=44)
  }
 }
 try{
  await p.goto(url)
  await p.evaluate(s=>{Fleet.quality('lit');start(unpack(s))},kit)
  await show(true)
  await shot('first')
  await activate('dismissHint')
  assert.equal(await focus(),'close',tag+' focus after Got it')
  assert.equal(await p.locator('[data-tip=turn-plan]').count(),0)
  await shot('dismissed')
  await activate('planTarget',1)
  assert.equal(await control('planTarget',1).getAttribute('aria-pressed'),'true')
  assert.equal(await save(),kit)
  await shot('preview-b')
  if(key)await p.keyboard.press('Escape')
  else await activate('close')
  await back()
  assert.equal(await save(),kit)
  await shot('closed')
  await p.reload()
  await p.evaluate(s=>start(unpack(s)),kit)
  await show(false)
  await activate('jumpWeights')
  await activate('editTurnWeights')
  await p.locator('.planWeights input').nth(1).fill('100')
  await activate('saveTurnWeights')
  const weighted=await save()
  assert.match(await p.locator('#autoScope').innerText(),/stops at handoff.*weights persist/i)
  await p.keyboard.press('Escape')
  await back()
  assert.equal(await save(),weighted)
  if(input==='tap'&&width===1376){
   // Use actual touch on a wide viewport. The default helper uses a
   // mouse at this width. Interrupt before the first Auto command.
   await show(false)
   await activate('jumpWeights')
   await activate('autoTurn')
   await activate('takeTurnControl')
   await back()
   assert.equal(await p.evaluate(()=>turnPilot.active(g)),false)
   await p.waitForTimeout(1150)
   assert.equal(await save(),weighted,tag+' cancelled Auto changed the save')
   await shot('manual-control')
  }
  const advance=async(expectedPass)=>{
   if(key)await p.keyboard.press('e')
   else await p.locator(width<600?'[data-order=endTurn]':'.advanceTurn')[input]()
   const pass=await p.evaluate(()=>g.pass)
   if(expectedPass!==undefined)assert.equal(pass,expectedPass)
   if(pass){
    if(key)await p.keyboard.press('r')
    else await activate('ready')
   }
  }
  // With the same settings, the first pass clears Auto. In solo mode
  // Kit acts again after Brin, Tao and Tao's bonus turn.
  for(const coop of [true,false]){
   if(!coop){
    await p.evaluate(()=>{
     const s=tempoVoyage([0,3,0,23,4,0,6],1)
     action(s,['enter',0])
     action(s,['turnWeights',[0,100,0,0,0,0]])
     start(s)
    })
   }
   await show(false)
   if(!coop)assert.match(await p.locator('.planAuto').innerText(),/repeats.*highlighted foe/s)
   await activate('jumpWeights')
   const note=await p.locator('#autoScope').boundingBox()
   const panel=await p.locator('dialog').boundingBox()
   assert.ok(note.y+note.height<panel.y+panel.height,tag+' Auto explanation clipped')
   assert.equal(await control('autoTurn').getAttribute('aria-describedby'),'autoScope')
   await shot(coop?'coop':'solo')
   await activate('autoTurn')
   await p.waitForFunction(()=>g.waiting?.op==='strike')
   await advance(coop)
   assert.equal(await p.evaluate(()=>hero(g).id),0)
   for(let i=0;i<3;i++){
    if(key)await p.keyboard.press('2')
    else await p.locator(width<600?'[data-order=guard]':'#orders [data-do=guard]')[input]()
    await advance()
   }
   assert.equal(await p.evaluate(()=>hero(g).id),4)
   assert.deepEqual(await p.evaluate(()=>planWeights(g)),[0,100,0,0,0,0])
   if(coop){
    assert.equal(await p.evaluate(()=>turnPilot.active(g)),false)
    const manual=await save()
    await p.waitForTimeout(1200)
    assert.equal(await save(),manual)
   }else await p.waitForFunction(()=>g.waiting?.op==='strike')
   await shot(coop?'manual':'repeat')
  }
  console.log(tag,'first open, dismissal, preview, focus, weights, co-op stop and solo repeat passed')
 }catch(e){await shot('failure');throw e}
 finally{await close()}
}

;(async()=>{
 for(const type of [webkit,chromium]){
  const browser=await type.launch(type===chromium?{args:metal}:{})
  try{
   for(const input of ['tap','click','keyboard']){
    for(const [w,h] of [[320,568],[568,320],[1376,733]])await exercise(browser,w,h,input)
   }
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1})
