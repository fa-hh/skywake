'use strict'
const {chromium,webkit}=require('playwright')
const {url,open,metal}=require('./browser.cjs')
const assert=require('node:assert/strict')
const media=process.env.MEDIA
async function exercise(b,w,h){
 const {p,press,load,close}=await open(b,w,h,{reducedMotion:'reduce'})
 const tag=b.browserType().name()+'-'+w
 const snap=media?async name=>p.screenshot({path:media+'/'+tag+'-'+name+'.png'}):async()=>{}
 const overflow=async()=>{
  const delta=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  assert.ok(delta<=0,tag+' overflows by '+delta)
 }
 await p.goto(url)
 await load('coilwyrm-stagger')
 const init=await p.evaluate(()=>document.activeElement?.dataset.do)
 assert.equal(init,'intent')
 await snap('deck')
 await overflow()
 const names=await p.locator('.forecast[data-beat] .attackName').allInnerTexts()
 assert.ok(names.length>=2&&names.some(n=>n.includes('2')),JSON.stringify(names))
 if(w<=600){
  await press('commands')
  await snap('desk')
  const visible=async()=>{
   const r=await p.locator('.theatre .threatLine').boundingBox()
   const dock=await p.locator('dialog[open]').boundingBox()
   assert.ok(r.y>=-1&&r.y+r.height<dock.y,JSON.stringify({r,dock}))
   const x=await p.locator('.modalhead [data-do=close]').boundingBox()
   assert.ok(x.y>=dock.y&&x.y+x.height<=h)
  }
  await visible()
  await p.locator('.desk .skill').scrollIntoViewIfNeeded()
  await visible()
  await press('close')
  await press('intent')
  await snap('intel')
  await press('close')
  assert.equal(await p.evaluate(()=>scrollY),0)
 }
 await press('guard')
 await press('endTurn')
 await snap('defense')
 assert.ok(await p.locator('[data-last-hit]').count())
 await overflow()
 if(w<=600){
  // A wrapped threat and a supply dialog used to strand shortcuts partly
  // outside the viewport. Check geometry before Playwright can auto-scroll.
  const deckVisible=async()=>{
   const boxes=await p.locator('.theatre .threatLine,.field,.deckKeys button').evaluateAll(nodes=>nodes.map(el=>{
    const r=el.getBoundingClientRect()
    return [el.className,r.top,r.bottom]
   }))
   assert.ok(boxes.length>=5)
   for(const [name,top,bottom] of boxes)assert.ok(top>=0&&bottom<=h,tag+' '+name+' '+top+'..'+bottom)
   await overflow()
  }
  await load('static')
  await deckVisible()
  for(const tea of [true,false]){
   await load('combat-only-siphon')
   await press('commands')
   await press(tea?'teaPicker':'heal')
   await press(tea?'confirmTea':'confirmCare',tea?1:13)
   await press(tea?'tea':'drink',1)
   await deckVisible()
   assert.deepEqual(await p.evaluate(()=>[g.tea,g.tonics,g.party[1].focus]),tea?[1,5,3]:[2,4,1])
   await snap(tea?'tea':'tonic')
  }
 }
 await load('room-route-choice')
 await snap('route')
 const r=await p.locator('[data-do=roomLeave]').last().boundingBox()
 await overflow()
 assert.ok(r.y+r.height<=h)
 console.log(tag,'first focus',init,'Wreck bottom',r.y+r.height)
 await close()
}
;(async()=>{
 for(const type of [webkit,chromium]){
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{for(const [w,h] of [[320,568],[375,667],[390,844],[1376,733]])await exercise(b,w,h)}
  finally{await b.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1})
