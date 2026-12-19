'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { chromium, webkit } = require('playwright')
const { open, url } = require('./browser.cjs')
const { fixtures } = require('./voyage-six-fixtures.cjs')

async function check(browser,width,height,mode){
  const {p,press,close}=await open(browser,width,height,{reducedMotion:'no-preference'})
  const screenshots=process.env.SKYWAKE_SIX_CAPTURES
  const seen=fixtures()
  const local=(op,idx)=>press(op,idx,`#orders [data-do="${op}"]${idx==null?'':`[data-i="${idx}"]`}`)
  const state=()=>p.evaluate(()=>pack(g))
  const shot=async label=>{
    if(screenshots)await p.screenshot({path:path.join(screenshots,`${browser.browserType().name()}-${label}.png`)})
  }
  const restore=async name=>{
    await press('saves')
    await press('import')
    await p.locator('#import').setInputFiles({name:name+'.json',mimeType:'application/json',buffer:Buffer.from(seen[name])})
    await press('restore')
    assert.equal(await state(),seen[name])
  }
  const reload=async()=>{
    const before=await state()
    await p.reload()
    await press('resume')
    assert.equal(await state(),before)
  }
  try{
    await p.goto(url)
    await p.evaluate(mode=>Fleet.quality(mode),mode)
    await press('fair')
    await press('recruit')
    await press('sail')
    assert.equal(JSON.parse(await state()).version,10)
    assert.equal(await p.title(),'Skywake 6 · The Drifting Isles')

    await restore('coilwyrm-constrict')
    assert.equal(await p.locator('.field [data-monster][data-enemy-id=coilwyrm]').count(),1)
    await press('intent')
    const threat=p.locator('dialog [data-cue=constrict]')
    assert.match(await threat.innerText(),/Step out of the locked row/)
    assert.equal((await threat.getAttribute('data-area')).split(' ').length,2)
    await shot('constrict')
    await press('close',null,'dialog [data-do=close]:visible')
    await local('disrupt')
    assert.match(await p.locator('.desk .pause').innerText(),/Interrupted by Disrupt/)
    await reload()
    assert.match(await p.locator('.predictions [data-cue=constrict]').innerText(),/Cancelled/)

    await restore('riveter-cover')
    assert.match(await p.locator('.foelist').innerText(),/Cover −3/)
    await local('talent')
    assert.match(await p.locator('.desk .spent').innerText(),/Strip rivets/)
    assert.equal(await p.evaluate(()=>current(g).fortified),false)

    await restore('lurewing-decoy')
    assert.match(await p.locator('.foelist').innerText(),/Decoy −4/)
    await local('talent')
    assert.match(await p.locator('.desk .spent').innerText(),/Ground link/)
    assert.equal(await p.evaluate(()=>current(g).decoy),false)
    assert.equal(await p.locator('#orders .element').isDisabled(),true)

    for(const cue of ['staticWake','doubleSurge','heartbreak']){
      await restore('stormheart-'+cue)
      const forecast=p.locator(`.predictions [data-cue=${cue}]`)
      const count={staticWake:2,doubleSurge:4,heartbreak:8}[cue]
      assert.equal((await forecast.getAttribute('data-area')).split(' ').length,count)
    }
    await shot('heartbreak')
    await restore('room-route-choice')
    const buttons=p.locator('[data-do=roomLeave]')
    assert.equal(await buttons.count(),2)
    assert.match(await buttons.nth(1).innerText(),/Wreck lane[\s\S]+Win:/)
    await shot('route-choice')
    await press('roomLeave',1)
    assert.match(await p.locator('.arrival').innerText(),/Wreck lane/)
    await reload()
    await press('enter',1)
    assert.equal(await p.locator('.foelist [data-enemy-id]').count(),3)
    assert.equal(await p.evaluate(()=>Fleet.available()),mode!=='flat')
    console.log(`${browser.browserType().name()} ${width}×${height} ${mode} passed`)
  }finally{await close()}
}
async function main(){
  const folder=process.env.SKYWAKE_SIX_CAPTURES
  if(folder)fs.mkdirSync(folder,{recursive:true})
  for(const [type,width,height,mode] of [[chromium,1376,733,'lit'],[webkit,320,568,'flat']]){
    const browser=await type.launch(type===chromium?{args:['--enable-gpu','--use-angle=metal']}:{})
    try{await check(browser,width,height,mode)}finally{await browser.close()}
  }
}
main().catch(error=>{console.error(error);process.exitCode=1})
