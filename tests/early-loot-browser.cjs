'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { chromium,webkit } = require('playwright')
const { metal,open,url } = require('./browser.cjs')
const { rules } = require('../scripts/build.cjs')
const { choose } = require('./roles-matrix.cjs')
const game = new Function(rules()+
  '\nreturn {action,departureGift,gear,gearText,lootVoyage,pack,ratings,slot,unpack}')()

function scenarios(){
  const saves={}
  for(let i=0;i<96;i++){
    const seed=(Math.imul(i+1,0x9e3779b9)^0x179804)>>>0
    const s=game.lootVoyage([0,3,1,seed,4,3,6,7],1)
    while(s.phase!=='end'){
      const step=choose(s,'tactical','100')
      if(s.phase==='battle'&&s.pass)saves.handoff??=game.pack(s)
      if(step[0]==='roomLeave'&&s.floor===1&&game.departureGift(s,1).item!==undefined)
        saves.route??=game.pack(s)
      if(step[0]==='collect'&&s.wins===2&&step[1]<s.party.length){
        const {id}=s.loot[0],slot=game.slot(id)
        const owner=s.party.findIndex(h=>h.gear[slot]===id)
        if(owner>=0&&owner!==step[1])saves.duplicate??={save:game.pack(s),owner,receiver:step[1]}
      }
      if(saves.handoff&&saves.route&&saves.duplicate)return saves
      game.action(s,step)
      assert.ok(s.actions.length<650)
    }
  }
  throw Error('Could not find a live handoff, route gift and a useful early duplicate')
}

