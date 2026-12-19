'use strict'
// Enter each setup from a real voyage, including the two choice dialogs.
// Require the exact command, state and draw count after replay and reload.
const {chromium,webkit}=require('playwright')
const {open,metal,url}=require('./browser.cjs')
const assert=require('node:assert/strict')
const {api}=require('./voyage-six-matrix.cjs')
async function check(browser,w,h,style,reduced){
 const {p,press,close}=await open(browser,w,h,{reducedMotion:reduced?'reduce':'no-preference',deviceScaleFactor:w<600?3:1})
 await p.goto(url)
 await press('guide')
 await press('plates')
 for(let i=0;i<4;i++){
  const choice=p.locator('.plateDemo').nth(i)
  if(w>600){await choice.focus();await p.keyboard.press('Enter')}
  else await choice.tap()
  assert.equal(await choice.getAttribute('aria-pressed'),'true')
  await press('demo',i)
  assert.equal(await choice.getAttribute('aria-pressed'),'false')
 }
 await p.keyboard.press('Escape')
 for(let id=0;id<8;id++){
  const state=api.voyageSix([0,3,0,1,id,(id+1)%8,(id+2)%8],1)
  api.action(state,['enter',0])
  assert.ok(api.mayTalent(state))
  const cmd=id===7?['talent',1]:id===2?['talent',api.openSeats(state.battle)[0]]:['talent']
  await p.evaluate(({save,style})=>{Fleet.quality(style);start(unpack(save))},{save:api.pack(state),style})
  const draws=state.draws
  api.action(state,cmd)
  if(w<600)await press('commands')
  const control=p.locator('#orders button.talent')
  if(w>600){
   await control.focus()
   await p.keyboard.press('Enter')
   await p.waitForFunction(()=>!busy)
  }else await press(null,null,'#orders button.talent')
  if(cmd.length===2)await press('talent',cmd[1])
  assert.equal(await p.evaluate(()=>Fleet.available()),style==='lit')
  assert.equal(await p.evaluate(()=>pack(g)),api.pack(state))
  assert.equal(await p.evaluate(()=>g.draws),draws)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.reload()
  await press('resume')
  assert.equal(await p.evaluate(()=>pack(g)),api.pack(state))
  assert.equal(await p.locator('#orders button.talent').count(),0)
 }
 await close()
 console.log(w,style,reduced?'reduced':'normal','all eight talents, reloads and bestiary buttons')
}
async function run(){
 for(const [type,w,h] of [[chromium,1376,733],[webkit,320,568]]){
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{
   for(const style of ['lit','flat'])await check(b,w,h,style,w>600?style==='flat':style==='lit')
  }finally{await b.close()}
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
