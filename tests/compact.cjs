'use strict'
// End-to-end checks for the four portable initiative saves. No clock or
// command injection. MEDIA writes viewport captures at CSS pixel size.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {open,metal,url}=require('./browser.cjs')
const fixture=name=>path.join(__dirname,'initiative',name+'.json')
const saved=name=>fs.readFileSync(fixture(name),'utf8')
const kit='kit-plan-and-tao-bonus-announcement',hit='kit-cinder-coil-committed'
const tao='tao-extra-turn-active',rush='coilwyrm-rush-announcement'

async function verify(b,w,h,mode){
 const mobile=w<=600,tag=[b.browserType().name(),w,mode].join('-')
 const {p,press,close}=await open(b,w,h,{hasTouch:true,deviceScaleFactor:mobile?3:1,reducedMotion:'no-preference'})
 const state=()=>p.evaluate(()=>pack(g))
 const spot=sel=>p.locator(sel).filter({visible:true}).first()
 const snap=async label=>{
  if(process.env.MEDIA)await p.screenshot({path:path.join(process.env.MEDIA,tag+'-'+label+'.png'),scale:'css'})
 }
 const hot=async key=>{
  await p.keyboard.press(key)
  await p.waitForFunction(()=>!busy)
 }
 async function tap(sel){
  const button=spot(sel)
  const r=await button.boundingBox()
  assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=w+1&&r.y+r.height<=h+1&&r.width>=43.9&&r.height>=43.9,tag+' '+sel+JSON.stringify(r))
  await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)
  await p.waitForFunction(()=>!busy)
 }
 const use=op=>tap(mobile?'[data-order='+op+']':'#orders [data-do='+op+']')
 async function board(){
  const issue=await p.evaluate(()=>{
   if(document.documentElement.scrollWidth>innerWidth||scrollY)return 'page panned'
   for(const selector of ['.field','.foelist .chosen','.theatre .threatLine',innerWidth<600?'.phoneTurn':'.party .mate']){
    const el=app.querySelector(selector),r=el?.getBoundingClientRect()
    if(!r||r.width<=0||r.top<0||r.bottom>innerHeight+1)return selector+' '+JSON.stringify(r)
    if(modal.open){
     const d=modal.getBoundingClientRect()
     if(d.top<r.bottom-1&&d.left<r.right-1&&d.right>r.left&&d.bottom>r.top)return 'covered '+selector
     if(modal.scrollWidth>modal.clientWidth)return 'wide sheet'
    }
   }
   if(!app.querySelector('.victim.chosen[data-i="'+g.battle.target+'"]'))return 'target mismatch'
   return ''
  })
  assert.equal(issue,'',tag)
 }
 async function importFile(name){
  await press('saves')
  await press('import')
  await p.locator('#import').setInputFiles(fixture(name))
  await press('restore')
  assert.equal(await state(),saved(name))
  assert.equal(await p.evaluate(()=>Fleet.available()),mode==='lit')
  await board()
 }
 async function resume(){
  const previous=await state()
  await p.reload()
  await press('resume')
  assert.equal(await state(),previous)
  await board()
 }
 async function bottom(){
  await board()
  const tripwire=p.locator('.detailRisk .trap')
  assert.match(await tripwire.innerText(),/Tripwire.*65%.*Rigging 2.*Tao −3/s)
  await tripwire.evaluate(el=>el.scrollIntoView({block:'end'}))
  assert.ok(await p.evaluate(()=>modal.scrollTop>0))
  const r=await tripwire.boundingBox()
  assert.ok(r.y+r.height<=h+1)
 }
 try{
  await p.goto(url)
  await p.evaluate(m=>Fleet.quality(m),mode)
  await importFile(rush)
  await tap('.victim[data-i="1"]')
  const chosen=await state()
  assert.match(await p.locator('.bonusWatch').innerText(),/Extra turn.*B Rush → Prow 1/s)
  assert.equal(await p.locator('[data-extra-mark=rush]').getAttribute('data-warning'),'2')
  await snap('rush')
  await tap('.timeline [data-do=intent]')
  assert.equal(await p.locator('[data-tip=intel]').count(),1)
  const forecast=p.locator('.detailRisk [data-variant=rush]')
  assert.match(await forecast.innerText(),/82%.*Prow 1.*Brin −1.*Piercing · 20% resistance/s)
  assert.equal(await forecast.getAttribute('data-area'),'2')
  await bottom()
  await snap('tripwire')
  await tap('.modalhead [data-do=close]')
  assert.equal(await p.locator('dialog[open]').count(),0)
  assert.equal(await state(),chosen)
  await board()
  await hot('i')
  await bottom()
  await p.evaluate(()=>modal.scrollTop=modal.scrollHeight)
  await snap('end-of-intel')
  await hot('Escape')
  await p.waitForFunction(()=>document.activeElement?.dataset.do==='intent')
  assert.equal(await state(),chosen)
  assert.equal(await p.evaluate(()=>g.battle.target),1)
  await board()
  await resume()
  for(let n=0;n<3;n++){
   if(n)await tap('.relay [data-do=ready]')
   await use('guard')
   await board()
   assert.equal(await p.evaluate(()=>g.waiting.op),'guard')
   await use('endTurn')
   await board()
   if(n<2){
    assert.ok(await p.evaluate(()=>g.pass))
    if(!n){await snap('ready');await resume()}
   }
  }
  assert.deepEqual(await p.evaluate(()=>{
   const v=g.fx.find(c=>c.intentId==='0-1-rush'),r=g.dice.find(d=>d.label==='B Rush')
   return [v.area,v.struck,r.value,r.chance,g.battle.round]
  }),[[2],[[1,1]],20,82,1])
  await resume()
  await importFile(kit)
  assert.match(await p.locator('.bonusWatch').innerText(),/Extra turn.*Tao/s)
  await hot('p')
  await board()
  const card=p.locator('.planMoves>div').filter({hasText:'Cinder Coil'})
  assert.match(await card.innerText(),/88% hit · 4 damage on hit · Ember · 25% resistance · Scorch 65%/)
  await card.evaluate(el=>el.scrollIntoView({block:'start'}))
  await snap('cinder')
  await hot('Escape')
  assert.equal(await state(),saved(kit))
  await hot('4')
  assert.equal(await state(),saved(hit))
  await importFile(hit)
  await resume()
  assert.deepEqual(await p.evaluate(()=>[g.waiting.dmg,g.dice.map(r=>[r.value,r.chance,r.ok])]),[4,[[96,65,false],[51,88,true]]])
  await hot('e')
  for(let n=0;n<2;n++){
   await board()
   assert.ok(await p.evaluate(()=>g.pass))
   const pending=await state()
   for(const key of ['1','2','p','d','i','e'])await hot(key)
   assert.equal(await state(),pending)
   if(!n)await resume()
   await hot('r')
   await hot('2')
   await hot('e')
  }
  assert.equal(await state(),saved(tao))
  await importFile(tao)
  await resume()
  assert.match(await p.locator('.bonusWatch').innerText(),/Extra turn now.*Tao/s)
  assert.equal(await p.locator('.relay').count(),0)
  await snap('tao')
  await hot('d')
  await board()
  assert.ok(await p.locator('dialog #orders').count())
  await hot('Escape')
  await hot('1')
  await hot('e')
  assert.equal(await p.evaluate(()=>g.battle.round),1)
  await resume()
  console.log(tag,'4 saves, keyboard + touch, forecasts, extra slots, Tripwire, handoffs and reloads passed')
 }catch(err){
  if(process.env.MEDIA)await snap('failure')
  throw err
 }finally{await close()}
}
;(async()=>{
 for(const type of [chromium,webkit]){
  if(process.env.ENGINE&&type.name()!==process.env.ENGINE)continue
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{
   for(const [w,h] of [[320,568],[390,844],[1376,733]]){
    if(process.env.WIDTH&&w!==Number(process.env.WIDTH))continue
    for(const mode of ['lit','flat']){
     if(process.env.RENDERER&&mode!==process.env.RENDERER)continue
     await verify(b,w,h,mode)
    }
   }
  }finally{await b.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1})
