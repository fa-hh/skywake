'use strict'

const assert = require('node:assert/strict')
const { chromium,webkit } = require('playwright')
const { open,url,metal } = require('./browser.cjs')
const { g,run } = require('./roles-matrix.cjs')

function findBow(){
  for(let seed=0;seed<32;seed++){
    const text=run(seed,'nixYva','tactical','011','roles').checkpoints.drop
    if(g.unpack(text).loot[0].id===1)return text
  }
  throw Error('Wind bow drop fixture missing')
}

async function verify(type,width,height,renderer){
  const browser=await type.launch(type===chromium?{args:metal}:{})
  const {p,press,close}=await open(browser,width,height,{reducedMotion:'reduce'})
  const save=()=>p.evaluate(()=>pack(g))
  const key=op=>press(null,null,width<600?`[data-order="${op}"]`:`#orders [data-do="${op}"]`)
  async function start(yvaAim,pace){
    await p.goto(url)
    await p.evaluate(({renderer,yvaAim,pace})=>{
      // Select a real opening with the desired first roll without changing a save.
      for(let seed=0;seed<256;seed++){
        const s=rolesVoyage([0,3,1,seed,5,2],pace)
        const trial=unpack(pack(s))
        action(trial,['ready']);action(trial,['enter',0]);action(trial,['aim'])
        if(trial.battle.side.ok!==yvaAim)continue
        Fleet.quality(renderer)
        start(s)
        break
      }
    },{renderer,yvaAim,pace})
    await press('ready')
    await press('enter',0)
    if(await p.evaluate(()=>g.pass))await press('ready')
    assert.equal(JSON.parse(await save()).version,14)
  }
  const resume=async()=>{
    const text=await save()
    await p.reload()
    await press('resume')
    assert.equal(await save(),text)
  }
  const weights=async(aim,kind)=>{
    await press('turnPlan')
    await press('editTurnWeights')
    assert.match(await p.locator('#weightFormat').innerText(),/Format 14/)
    await p.locator('.planWeights input').nth(0).fill(String(aim))
    await p.locator('.planWeights input').nth(kind).fill('100')
    await press('saveTurnWeights')
  }
  try{
    for(const aimed of [true,false]){
      await start(aimed,1)
      const before=await save(),target=await p.evaluate(()=>g.battle.target)
      const preview=await p.evaluate(()=>turnPreview(g,g.battle.target).rows.find(r=>r.op==='skill'))
      await press('turnPlan')
      const text=await p.locator('.planMoves').innerText()
      assert.match(text,/Aim succeeds:.*Conductor · \+8 pp/)
      assert.match(text,/Aim misses:.*% hit/)
      assert.equal(await save(),before)
      await press('close')
      await weights(100,3)
      const weighted=await save()
      await press('suggestTurn',target)
      assert.match(await p.locator('.planAuto [role=status]').innerText(),/Aim then Class/)
      assert.equal(await save(),weighted)
      if(width>=600){
        await press('autoTurn',target)
        await press('takeTurnControl')
        await p.waitForTimeout(1100)
        assert.equal(await save(),weighted)
        await press('turnPlan')
      }
      await press('autoTurn',target)
      await p.waitForFunction(()=>g.battle.side?.op==='aim')
      if(aimed){
        await resume()
        await p.waitForTimeout(1100)
        assert.equal(await p.evaluate(()=>g.waiting),null)
        assert.equal(await p.locator('[data-do=takeTurnControl]').count(),0)
        await key('skill')
      }else await p.waitForFunction(()=>g.waiting?.op==='skill')
      const expected=aimed?preview.success:preview.miss
      const result=await p.evaluate(()=>{
        const roll=g.dice.find(d=>d.label.startsWith(g.waiting.title+' '))
        return {ok:g.waiting.ok,aim:g.battle.side.ok,chance:roll.chance,
          value:roll.value,damage:g.waiting.dmg,commands:g.actions.slice(-2)}
      })
      assert.deepEqual(result.commands,[['aim'],['skill']])
      assert.equal(result.aim,aimed)
      assert.equal(result.chance,expected.chance)
      assert.equal(result.ok,result.value<=expected.chance)
      assert.equal(result.damage,result.ok?expected.dmg:0)
      await resume()
      await press('endTurn',null,width<600?'[data-order=endTurn]':'.advanceTurn')
      assert.ok(await p.evaluate(()=>g.pass))
      await press('ready')
      await press('turnPlan')
      assert.match(await p.locator('#modalTitle').innerText(),/P2 Nix/)
      assert.equal(await p.locator('[data-do=autoTurn]').count(),0)
    }

    await start(true,0)
    await weights(0,2)
    await press('autoTurn')
    await p.waitForFunction(()=>g.pass)
    await resume()
    await press('ready')
    const checkpoint=await save()
    await p.waitForTimeout(1100)
    assert.equal(await save(),checkpoint)
    assert.equal(await p.locator('[data-do=takeTurnControl]').count(),0)

    await p.goto(url)
    await p.evaluate(text=>start(unpack(text)),findBow())
    await press('recipient',0)
    const drop=await save(),match=p.locator('dialog .match')
    assert.match(await match.innerText(),/Wind bow.*\+10 pp Strike and Gear hit chance/s)
    assert.equal(await match.locator('[data-stat=strikeHit] td').last().innerText(),'+10 pp')
    assert.equal(await match.locator('[data-stat=skillHit] td').last().innerText(),'—')
    assert.equal(await match.locator('[data-stat=strike] td').last().innerText(),'—')
    assert.equal(await save(),drop)
    await press('collect',0)
    await resume()
    assert.equal(await p.evaluate(()=>g.party[0].gear[0]),1)
    assert.equal(await p.evaluate(()=>g.actions.at(-1)[0]),'collect')
    console.log(type.name(),width,height,renderer,'passed role forecasts, Auto and Suggest, overrides, Aim reload, local co-op, and drop comparison/equip')
  }finally{
    try{await close()}finally{await browser.close()}
  }
}

;(async()=>{
  await verify(chromium,1376,733,'lit')
  await verify(webkit,320,568,'flat')
})().catch(err=>{console.error(err);process.exitCode=1})
