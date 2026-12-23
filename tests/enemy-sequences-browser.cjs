'use strict'

const assert = require('node:assert/strict')
const { chromium, webkit } = require('playwright')
const { open, url } = require('./browser.cjs')
const { sequenceReplays } = require('./enemy-sequence-replays.cjs')

async function check(browser,width,height,mode){
  const {p,press,close}=await open(browser,width,height,{reducedMotion:'no-preference'})
  const fixtures=sequenceReplays()
  const orders=op=>press(op,null,`#orders [data-do="${op}"]`)
  async function load(name){
    const text=fixtures[name]
    await press('saves')
    await press('import')
    await p.locator('#import').setInputFiles({name:name+'.json',mimeType:'application/json',buffer:Buffer.from(text)})
    await press('restore')
    assert.equal(await p.evaluate(()=>pack(g)),text)
  }
  try{
    await p.goto(url)
    await p.evaluate(mode=>Fleet.quality(mode),mode)
    await press('fair')
    await press('recruit')
    await press('sail')
    assert.equal(await p.evaluate(()=>JSON.parse(pack(g)).data[10]),2)
    for(const family of ['coilwyrm','riveter','lurewing','stormheart']){
      await load(family+'-shape')
      assert.equal(await p.locator(`.predictions [data-variant][data-enemy-id=${family}]`).count(),1)
      await load(family+'-stagger')
      await press('intent')
      const forecast=p.locator(`dialog [data-enemy-id=${family}]`)
      assert.equal(await forecast.count(),2)
      assert.match(await forecast.nth(0).innerText(),/Beat 1\/2[\s\S]+After the first hero/)
      assert.match(await forecast.nth(1).innerText(),/Beat 2\/2[\s\S]+After the remaining heroes/)
      await press('close',null,'dialog [data-do=close]:visible')
    }
    await load('coilwyrm-stagger')
    const beats=p.locator('.predictions [data-enemy-id=coilwyrm]')
    const announced=[]
    for(let i=0;i<2;i++){
      announced.push({
        id:await beats.nth(i).getAttribute('data-intent-id'),
        area:(await beats.nth(i).getAttribute('data-area')).split(' ').map(Number)
      })
    }
    await p.evaluate(()=>{
      window.sequenceCues=[]
      new MutationObserver(records=>{
        for(const record of records)for(const e of record.addedNodes){
          if(!e.matches?.('.telegraph[data-intent-id]'))continue
          window.sequenceCues.push({id:e.dataset.intentId,area:[...e.querySelectorAll('[data-threatened]')].map(n=>Number(n.dataset.threatened))})
        }
      }).observe(document.querySelector('#app'),{childList:true,subtree:true})
    })
    await orders('guard')
    await orders('endTurn')
    const remaining=p.locator('.predictions [data-enemy-id=coilwyrm][data-beat="2"]')
    assert.equal(await remaining.getAttribute('data-area'),announced[1].area.join(' '))
    await orders('strike')
    await orders('endTurn')
    const drawn=await p.evaluate(()=>window.sequenceCues)
    for(const cue of announced)assert.deepEqual(drawn.find(v=>v.id===cue.id),cue)
    assert.equal(await p.evaluate(()=>Fleet.available()),mode!=='flat')

    await load('coilwyrm-stagger')
    await orders('disrupt')
    let rows=p.locator('.predictions [data-enemy-id=coilwyrm]')
    assert.match(await rows.nth(0).innerText(),/Cancelled/)
    assert.doesNotMatch(await rows.nth(1).innerText(),/Cancelled/)
    const saved=await p.evaluate(()=>pack(g))
    await p.reload()
    await press('resume')
    assert.equal(await p.evaluate(()=>pack(g)),saved)
    rows=p.locator('.predictions [data-enemy-id=coilwyrm]')
    assert.match(await rows.nth(0).innerText(),/Cancelled/)
    console.log(`${browser.browserType().name()} ${width}×${height} ${mode} passed`)
  }finally{await close()}
}
async function main(){
  for(const [type,width,height,mode] of [[chromium,1376,733,'lit'],[webkit,320,568,'flat']]){
    const browser=await type.launch(type===chromium?{args:['--enable-gpu','--use-angle=metal']}:{})
    try{await check(browser,width,height,mode)}finally{await browser.close()}
  }
}
main().catch(error=>{console.error(error);process.exitCode=1})
