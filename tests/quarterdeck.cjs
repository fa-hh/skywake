'use strict'
// Use legal command histories for each starting state. Exercise the actual
// hit areas, dialog controls and saved-game reader on the offline build.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {metal,url,open,gpu}=require('./browser.cjs')
async function run(browser,width,height){
 const {p,press,load,close}=await open(browser,width,height,{deviceScaleFactor:width<600?3:1,reducedMotion:'reduce'})
 await p.goto(url)
 const same=async()=>p.evaluate(()=>pack(g))
 const reload=async()=>{
  const text=await same()
  await p.reload()
  await press('resume')
  assert.equal(await same(),text)
 }
 const checkVisible=async selector=>{
  const result=await p.locator(selector).evaluateAll(list=>list.map(e=>{
   const r=e.getBoundingClientRect()
   return [e.textContent,r.width,r.height,r.y,r.bottom,e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))]
  }))
  assert.ok(result.length,selector)
  for(const [text,w,h,top,bottom,hit] of result){
   assert.ok(w>=44&&h>=44&&top>=0&&bottom<=height+1&&hit,JSON.stringify([text,w,h,top,bottom,hit]))
  }
 }
 const clean=async()=>{
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
   [...document.querySelectorAll('dialog[open],.match,.field,.slotCard')].every(e=>e.scrollWidth<=e.clientWidth+1)),true)
 }
 for(const mode of ['lit','flat']){
  for(const q of [0,1,2,3,4,5,6,7]){
   const info=await p.evaluate(({q,mode})=>{
    Fleet.quality(mode)
    const s=expedition([0,3,0,13,0,1,2,3],1)
    action(s,['enter',0])
    for(const to of [1,0,2,4]){
     if(openSeats(s.battle).includes(q))break
     for(const a of [['step',to],['strike'],['endTurn']])action(s,a)
    }
    start(s)
    const points=[...document.querySelectorAll('[data-plate]')].map(e=>e.getBoundingClientRect())
    return {name:seatName(q),n:s.turn,draws:s.draws,count:points.length,
      rows:new Set(points.map(e=>Math.round(e.bottom))).size,
      columns:new Set(points.map(e=>Math.round(e.left))).size,using:Fleet.available(),
      hazard:risksAt(s.battle,q).map(v=>v.name)}
   },{q,mode})
   assert.equal(info.using,mode==='lit')
   assert.deepEqual([info.count,info.columns,info.rows],[8,4,2])
   await clean()
   const selector='.emptySeat[data-i="'+q+'"]'
   await checkVisible(selector)
   assert.ok((await p.locator(selector).getAttribute('aria-label')).includes(info.name))
   const before=await same()
   await press(null,null,selector)
   const choice=p.locator('dialog .places .chosen')
   assert.ok((await choice.innerText()).includes(info.name))
   for(const name of info.hazard)assert.ok((await choice.innerText()).includes(name))
   assert.equal(await same(),before)
   await press('step',q)
   assert.deepEqual(await p.evaluate(()=>[g.battle.seats[g.turn],g.draws,g.turn]),[q,info.draws,info.n])
   assert.equal(JSON.parse(await same()).version,q>5?6:5)
   assert.equal(await p.locator('.emptySeat').count(),0)
   await reload()
   assert.equal(await p.evaluate(()=>g.battle.seats[g.turn]),q)
  }
  await load('hold-midturn')
  assert.deepEqual(await p.evaluate(()=>[g.battle.seats,g.turn,g.battle.side.op]),[[6,7,4,5],1,'step'])
  assert.equal(await p.evaluate(()=>Fleet.available()),mode==='lit')
  await press('skill',null,width<600?'[data-order=skill]':undefined)
  await press('endTurn',null,width<600?'[data-order=endTurn]':undefined)
  assert.equal(await p.evaluate(()=>g.turn),2)
  await reload()
  console.log(browser.browserType().name(),width,mode,await gpu(p),'8 destinations, previews, reloads and mid-turn import passed')
 }
 await load('storm-rod')
 const unclaimed=await same()
 const modal=p.locator('dialog[open] .match')
 assert.equal(await modal.getAttribute('data-hero'),'3')
 await p.keyboard.press('Escape')
 assert.equal(await same(),unclaimed)
 await press('compareLoot')
 for(const [index,name,old,change] of [[0,'Brin','Coal knife','Lose Cinder Coil'],[1,'Orris','Frost sling','Lose Rimeglass'],[2,'Nix','Spark fork','Keep Stormwire'],[3,'Pip','Coal knife','Lose Cinder Coil'],[1,'Orris','Frost sling','Lose Rimeglass']]){
  await press('recipient',index)
  assert.equal(await same(),unclaimed)
  assert.equal(await modal.getAttribute('data-hero'),String(index))
  const copy=await modal.innerText()
  for(const term of [name,old,change,'+4','Storm rod'])assert.ok(copy.includes(term),term+' '+copy)
  await checkVisible('dialog .recipients button,dialog .lootActions button')
  await clean()
 }
 await reload()
 assert.ok(await modal.isVisible())
 await p.locator('dialog [data-do=recipient][data-i="1"]').focus()
 await p.keyboard.press('Enter')
 assert.equal(await modal.getAttribute('data-hero'),'1')
 await press('collect',1)
 assert.equal(await modal.getAttribute('data-slot'),'1')
 assert.ok((await modal.innerText()).includes('Empty slot'))
 assert.deepEqual(await p.evaluate(()=>[g.party.map(h=>h.gear[0]),g.bag,g.loot.length]),[[9,2,11,9],[10],1])
 await press('recipient',2)
 await press('collect',4)
 await reload()
 assert.deepEqual(await p.evaluate(()=>[g.bag,g.loot.length,modal.open]),[[10,4],0,false])
 console.log(width,'weapon comparison, dismissal, switch, equip, second drop, stash and reload passed')
 // Exhaustively exercise long descriptions, a previous item, pass-and-play
 // names, duplicate items and trained Stormwire. These are display fixtures.
 const stats=await p.evaluate(()=>{
  let count=0,maxScroll=0
  for(let id=0;id<9;id++){
   const k=slot(id)
   for(let old=3*k;old<3*k+3;old++){
    const s=expedition([0,3,1,1,5,6,7,0],1)
    s.pass=false;s.phase='loot';s.loot=[{id,from:'Cloud rook'}]
    s.party[0].path=1
    s.party[0].gear[k]=old
    if(modal.open)modal.close()
    start(s)
    const pair=[...modal.querySelectorAll('.slotCard')].map(e=>+e.dataset.item)
    if(pair[0]!==old||pair[1]!==id)throw Error('wrong slot '+pair)
    if(id===2&&!modal.innerText.includes('12 if both'))throw Error('Overload missing')
    if(modal.scrollWidth>modal.clientWidth+1)throw Error('overflow '+pair)
    const btn=modal.querySelector('.lootActions .gold'),r=btn.getBoundingClientRect()
    if(r.bottom>innerHeight||!btn.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))throw Error('equip hidden '+pair)
    maxScroll=Math.max(maxScroll,modal.scrollHeight-modal.clientHeight)
    count++
   }
  }
  return {count,maxScroll}
 })
 console.log(width,stats)
 await close()
}
;(async()=>{
 for(const [type,width,height] of [[chromium,1440,900],[webkit,390,844],[webkit,320,568]]){
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{await run(b,width,height)}finally{await b.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1})
