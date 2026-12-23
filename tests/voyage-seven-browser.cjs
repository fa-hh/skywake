'use strict'

const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { chromium, webkit } = require('playwright')
const { open, url } = require('./browser.cjs')
const { voyageFixtures } = require('./voyage-seven-fixtures.cjs')

async function verify(browser,width,height,mode){
  const {p,press,close}=await open(browser,width,height,{reducedMotion:'no-preference'})
  const cases=voyageFixtures()
  const order=op=>press(op,null,`#orders [data-do="${op}"]`)
  const save=()=>p.evaluate(()=>pack(g))
  const reload=async()=>{
    const text=await save()
    await p.reload()
    await press('resume')
    assert.equal(await save(),text)
  }
  async function load(name,text=cases[name]){
    await press('saves')
    await press('import')
    await p.locator('#import').setInputFiles({
      name:name+'.json',mimeType:'application/json',buffer:Buffer.from(text)
    })
    await press('restore')
    assert.equal(await save(),text)
  }
  try{
    await p.goto(url)
    await p.evaluate(mode=>Fleet.quality(mode),mode)
    await press('fair')
    await press('recruit')
    await press('sail')
    assert.equal(await p.title(),'Skywake 7 · The Tidekeeper')
    assert.equal(JSON.parse(await save()).version,13)

    await load('center-empty-focus')
    await order('center')
    assert.match(await p.locator('.desk .pause').innerText(),/Center/)
    assert.equal(await p.evaluate(()=>hero(g).focus),2)
    await reload()
    await order('endTurn')

    await load('disrupt-one-beat')
    await order('disrupt')
    const resolve=p.locator('.predictions [data-enemy-id=coilwyrm]')
    assert.match(await resolve.nth(0).innerText(),/Cancelled/)
    assert.doesNotMatch(await resolve.nth(1).innerText(),/Cancelled/)
    assert.equal(await p.locator('#orders [data-do=skill]').isDisabled(),true)
    assert.equal(await p.locator('#orders [data-do=strike]').isEnabled(),true)
    assert.equal(await p.locator('#orders [data-do=endTurn]').count(),0)
    await reload()
    await order('strike')
    await order('endTurn')
    assert.equal(await p.evaluate(()=>Fleet.available()),mode!=='flat')

    await load('wreck-gear-before-battle')
    const wreck=p.locator('[data-do=roomLeave][data-i="1"]')
    assert.match(await wreck.innerText(),/Up to \+2 Focus each/)
    const wreckFocus=await p.evaluate(()=>g.party.map(h=>h.focus))
    const charged=wreckFocus.map(n=>Math.min(n+2,3))
    const item=await p.evaluate(()=>departureGift(g,1).item)
    await press('roomLeave',1)
    assert.ok(await p.evaluate(id=>g.bag.includes(id),item))
    assert.deepEqual(await p.evaluate(()=>g.party.map(h=>h.focus)),charged)
    const gained=charged.reduce((total,n,i)=>total+n-wreckFocus[i],0)
    assert.ok(gained>0)
    assert.ok((await p.locator('.arrival').innerText()).includes('+'+gained+' crew Focus'))
    await reload()
    await press('stallGear',item)
    assert.ok(await p.locator('dialog').isVisible())
    await press('close',null,'dialog [data-do=close]:visible')

    const legacyWreck=readFileSync(__dirname+'/voyages/wreck-gear-before-battle.json','utf8')
    await load('wreck-gear-before-battle',legacyWreck)
    assert.doesNotMatch(await wreck.innerText(),/Focus each/)
    const legacyFocus=await p.evaluate(()=>g.party.map(h=>h.focus))
    await press('roomLeave',1)
    assert.deepEqual(await p.evaluate(()=>g.party.map(h=>h.focus)),legacyFocus)
    await reload()

    await load('finale-two-charts')
    assert.match(await p.locator('[data-do=roomLeave][data-i="0"]').innerText(),/Quiet the wheel[\s\S]+8 fewer HP/)
    await press('roomLeave',0)
    await reload()
    await press('enter',1)
    if(await p.locator('[data-do=ready]').count())await press('ready')
    assert.equal(await p.evaluate(()=>g.battle.shelter),7)
    await load('finale-two-salvages')
    assert.match(await p.locator('[data-do=roomLeave][data-i="1"]').innerText(),/Light the beacon[\s\S]+\+2 Focus/)
    const focus=await p.evaluate(()=>g.party.map(h=>h.focus))
    await press('roomLeave',1)
    assert.deepEqual(await p.evaluate(()=>g.party.map(h=>h.focus)),focus.map(x=>Math.min(x+2,3)))
    await reload()
    console.log(`${browser.browserType().name()} ${width}×${height} ${mode} passed`)
  }finally{await close()}
}
async function main(){
  for(const [type,width,height,mode] of [[chromium,1376,733,'lit'],[webkit,320,568,'flat']]){
    const browser=await type.launch(type===chromium?{args:['--enable-gpu','--use-angle=metal']}:{})
    try{await verify(browser,width,height,mode)}finally{await browser.close()}
  }
}
main().catch(error=>{console.error(error);process.exitCode=1})
