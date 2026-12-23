'use strict'
// Use the browser's real Tab order and actual touch targets. The reference
// engine has no knowledge of Mica or of any browser preferences.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {open,url,metal}=require('./browser.cjs')
const {g:engine}=require('./voyage-seven-matrix.cjs')
const media=process.env.MEDIA
async function exercise(b,w,h,keyboard){
 const phone=w<600,tag=[b.browserType().name(),w,keyboard?'keys':'touch'].join('-')
 const {p,close}=await open(b,w,h,{hasTouch:true,deviceScaleFactor:phone?3:1,reducedMotion:keyboard?'reduce':'no-preference'})
 const snap=async label=>{if(media)await p.screenshot({path:media+'/'+tag+'-'+label+'.png',scale:'css'})}
 const state=()=>p.evaluate(()=>pack(g))
 const slots=()=>p.evaluate(()=>['auto','slot'].map(s=>localStorage.getItem(keys+s)))
 const is=async(selector,n=1)=>assert.equal(await p.locator(selector+':visible').count(),n,tag+' '+selector)
 const co=Number(keyboard!==(b.browserType()===webkit)),pace=Number(w!==390)
 const order=op=>nav(phone?'@'+op:op,null,phone)
 const nav=async(op,i,check=true)=>{
  const sel=op.startsWith('@')?'[data-order='+op.slice(1)+']':'[data-do="'+op+'"]'+(i==null?'':'[data-i="'+i+'"]')
  const target=p.locator(sel+':visible').last()
  if(keyboard){
   let count=0
   while(!(await p.evaluate(sel=>document.activeElement.matches(sel),sel))){
    assert.ok(++count<62,tag+' cannot tab to '+sel)
    await p.keyboard.press(b.browserType()===webkit?'Alt+Tab':'Tab')
   }
   assert.ok(await p.evaluate(()=>{
    const a=document.activeElement,r=a.getBoundingClientRect()
    return a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
   }),tag+' focus hidden '+sel)
   await p.keyboard.press('Enter')
  }else if(check){
   const r=await target.boundingBox()
   assert.ok(r&&r.y>=-1&&r.y+r.height<=h+1&&r.width>=44&&r.height>=44,tag+sel+JSON.stringify(r))
   await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)
  }else await target.tap()
  await p.waitForFunction(()=>!busy)
  // The dialog closes synchronously, but its close event returns focus
  // and frames the tutorial shortcuts before we can measure the next tap.
  if(op==='close')await p.waitForFunction(()=>!modal.open&&!modal.launcher)
 }
 const card=async(n,op)=>{
  assert.equal(await p.locator('[data-lesson]').count(),1,tag+' lesson '+n)
  assert.equal(await p.locator('[data-lesson]').getAttribute('data-lesson'),String(n))
  const positions=await p.evaluate(op=>{
   const note=document.querySelector('[data-lesson]'),target=document.querySelector('[data-do='+op+']')
   return [document.documentElement.scrollWidth-innerWidth,...[note,note.querySelector('button'),target].map(el=>{
    const r=el.getBoundingClientRect()
    return [Math.round(r.top),Math.round(r.bottom),el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))]
   })]
  },op)
  assert.ok(positions[0]<=0)
  for(const [top,bottom,hit] of positions.slice(1))assert.ok(top>=-1&&bottom<=h+1&&hit,tag+' step '+n+' '+JSON.stringify(positions))
  if(n===4&&phone)assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.theatre .threatLine,.field,.deckKeys button')].every(e=>{
   const r=e.getBoundingClientRect()
   return r.top>=0&&r.bottom<=innerHeight+1
  })),tag+' shortcuts or threats cut off')
  await snap('step'+n)
 }
 try{
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready)
  await card(1,'fair')
  await nav('fair')
  await nav('pace',pace)
  await card(2,'recruit')
  await nav('recruit')
  await nav('local',co)
  await card(3,'sail')
  await nav('sail')
  const s=engine.unpack(await state())
  assert.equal(s.pace,pace)
  assert.equal(s.local,co)
  const check=async(...cmd)=>{
   engine.action(s,cmd)
   assert.equal(await state(),engine.pack(s),tag+' '+cmd)
  }
  if(co){await nav('ready',null,false);await check('ready')}
  await is('[data-tip=focus]')
  await snap('landing')
  await nav('dismissHint')
  await is('[data-tip=focus]',0)
  await nav('saves')
  await nav('save',null,false)
  const checkpoint=await state()
  await p.reload()
  await is('[data-lesson]',0)
  await nav('resume')
  await is('[data-tip=focus]',0)
  assert.equal(await state(),checkpoint)
  await nav('enter',0)
  await check('enter',0)
  await card(4,'intent')
  await nav('intent')
  await is('[data-tip=intel]')
  await snap('intel')
  await nav('dismissHint')
  assert.ok(await p.evaluate(()=>document.activeElement===modal.querySelector('.modalhead button')))
  await nav('close')
  assert.equal(await state(),engine.pack(s))
  if(w===390)await nav('skipTour')
  await order('strike')
  await check('strike')
  await is('[data-lesson]',0)
  await p.reload()
  await is('[data-lesson]',0)
  await snap('return')
  await nav('resume')
  await is('[data-lesson]',0)
  assert.equal(await state(),engine.pack(s))
  if(pace){await order('endTurn');await check('endTurn')}
  if(co){
   await is('[data-do=ready]')
   await snap('pass')
   await nav('ready',null,false)
   await check('ready')
  }
  await nav('intent')
  await is('[data-tip=intel]',0)
  await nav('close')
  await nav('menu')
  await nav('toggleHints',null,false)
  await is('[data-do=toggleHints][aria-pressed=false]')
  await nav('home',null,false)
  await p.reload()
  await is('[data-do=toggleHints][aria-pressed=false]')
  const expected=[engine.pack(s),checkpoint]
  assert.deepEqual(await slots(),expected)
  await nav('replayTour')
  await snap('practice')
  await is('[data-lesson="1"]')
  await nav('fair')
  await nav('recruit')
  await nav('sail')
  if(await p.evaluate(()=>g.pass))await nav('ready',null,false)
  await is('[data-tip]',0)
  await is('[data-do=saves]',0)
  await nav('enter',0)
  await is('[data-lesson="4"]')
  await nav('intent')
  await is('[data-tip]',0)
  await nav('close')
  await order('strike')
  await snap('exit')
  await nav('home',null,false)
  assert.deepEqual(await slots(),expected)
  await nav('guide',null,false)
  await nav('resetHints',null,false)
  await snap('settings')
  await nav('close')
  await p.reload()
  await is('[data-do=toggleHints][aria-pressed=true]')
  await nav('resume')
  assert.equal(await state(),expected[0])
  await nav('intent')
  await is('[data-tip=intel]')
  await nav('close')
  await nav('saves')
  await is('[data-tip=save]')
  await nav('load',null,false)
  await nav('restore',null,false)
  assert.equal(await state(),expected[1])
  await is('[data-tip=focus]')
  await is('[data-lesson]',0)
  console.log(tag,co?'pass':'solo',pace?'turn-based':'quick','tour, hints, replay, reload & bookmark passed')
 }catch(e){await snap('failure');throw e}
 finally{await close()}
}
// Skip on every page, change the suggested crew, then simulate a browser
// with storage denied. None of these paths should need a tutorial save.
async function edges(b){
 const {p,press,close}=await open(b,320,568,{reducedMotion:'reduce'})
 const noCard=async()=>assert.equal(await p.locator('[data-lesson]').count(),0)
 const snapshot=async label=>{if(media)await p.screenshot({path:media+'/'+b.browserType().name()+'-320-'+label+'.png',scale:'css'})}
 try{
  await p.goto(url)
  for(const n of [1,2,3,4]){
   if(n!==1)await press('replayTour')
   if(n>=2)await press('fair')
   if(n>=3)await press('recruit')
   if(n===4){
    for(const i of [7,6,5])await press('crew',i)
    assert.ok(await p.locator('[data-do=sail]').isDisabled())
    await press('crew',0)
    assert.match(await p.locator('#micaCue').innerText(),/Kit, Brin/)
    await press('sail')
    assert.deepEqual(await p.evaluate(()=>g.party.map(h=>h.id)),[4,0])
    await press('enter',0)
    await press('target',1,'.victim[data-i="1"]')
    const packed=await p.evaluate(()=>pack(g))
    await p.reload()
    await press('resume')
    assert.equal(await p.evaluate(()=>pack(g)),packed)
    assert.equal(await p.locator('.victim[aria-pressed=true]').getAttribute('data-i'),'1')
    await press('chooseStep')
    await snapshot('berth')
    await press('dismissHint')
    await press('close')
    await press('chooseStep')
    assert.equal(await p.locator('[data-tip=step]').count(),0)
    await press('close')
    assert.equal(await p.evaluate(()=>pack(g)),packed)
   }
   assert.equal(await p.locator('[data-lesson]').getAttribute('data-lesson'),String(n))
   await press('skipTour')
   await noCard()
   await p.reload()
   await noCard()
   assert.equal(await p.locator('[data-do=replayTour]').count(),1)
   if(n<4)assert.equal(await p.evaluate(()=>localStorage.getItem(keys+'auto')),null)
  }
  await press('resume')
  await noCard()
  const original=await p.evaluate(()=>pack(g))
  await press('menu');await press('home');await press('replayTour')
  await press('fair');await press('recruit');await press('sail')
  await press('enter',0)
  await p.reload()
  await press('resume')
  assert.equal(await p.evaluate(()=>pack(g)),original)
  await noCard()
  await p.addInitScript(()=>{
   Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage denied','SecurityError')}})
  })
  await p.reload()
  assert.ok(await p.locator('[role=alert]').isVisible())
  await press('skipTour')
  await press('toggleHints')
  await press('fair');await press('recruit');await press('sail')
  await noCard()
  assert.equal(await p.locator('[data-tip]').count(),0)
  await press('enter',0);await press('strike')
  assert.equal(await p.evaluate(()=>g.waiting.op),'strike')
  assert.ok(await p.locator('.warn').isVisible())
  console.log(b.browserType().name(),'320 skip ×4, edited crew, restored target, Step, practice reload and storage denial passed')
 }finally{await close()}
}

;(async()=>{
 for(const type of [webkit,chromium]){
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{
   await edges(b)
   for(const [w,h] of [[320,568],[390,844],[1376,733]])for(const key of [false,true])await exercise(b,w,h,key)
  }
  finally{await b.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1})
