'use strict'
const {chromium,webkit}=require('playwright')
const {url,open,metal}=require('./browser.cjs')
const assert=require('node:assert/strict')
;(async()=>{
 for(const type of [chromium,webkit]){
 const b=await type.launch(type===chromium?{args:metal}:{})
 try{
 for(const [width,height] of [[320,568],[390,844]]){
 const {p,press,load,close}=await open(b,width,height)
 await p.goto(url)
 await load()
 const tap=op=>press(null,null,'[data-order='+op+']')
 await press(null,null,'.aimpoint[data-i="2"]')
 const before=await p.evaluate(()=>g.actions.length)
 await p.locator('[data-order=strike]').tap()
 assert(await p.evaluate(()=>busy))
 await p.evaluate(()=>{for(let j=0;j<20;j++)for(const key of document.querySelectorAll('.deckKeys button'))key.click()})
 await p.keyboard.press('Enter')
 await p.waitForFunction(()=>!busy)
 assert.deepEqual(await p.evaluate(()=>[g.actions.length,scrollY,!!g.waiting]),[before+1,0,true])
 await tap('endTurn')
 assert.equal(await p.evaluate(()=>scrollY),0)
 await p.emulateMedia({reducedMotion:'reduce'})
 await load()
 await p.locator('[data-order=guard]').focus()
 await p.keyboard.press('Enter')
 assert.deepEqual(await p.evaluate(()=>[busy,g.waiting.op,document.activeElement.dataset.order]),[false,'guard','endTurn'])
 await p.keyboard.press('Enter')
 assert.equal(await p.evaluate(()=>g.turn),1)
 await load()
 await tap('chooseStep')
 await press('close')
 assert.deepEqual(await p.evaluate(()=>[g.draws,g.turn,g.actions.length]),[26,0,before-1])
 await press('intent')
 await press('close')
 await press(null,null,'.readout button')
 await press('close')
 await close()
 console.log(type.name(),width,'Kit strike C + busy guard, no jump, keyboard block and End turn, reduced motion and Step cancel, Intel and Rolls passed')
 }
 }finally{await b.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1})
