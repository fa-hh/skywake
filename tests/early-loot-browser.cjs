'use strict'

const assert = require('node:assert/strict')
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
    await importSave(fixtures.handoff)
    assert.ok(await p.getByRole('button',{name:'Ready'}).count())
    const handoff=game.unpack(fixtures.handoff)
    game.action(handoff,['ready'])
    await press('ready')
    await resume(game.pack(handoff))

    await importSave(fixtures.route)
    const route=game.unpack(fixtures.route),{item,label}=game.departureGift(route,1)
    const target=p.locator('[data-do=roomLeave][data-i="1"]')
    assert.match(await target.innerText(),new RegExp(label))
    const stall=p.locator('[data-do=roomBuy][data-i="1"]')
    if(await stall.count())assert.ok((await stall.innerText()).includes(game.gearText(route.room.stock[1].gear,route)))
    assert.equal(await capture(),fixtures.route)
    game.action(route,['roomLeave',1])
    await press('roomLeave',1)
    assert.ok(route.bag.includes(item))
    await resume(game.pack(route))

    const {save,owner,receiver}=fixtures.duplicate
    await importSave(save)
    const s=game.unpack(save),{id}=s.loot[0],slot=game.slot(id)
    await press('recipient',owner)
    const match=p.locator('.rewardStats .match')
    assert.equal(await match.locator('.slotCard').first().getAttribute('data-item'),String(id))
    assert.equal(await match.locator('.slotCard').last().getAttribute('data-item'),String(id))
    assert.deepEqual(await match.locator('tbody tr td:last-child').allTextContents(),Array(9).fill('—'))
    assert.equal(await capture(),save)
    await resume(save)
    await press('recipient',receiver)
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
    assert.equal(s.party[owner].gear[slot],id)
    assert.equal(s.party[receiver].gear[slot],id)
    console.log(type.name(),width,height,'passed co-op handoff, Wreck route preview and grant, duplicate comparison/equip and reload')
  }finally{
    try{await close()}finally{await browser.close()}
  }
}

;(async()=>{
  const fixtures=scenarios()
  await verify(chromium,1376,733,fixtures)
  await verify(webkit,390,844,fixtures)
})().catch(err=>{console.error(err);process.exitCode=1})
