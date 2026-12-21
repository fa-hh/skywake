'use strict'
// Use the actual file picker, keyboard and touch handlers, including the
// transition between Aim and the primary. Keep save bytes as the oracle.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {chromium,webkit}=require('playwright')
const {metal,url,open}=require('./browser.cjs')

async function checkpoints(b,w,h,mode){
 const phone=w<600
 const {p,press,close}=await open(b,w,h,{deviceScaleFactor:phone?3:1,reducedMotion:'no-preference'})
 const state=()=>p.evaluate(()=>pack(g))
 const snap=async label=>{
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && (!modal.open||modal.scrollWidth<=modal.clientWidth)),label)
  if(process.env.MEDIA)await p.screenshot({path:process.env.MEDIA+'/'+w+'-'+mode+'-'+label+'.png',scale:'css'})
 }
 const hot=async key=>{
  await p.keyboard.press(key)
  await p.waitForFunction(()=>!busy)
 }
 const plan=()=>phone?press('turnPlan'):hot('p')
 const fixture=(seed,when)=>path.join(__dirname,'plans',`yva-${seed}-${when}.json`)
 const saved=(seed,when)=>fs.readFileSync(fixture(seed,when),'utf8')
 try{
  await p.goto(url)
  await p.evaluate(m=>Fleet.quality(m),mode)
  for(const seed of [0,8]){
   const odds=seed?75:85, damage=seed?5:8
   for(const when of ['before-aim','after-aim','after-strike']){
    await press('saves')
    await press('import')
    await p.locator('#import').setInputFiles(fixture(seed,when))
    await press('restore')
    assert.equal(await state(),saved(seed,when))
    assert.equal(await p.evaluate(()=>Fleet.available()),mode==='lit')
    if(when==='before-aim'){
     if(!seed){
      await snap('board')
      const r=await p.locator('[data-do=turnPlan]').boundingBox()
      assert.ok(r.y>=0&&r.y+r.height<=h&&r.height>=44&&r.width>=44)
     }
     await plan()
     const view=await p.locator('.planMoves>div').first().innerText()
     assert.match(view,/Without Aim: 75% hit · 5 damage/)
     assert.match(view,/Aim succeeds: 85% hit · 8 damage/)
     assert.match(view,/Aim misses: 75% hit · 5 damage/)
     assert.match(view,/84.2% hit/)
     if(!seed)await snap('forecast')
     await press('suggestTurn')
     assert.equal(await state(),saved(seed,when))
     if(!seed)await snap('suggest')
     await press('useTurnSuggestion')
     await p.waitForFunction(()=>g.battle.side?.op==='aim')
     // Pause only by opening a real menu in one of the two cases.
     if(seed){
      await p.waitForFunction(()=>!busy)
      await hot('m')
      await p.waitForTimeout(1150)
      assert.equal(await state(),saved(seed,'after-aim'))
      await hot('Escape')
     }
     await p.waitForFunction(()=>!busy&&g.waiting?.op==='strike')
    }else if(when==='after-aim'){
     await p.reload()
     await press('resume')
     assert.equal(await state(),saved(seed,when))
     assert.equal(await p.evaluate(()=>g.battle.side.ok),!seed)
     await plan()
     assert.ok((await p.locator('.planMoves>div').first().innerText()).includes(`Now: ${odds}% hit · ${damage} damage`))
     await press('close')
     if(phone)await press(null,null,'[data-order=strike]')
     else await hot('1')
    }else{
     await p.reload()
     await press('resume')
     assert.equal(await p.locator('[data-do=turnPlan]').count(),0)
    }
    assert.equal(await state(),saved(seed,'after-strike'))
    assert.deepEqual(await p.evaluate(()=>[g.draws,g.dice[0].chance,g.dice[0].value,g.waiting.dmg]),[2,odds,seed?31:20,damage])
    if(when==='after-strike')await snap('result-'+seed)
   }
  }
  console.log(w,mode,'six imports, both Aim branches, Suggest, pause, manual continuations and reloads passed')
 }finally{await close()}
}

;(async()=>{
 for(const [type,w,h] of [[chromium,1376,733],[webkit,320,568]]){
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{for(const mode of ['lit','flat'])await checkpoints(b,w,h,mode)}finally{await b.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1})
