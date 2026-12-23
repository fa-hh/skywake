'use strict'
// Use the actual saves, in-game imports and combat buttons. RECORD=1 captures
// one live run at each size. The full matrix also checks alternative responses.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {chromium,webkit}=require('playwright')
const {open,url,metal,gpu}=require('./browser.cjs')
const folder=process.env.MEDIA
const record=process.env.RECORD==='1'
if(record&&!folder)throw Error('Set MEDIA to a capture directory')
if(folder)fs.mkdirSync(folder,{recursive:true})

async function run(browser,width,height,mode,pace){
 const phone=width<600,tag=[width,mode,pace?'turn':'quick'].join('-')
 const opts={deviceScaleFactor:phone?3:1}
 if(record)opts.recordVideo={dir:folder,size:{width,height}}
 const {p,load,press,close}=await open(browser,width,height,opts)
 // In Quick play a single input can run Strike and four queued reactions.
 p.setDefaultTimeout(15000)
 const video=p.video()
 const wait=ms=>record?p.waitForTimeout(ms):undefined
 const snap=async label=>{
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,label+' overflow')
  if(folder&&!record)await p.screenshot({path:path.join(folder,tag+'-'+label+'.png'),scale:'css'})
 }
 const save=()=>p.evaluate(()=>pack(g))
 const reload=async()=>{
  const text=await save()
  await p.reload()
  await press('resume')
  assert.equal(await save(),text)
 }
 const card=i=>press('target',i,'.aimpoint[data-i="'+i+'"]')
 const order=async op=>{
  const selector=phone?'[data-order="'+op+'"]':'.desk [data-do="'+op+'"]'
  const box=await p.locator(selector).last().boundingBox()
  if(phone)assert.ok(box&&box.y>=0&&box.y+box.height<=height+1,op+' '+JSON.stringify(box))
  await press(null,null,selector)
  await wait(340)
 }
 const primary=async op=>{
  await order(op)
  if(pace)await order('endTurn')
 }
 await p.addInitScript(m=>localStorage.setItem('skywake-stage',m),mode)
 await p.goto(url)
 await load('combat-only-siphon')
 if(!pace){await press('menu');await press('changePace')}
 assert.equal(await p.evaluate(()=>Fleet.available()),mode==='lit')
 const renderer=await gpu(p)
 assert.equal(await p.evaluate(()=>g.pace),pace)
 await snap('forecast')
 await wait(680)
 await press('intent')
 const details=p.locator('.detailRisk')
 const intel=await p.locator('dialog').innerText()
 assert.match(intel,/First direct hit loses 3 each round/)
 assert.doesNotMatch(intel,/Windward Seal/)
 assert.match(await details.innerText(),/Siphon[\s\S]*Heal up to 6 HP[\s\S]*Interrupt with arc damage/)
 assert.match(await details.innerText(),/Crosswind[\s\S]*Prow[\s\S]*Yva −4 · Una −5/)
 for(const [letter,area] of [['B',[0]],['C',[2,5]],['A',[]],['!',[4]]]){
  assert.equal(await details.locator('[data-threat="'+letter+'"]').getAttribute('data-area'),area.join(' '))
  assert.deepEqual(await p.locator('[data-glyph="'+letter+'"]').evaluateAll(nodes=>nodes.map(el=>+el.dataset.warning)),area)
 }
 await snap('intel')
 await wait(1100)
 await press('close')
 // The two turn styles differ only in explicit handoffs. Observe the actual
 // phase labels and rendered health, separately from the already-saved result.
 await p.evaluate(()=>{
  const info=window.receipts={labels:[],wind:[],siphon:[]}
  const tick=()=>{
   if(busy){
    const text=document.querySelector('.callout')?.textContent
    if(text&&info.labels.at(-1)!==text)info.labels.push(text)
    if(text==='C Crosswind'){
     const zones=[...document.querySelectorAll('[data-threatened]')].map(e=>+e.dataset.threatened)
     if(zones.length)info.wind=zones
    }
    const heal=document.querySelector('[data-heal]')
    if(heal)info.siphon=[text,heal.textContent,document.querySelector('[data-live="foe0"]').dataset.value]
   }
   requestAnimationFrame(tick)
  }
  tick()
 })
 await order('aim')
 await primary('strike')
 assert.equal(await p.evaluate(()=>g.battle.foes[0].hp),15)
 assert.match(await p.locator('.victim.chosen').innerText(),/Plate/)
 assert.match(await p.locator('.desk .order.strike').innerText(),/5 dmg/)
 await snap('plate')
 await primary('strike')
 assert.equal(await p.evaluate(()=>g.battle.foes[1].hp),19)
 assert.doesNotMatch(await p.locator('.victim.chosen').innerText(),/Plate/)
 await card(2)
 await wait(380)
 await primary('strike')
 await card(2)
 const before=Date.now()
 await primary('strike')
 const elapsed=Date.now()-before
 const result=await p.evaluate(()=>[g.draws,g.party.map(x=>x.hp),g.battle.seats,g.battle.foes.map(x=>x.hp)])
 assert.deepEqual(result,[42,[24,17,23,23],[0,1,4,3],[21,19,3]])
 const receipt=await p.evaluate(()=>window.receipts)
 assert.deepEqual(receipt.wind,[2,5])
 assert.deepEqual(receipt.siphon,['A Siphon','+6 HP','21'])
 assert.ok(receipt.labels.includes('B Claw · Miss'))
 assert.ok(receipt.labels.includes('Crosswind · Rigging 1'))
 assert.ok(await p.evaluate(()=>g.log.some(s=>s.includes('C Crosswind · 69/86'))))
 await snap('resolved')
 await wait(840)
 await reload()
 console.log(tag,renderer,JSON.stringify(result),JSON.stringify(receipt),'Kit through trap including test input overhead',elapsed,'ms')
 if(!record){
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.waitForFunction(()=>motion.matches)
  for(const anchor of [false,true]){
   await load('combat-only-siphon')
   if(!pace){await press('menu');await press('changePace')}
   await order('aim')
   if(anchor){
    await order('anchor');await press('element',3)
    if(pace)await order('endTurn')
   }else await primary('strike')
   await primary('strike')
   if(!anchor){
    await press('teaPicker');await press('confirmTea',1);await press('tea',1)
    await primary('skill')
    assert.match(await p.locator('.predictions .siphon').innerText(),/Cancelled/)
   }else{
    await card(2);await primary('strike')
    await press('intent')
    assert.match(await details.innerText(),/Una −2 · Push prevented/)
    await press('close')
   }
   await card(2);await primary('strike')
   assert.deepEqual(await p.evaluate(()=>[g.draws,g.party.map(h=>h.hp),g.battle.seats,g.battle.foes.map(h=>h.hp)]),
     anchor?[42,[24,17,23,26],[0,1,4,5],[20,19,3]]:[42,[24,17,23,23],[0,1,4,3],[10,3,8]])
   await reload()
  }
  console.log(tag,'anchor and interrupt passed')
 }
 if(record||mode==='lit'){
  if(!record){
   await load('shop-purchased')
   assert.deepEqual(await p.evaluate(()=>[g.coins,g.artifact,g.room.bought]),[0,1,true])
   assert.equal(await p.locator('[data-do=roomBuy]').count(),0)
   await reload()
   await press('roomLeave');await press('enter',1)
   await press('artifactPicker');await press('artifactUse',0)
   assert.equal(await save(),fs.readFileSync(path.join(__dirname,'fixtures/artifact-spent.json'),'utf8'))
   await load('artifact-spent')
   await reload()
   assert.equal(await p.locator('[data-do=artifactPicker]').count(),0)
   await press('strike')
   assert.ok(await p.locator('.curtain').isVisible())
  }
  await load('trap-pending')
  if(!pace){await press('menu');await press('changePace')}
  await snap('trap')
  const back=await p.locator('[data-do=roomBack]').boundingBox()
  assert.ok(back&&back.y>=0&&back.y+back.height<=height,'roomBack '+JSON.stringify(back))
  await wait(650)
  await press('roomBack')
  await snap('choices')
  await wait(750)
  await press('roomPick',0)
  await snap('stall')
  await wait(820)
  await press('roomBuy',1)
  await snap('bought')
  const inventory=()=>p.evaluate(()=>[g.coins,g.draws,g.bag,g.party.map(h=>h.gear[0]),g.room.bought])
  assert.deepEqual(await inventory(),[2,15,[9,2],[1,11,10,10],true])
  await wait(680)
  await press('stallGear',2)
  assert.equal(await p.locator('.baglist .chosen').innerText(),'Storm rod')
  await press('owner',1)
  await snap('equip')
  await wait(720)
  await press('swap',5)
  assert.deepEqual(await inventory(),[2,15,[9,11],[1,2,10,10],true])
  if(!await p.locator('.worn').evaluate(e=>e.open))await press(null,null,'dialog .worn > summary')
  await press('trade',1)
  const choices=p.locator('[data-do=previewTrade]')
  assert.equal(await choices.count(),3)
  for(const choice of await choices.all()){
   const box=await choice.boundingBox()
   assert.ok(box&&box.height>=44&&box.y>=0&&box.y+box.height<=height,'recipient '+JSON.stringify(box))
  }
  await snap('recipients')
  await wait(900)
  await press('previewTrade',4)
  assert.deepEqual(await p.locator('.exchange b').allTextContents(),['Storm rod → Kit','Wind bow → Yva'])
  await snap('trade')
  await wait(940)
  await press('confirmTrade',4)
  await reload()
  assert.deepEqual(await inventory(),[2,15,[9,11],[2,1,10,10],true])
  assert.equal(await p.locator('[data-do=roomBuy]').count(),0)
  if(folder)fs.writeFileSync(path.join(folder,pace?'traded-turn.json':'traded-quick.json'),await save())
  await press('pack',null,'header [data-do=pack]')
  await press('owner',0)
  await wait(750)
  await snap('reloaded')
  console.log(tag,'shop → equip → swap → reload passed')
 }
 await close()
 if(video)await video.saveAs(path.join(folder,tag+'.webm'))
}
async function main(){
 for(const [type,width,height] of [[chromium,1376,733],[webkit,320,568]]){
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{
   for(const mode of record?['lit']:['lit','flat'])
    for(const pace of record?[Number(width>600)]:[1,0])await run(b,width,height,mode,pace)
  }finally{await b.close()}
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
