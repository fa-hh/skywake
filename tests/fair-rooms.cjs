'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { chromium, webkit } = require('playwright')
const { rules } = require('../scripts/build.cjs')
const { decide } = require('./route.cjs')
const { open, url } = require('./browser.cjs')
const { expedition, action, pack } = new Function(
  rules()+'\nreturn {expedition,action,pack}'
)()

function firstRoom(pace) {
  const s = expedition([0,3,1,13,4,5,6,7],pace)
  while (s.phase !== 'room') {
    action(s,decide(s))
    assert.ok(s.actions.length<100)
  }
  assert.ok(s.pass)
  return pack(s)
}

async function check(browser,width,height,pace) {
  const {p,press,close} = await open(browser,width,height,{reducedMotion:'reduce'})
  const folder = process.env.SKYWAKE_EVIDENCE
  const screenshot = async name => {
    if(folder)await p.screenshot({path:path.join(folder,`${browser.browserType().name()}-${name}.png`),fullPage:true})
  }
  const snapshot = () => p.evaluate(()=>pack(g))
  const save = async name => {
    const text=await snapshot()
    if(folder)fs.writeFileSync(path.join(folder,name+'.json'),text)
    return text
  }
  const reload = async () => {
    const before = await snapshot()
    await p.reload()
    await press('resume')
    assert.equal(await snapshot(),before)
  }
  try{
    await p.goto(url)
    await p.evaluate(text=>{Fleet.quality('flat');start(unpack(text))},firstRoom(pace))
    await press('ready')
    assert.match(await p.locator('.arrival h1').innerText(),/Between floors/)
    if(pace){
      await press('roomPick',1)
      const view = p.locator('.arrival')
      assert.match(await view.innerText(),/90% gain 6 gold · 10% lose [0-7] HP/)
      assert.match(await view.innerText(),/65% gain 6 gold · 35% lose [0-7] HP/)
      await save('trap-pending')
      await reload()
      await screenshot('trap-preview')
      await press('roomResolve',0)
      assert.match(await view.locator('[role=status]').innerText(),/Kit · \d+\/90/)
      assert.equal(await view.locator('[data-do=roomResolve]').count(),0)
      await reload()
      await press('roomLeave')
      assert.match(await view.innerText(),/Glass Arcade/)
    }else{
      await press('roomPick',0)
      const again=await snapshot()
      await reload()
      assert.equal(await snapshot(),again)
      assert.match(await p.locator('.arrival').innerText(),/8 gold/)
      await screenshot('seeded-stock')
      await press('roomBuy',0)
      assert.equal(await p.locator('[data-do=roomBuy]').count(),0)
      await save('shop-purchased')
      await reload()
      await press('roomLeave')
      await press('enter',1)
      if(await p.locator('[data-do=ready]').count())await press('ready')
      const item=await p.locator('[data-do=artifactPicker]').innerText()
      assert.match(item,/Windward Seal|Spark Lantern/)
      await press('artifactPicker')
      const n=await p.locator('dialog [data-do=artifactUse]:enabled').first().getAttribute('data-i')
      await press('artifactUse',Number(n))
      assert.match(await p.locator('.desk .spent').innerText(),new RegExp(item.match(/Windward Seal|Spark Lantern/)[0]))
      await save('artifact-spent')
      await reload()
      assert.equal(await p.locator('[data-do=artifactPicker]').count(),0)
      await screenshot('artifact-receipt')
      await press('strike')
      assert.match(await p.locator('.curtain h1').innerText(),/Player/)
    }
    console.log(`${browser.browserType().name()} ${width}×${height} mode ${pace} passed`)
  }finally{await close()}
}

async function main(){
  const folder=process.env.SKYWAKE_EVIDENCE
  if(folder)fs.mkdirSync(folder,{recursive:true})
  for(const [type,width,height,pace] of [[chromium,1376,733,1],[webkit,320,568,0]]){
    const browser=await type.launch()
    try{await check(browser,width,height,pace)}finally{await browser.close()}
  }
}
main().catch(error=>{console.error(error);process.exitCode=1})
