'use strict'
// Run against the standalone game. Resize the same open sheet so replacing
// the underlying battlefield cannot silently reset the preview or form.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {chromium,webkit}=require('playwright')
const {open,url,metal}=require('./browser.cjs')
const fixture=name=>fs.readFileSync(path.join(__dirname,name+'.json'),'utf8')
const kit=fixture('initiative/kit-plan-and-tao-bonus-announcement')
const wheel=fixture('departures/finale-wheel-entered')
const sizes=[[320,568],[568,320],[320,568],[479,320],[480,320],[481,320],
 [599,320],[600,320],[601,320],[640,360],[667,375],[740,360],[844,390],
 [390,844],[844,390],[932,430],[1376,733],[320,568]]
async function size(p,width,height){
 await p.setViewportSize({width,height})
 await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
}
async function focus(p,op){
 const actual=await p.evaluate(()=>{
  const el=document.activeElement,r=el.getBoundingClientRect()
  const visible=r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
   el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  return [el.dataset.do||el.tagName,visible,modal.contains(el)]
 })
 assert.deepEqual(actual,[op,true,op!=='turnPlan'])
}
async function layout(p,save){
 const result=await p.evaluate(()=>{
  const pane=modal.getBoundingClientRect()
  if(!modal.open||pane.width<200||pane.height<135||pane.bottom>innerHeight+1||pane.right>innerWidth+1||
   modal.scrollWidth>modal.clientWidth||scrollY)return 'planner '+JSON.stringify(pane)
  const selectors=['.field','.foelist','.threatLine',document.querySelector('.phoneTurn').offsetWidth?'.phoneTurn':'.party .mate']
  if(document.querySelector('.bonusWatch'))selectors.push('.bonusWatch')
  for(const name of selectors){
   const r=document.querySelector(name)?.getBoundingClientRect()
   if(!r||!r.width||r.left<0||r.top<0||r.bottom>innerHeight+1||r.right>innerWidth+1||
    (name==='.field'&&r.height<180)||
    (r.right>pane.left+1&&r.bottom>pane.top+1&&r.left<pane.right&&r.top<pane.bottom))return name+' '+JSON.stringify(r)
  }
  return [pack(g),localStorage.getItem(keys+'auto'),g.battle.target]
 })
 assert.deepEqual(result,[save,save,0],JSON.stringify(p.viewportSize())+' '+(typeof result==='string'?result:'state'))
}
async function rotate(b,mode,save){
 const {p,close}=await open(b,320,568,{hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 const tag=[b.browserType().name(),mode,save===kit?'Kit':'Wheel'].join('-')
 const target=save===kit?'1':'2'
 const snap=async label=>{
  if(process.env.MEDIA)await p.screenshot({path:path.join(process.env.MEDIA,tag+'-'+label+'.png'),scale:'css'})
 }
 try{
  await p.goto(url)
  await p.evaluate(([s,m])=>{Fleet.quality(m);start(unpack(s))},[save,mode])
  assert.equal(await p.evaluate(()=>Fleet.available()),mode==='lit')
  await p.keyboard.press('p')
  assert.equal(await p.locator('[data-tip=turn-plan]').count(),1)
  await p.locator('[data-do=planTarget][data-i="'+target+'"]').tap()
  for(const [w,h] of sizes){
   await size(p,w,h)
   await layout(p,save)
   assert.equal(await p.locator('[data-do=planTarget][aria-pressed=true]').getAttribute('data-i'),target)
   if(save===wheel)assert.match(await p.locator('.planMoves').innerText(),/Without Aim: 88% hit/)
   await focus(p,'planTarget')
   if(w===844||w===390)await snap(w+'-preview')
  }
  await p.locator('[data-do=jumpWeights]').tap()
  await p.locator('[data-do=editTurnWeights]').tap()
  const strike=p.locator('.planWeights input').nth(1)
  await strike.fill('57')
  for(const [w,h] of [[844,390],[390,844],[568,320]]){
   await size(p,w,h)
   await layout(p,save)
   assert.equal(await strike.inputValue(),'57')
   await focus(p,'INPUT')
   await snap(w+'-editing')
  }
  await p.keyboard.press('Escape')
  await p.waitForFunction(()=>!modal.open&&document.activeElement.dataset.do==='turnPlan')
  await focus(p,'turnPlan')
  assert.equal(await p.evaluate(()=>pack(g)),save)
  // The dialog is reused. Its next panel must not inherit the split.
  await p.keyboard.press('m')
  assert.ok(await p.locator('header .actions').isVisible())
  assert.ok(await p.locator('[data-do=turnPlan]').isVisible())
  console.log(tag,sizes.length,'preview sizes, 3 rotations with pending edits and menu reset passed')
 }catch(e){await snap('failure');throw e}
 finally{await close()}
}
async function hints(b,w,h,input){
 const {p,close}=await open(b,w,h,{hasTouch:true,reducedMotion:'reduce'})
 try{
  await p.goto(url)
  await p.evaluate(s=>{Fleet.quality('flat');start(unpack(s))},wheel)
  for(const key of ['i','g','l','v','m','?']){
   await p.keyboard.press(key)
   const tip=p.locator('dialog[open] [data-do=dismissHint]')
   assert.equal(await tip.count(),1,key)
   if(input==='keyboard'){
    await p.keyboard.press(b.browserType().name()==='webkit'?'Alt+Tab':'Tab')
    await focus(p,'dismissHint')
    await p.keyboard.press('Enter')
   }else await tip[input]()
   assert.equal(await tip.count(),0)
   await focus(p,'close')
   await p.keyboard.press('Escape')
   assert.equal(await p.evaluate(()=>pack(g)),wheel)
  }
  console.log(b.browserType().name(),w,input,'all six modal dismissals passed')
 }finally{await close()}
}
;(async()=>{
 for(const type of [chromium,webkit]){
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{
   for(const mode of ['flat','lit'])for(const save of [kit,wheel])await rotate(b,mode,save)
   for(const input of ['click','tap','keyboard'])for(const [w,h] of [[1376,733],[320,568]])await hints(b,w,h,input)
  }finally{await b.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1})
