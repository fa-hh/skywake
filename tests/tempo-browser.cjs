'use strict'

const assert = require('node:assert/strict')
const { chromium, webkit } = require('playwright')
const { metal, open, url } = require('./browser.cjs')

async function verify(type,width,height,mode){
  const browser=await type.launch(type===chromium?{args:metal}:{})
  const {p,press,close}=await open(browser,width,height,{reducedMotion:'no-preference'})
  const save=()=>p.evaluate(()=>pack(g))
  const reload=async()=>{
    const text=await save()
    await p.reload()
    await press('resume')
    assert.equal(await save(),text)
  }
  const startWith=async seed=>{
    await p.evaluate(({seed,mode})=>{
      Fleet.quality(mode)
      start(tempoVoyage([0,3,1,seed,4,0,6],1))
    },{seed,mode})
    await press('ready')
    await press('enter',0)
  }
  const ready=async()=>{
    if(await p.locator('[data-do=ready]').count())await press('ready')
  }
  const defend=async()=>{
    await ready()
    await press('guard',null,'#orders [data-do=guard]')
    await press('endTurn')
  }
  try{
    await p.goto(url)
    await startWith(23)
    assert.equal(JSON.parse(await save()).version,13)
    assert.match(await p.locator('.token.hero.extraTurn').getAttribute('aria-label'),/Tao.*Extra turn/)
    const before=await save()
    await press('turnPlan')
    const plan=p.locator('.planMoves')
    assert.match(await plan.innerText(),/Cinder Coil/)
    assert.match(await plan.innerText(),/4 damage on hit · Ember · 25% resistance/)
    assert.match(await plan.innerText(),/Scorch 65% \(−20 pp resistance\) on hit/)
    assert.equal(await save(),before)
    assert.equal(await p.locator('dialog').evaluate(el=>el.scrollWidth>el.clientWidth),false)
    await press('close')
    await press('intent')
    assert.match(await p.locator('dialog').innerText(),/Tao 9%/)
    await press('close')
    await reload()
    for(let i=0;i<3;i++)await defend()
    await ready()
    assert.equal(await p.evaluate(()=>g.battle.line[0].extra&&hero(g).id===6),true)
    await reload()
    await defend()
    assert.equal(await p.evaluate(()=>g.battle.round),1)

    await startWith(0)
    assert.match(await p.locator('.token.foe.extraTurn').getAttribute('aria-label'),/Coilwyrm.*Extra turn/)
    await press('intent')
    const forecast=await p.locator('.detailRisk').innerText()
    assert.match(forecast,/Rush · Extra/)
    assert.match(forecast,/Piercing/)
    assert.match(forecast,/Bind \d+%/)
    await press('close')
    await reload()
    // Blocks keep the locked heads alive until the queued Rush resolves.
    for(let i=0;i<3;i++)await defend()
    const rush=await p.evaluate(()=>g.fx.find(cue=>cue.variant==='rush'))
    assert.ok(rush)
    assert.equal(rush.title,'B Rush')
    assert.equal(await p.evaluate(()=>g.battle.round),1)
    await reload()
    console.log(`${type.name()} ${width}×${height} ${mode} passed both initiative sides, forecasts, handoffs and reloads`)
  }finally{
    try{await close()}finally{await browser.close()}
  }
}

;(async()=>{
  await verify(chromium,1376,733,'lit')
  await verify(webkit,320,568,'flat')
})().catch(err=>{console.error(err);process.exitCode=1})