async function verify(type,width,height,fixtures){
  const browser=await type.launch(type===chromium?{args:metal}:undefined)
  const {p,press,close}=await open(browser,width,height,{reducedMotion:'reduce'})
  const capture=()=>p.evaluate(()=>pack(g))
  const picture=async name=>{
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(process.env.MEDIA)await p.screenshot({path:path.join(process.env.MEDIA,width+'-'+name+'.png')})
  }
  const resume=async(expected)=>{
    await p.reload()
    await press('resume')
    assert.equal(await capture(),expected)
  }
  const importSave=async(text)=>{
    await p.goto(url)
    await press('saves')
    await press('import')
    await p.locator('#import').setInputFiles({name:'early-loot.json',mimeType:'application/json',buffer:Buffer.from(text)})
    await press('restore')
    assert.equal(await capture(),text)
  }
  try{
    await p.goto(url)
    await press('release')
    assert.ok((await p.locator('dialog').innerText()).includes(require('../package.json').version))
    assert.match(await p.locator('.versions span').first().innerText(),/^Format 15 .*early loot 1$/)
    await picture('version')
    await p.keyboard.press('Escape')
    const old=fs.readFileSync(path.join(__dirname,'roles','wind-bow-drop.json'),'utf8')
    await importSave(old)
    await p.reload()
    await press('release')
    const versions=await p.locator('.versions span').allTextContents()
    assert.match(versions[0],/^Format 15 .*early loot 1$/)
    assert.match(versions[1],/^Format 14 .*combat roles 1/)
    assert.doesNotMatch(versions[1],/early loot/)
    await picture('previous')
    await p.keyboard.press('Escape')
    await press('resume')
    assert.equal(await capture(),old)
    await importSave(fixtures.handoff)
    assert.ok(await p.getByRole('button',{name:'Ready'}).count())
    await resume(fixtures.handoff)
    const handoff=game.unpack(fixtures.handoff)
    game.action(handoff,['ready'])
    await press('ready')
    await resume(game.pack(handoff))
    await press('turnPlan')
    await press('editTurnWeights')
    assert.match(await p.locator('#weightFormat').innerText(),/^Format 15/)
    await p.keyboard.press('Escape')

    await importSave(fixtures.route)
    const route=game.unpack(fixtures.route),{item,label}=game.departureGift(route,1)
    const target=p.locator('[data-do=roomLeave][data-i="1"]')
    assert.match(await target.innerText(),new RegExp(label))
    const stall=p.locator('[data-do=roomBuy][data-i="1"]')
    const stock=route.room.stock[1]
    assert.ok((await stall.innerText()).includes(game.gearText(stock.gear,route)))
    assert.equal(await capture(),fixtures.route)
    await stall.scrollIntoViewIfNeeded()
    await picture('stall')
    const purchase=game.unpack(fixtures.route)
    game.action(purchase,['roomBuy',1])
    await press('roomBuy',1)
    await resume(game.pack(purchase))
    assert.deepEqual(await p.evaluate(()=>[g.coins,g.bag]),[purchase.coins,purchase.bag])
    assert.equal(purchase.coins,route.coins-stock.cost)
    assert.deepEqual(purchase.bag,[...route.bag,stock.gear])
    await target.scrollIntoViewIfNeeded()
    await picture('wreck')
    assert.match(await target.innerText(),new RegExp(label))
    for(const departure of [purchase,route]){
      if(departure===route)await importSave(fixtures.route)
      const bag=[...departure.bag,item]
      game.action(departure,['roomLeave',1])
      await press('roomLeave',1)
      await resume(game.pack(departure))
      assert.deepEqual(await p.evaluate(()=>g.bag),bag)
    }

    const {save,owner,receiver}=fixtures.duplicate
    await importSave(save)
    const s=game.unpack(save),{id}=s.loot[0],slot=game.slot(id)
    await press('recipient',owner)
    const match=p.locator('.rewardStats .match')
    assert.equal(await match.locator('.slotCard').first().getAttribute('data-item'),String(id))
    assert.equal(await match.locator('.slotCard').last().getAttribute('data-item'),String(id))
    assert.deepEqual(await match.locator('tbody tr td:last-child').allTextContents(),Array(9).fill('—'))
    assert.equal(await capture(),save)
    await picture('owner')
    await resume(save)
    await press('recipient',receiver)
    assert.equal(await match.locator('.gainLine').innerText(),'Gain Echo pin')
    assert.ok((await match.locator('.slotCard').last().innerText()).includes(game.gearText(id,s)))
    await picture('teammate')
    assert.equal(await match.locator('.slotCard').last().getAttribute('data-item'),String(id))
    assert.notEqual(await match.locator('.slotCard').first().getAttribute('data-item'),String(id))
    const before=game.ratings(s,s.party[receiver])
    game.action(s,['collect',receiver])
    const after=game.ratings(s,s.party[receiver])
    for(const k of Object.keys(before)){
      const show=r=>k.startsWith('element')&&!r.element?'—':String(r[k])+(k.endsWith('Hit')?'%':'')
      const cells=await match.locator(`[data-stat="${k}"] td`).allTextContents()
      assert.deepEqual(cells.slice(0,2),[show(before),show(after)])
    }
    assert.equal(await capture(),save)
    await press('collect',receiver)
    await resume(game.pack(s))
    assert.deepEqual(await p.evaluate(()=>g.party.map(h=>h.gear)),s.party.map(h=>h.gear))
    assert.deepEqual(await p.evaluate(()=>g.loot),s.loot)
    assert.equal(s.party[owner].gear[slot],id)
    assert.equal(s.party[receiver].gear[slot],id)
    assert.equal(s.party.filter(h=>h.gear[slot]===id).length,2)
    console.log(type.name(),width,height,'passed format label, co-op handoff, stall purchase, Wreck preview and grant, duplicate comparison/equip and reload')
  }finally{
    try{await close()}finally{await browser.close()}
  }
}

;(async()=>{
  const fixtures=scenarios()
  for(const [name,save] of Object.entries({
    handoff:fixtures.handoff,'wreck-gift-preview':fixtures.route,'useful-duplicate':fixtures.duplicate.save
  }))assert.equal(save,fs.readFileSync(path.join(__dirname,'early-loot',name+'.json'),'utf8'))
  await verify(chromium,1376,733,fixtures)
  await verify(webkit,390,844,fixtures)
  await verify(webkit,320,568,fixtures)
})().catch(err=>{console.error(err);process.exitCode=1})
