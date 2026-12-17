const {url,metal}=require('./browser.cjs')
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict')
async function test(type,label){
 const b=await type.launch(type===chromium?{args:metal}:{})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1280,height:800}})
  const errors=[]
  p.on('pageerror',err=>{errors.push(err.message);console.error(err)})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.clock.install({time:new Date('2026-12-17T10:00:00Z')})
  await p.goto(url)
  p.setDefaultTimeout(2500)
  await p.clock.pauseAt(new Date('2026-12-17T10:00:25Z'))
  let checked=0
  async function press(op,i){
   await p.locator(`[data-do=${op}]${i==null?'':`[data-i="${i}"]`}:visible`).last().click({force:true})
  }
  async function hit(op,i,save=false){
   const before=await p.evaluate(()=>g.actions.length)
   await press(op,i)
   await p.clock.runFor(64)
   const state=await p.evaluate(()=>{
    let already=g.actions.length
    for(let i=0;i<12;i++){
     for(let op of ['guard','strike','skill','menu','saves','endTurn','riposte','target','step','aim','snip','go','element']){
      document.querySelector(`[data-do=${op}]`)?.click()
     }
    }
    return [busy,g.actions.length,already,g.draws]
   })
   assert(state[0],op+' '+state);assert.equal(state[1],before+1);assert.equal(state[1],state[2])
   await p.keyboard.press('Enter')
   let prior=await p.evaluate(()=>Fleet.available()?Fleet.stats().frames:document.querySelector('.crossing,.field')?.innerHTML)
   await p.clock.runFor(260)
   assert.notEqual(prior,await p.evaluate(()=>Fleet.available()?Fleet.stats().frames:document.querySelector('.crossing,.field')?.innerHTML))
   assert.equal(await p.evaluate(()=>g.actions.length),before+1)
   if(save){
    const mid=await p.evaluate(()=>g)
    assert(await p.evaluate(()=>busy))
    await p.reload()
    await press('resume')
    assert.deepEqual(await p.evaluate(()=>g),mid)
   }else{
    await p.clock.runFor(5400)
   }
   assert(!await p.evaluate(()=>busy));assert.equal(await p.evaluate(()=>g.actions.length),before+1)
   assert(!await p.locator('.callout,.crossing,[aria-busy=true]').count())
   checked++
  }
  for(let id=0;id<8;id++){
   await p.evaluate(id=>start(expedition([0,3,0,4,id,(id+1)%8,(id+2)%8,(id+3)%8],1)),id)
   await press('enter',0)
   await press('chooseStep');await press('planStep',1)
   await hit('step',1)
   assert.equal(await p.evaluate(()=>g.battle.seats[0]),1)
   await hit('skill')
   await press('endTurn')
   assert.equal(await p.evaluate(()=>g.turn),1)
  }
  for(let id of [0,1,2]){
   await p.evaluate(id=>{start(expedition([0,3,0,6,id,5,6,7],1));move('enter',0)},id)
   if(id===1)await press('anchor')
   await hit('element',id===1?1:undefined)
   await press('endTurn');await hit('strike')
   await hit('endTurn')
  }
  for(let op of ['step','skill','element','endTurn']){
   await p.evaluate(()=>{start(expedition([0,3,1,4,0,1,2,3],1));move('ready');move('enter',0)})
   if(op==='step'){await press('chooseStep');await press('planStep',1)}
   if(op==='endTurn'){await hit('riposte');await hit('strike');await press('endTurn');await press('ready');await hit('strike')}
   await hit(op,op==='step'?1:undefined,true)
   if(op==='endTurn')assert(await p.locator('[data-do=ready]').isVisible())
  }
  for(let save of [false,true]){
   await p.evaluate(()=>start(expedition([0,1,0,4,3,2,1],1)))
   await press('hex',14);await hit('go',undefined,save)
   assert.equal(await p.evaluate(()=>g.moves),1)
   assert.equal(await p.locator('[data-unit]').count(),3)
  }
  await p.evaluate(()=>{start(expedition([0,3,0,4,0,1,2,3],0));move('enter',0)})
  await hit('riposte');await hit('strike');await hit('guard',undefined,true)
  const complete=await p.evaluate(()=>g.actions.length)
  await press('strike');await p.clock.runFor(80)
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.clock.runFor(200)
  assert(!await p.evaluate(()=>busy))
  assert.equal(await p.evaluate(()=>g.actions.length),complete+1)
  assert.deepEqual(errors,[])
  console.log(label,checked,'guarded animation actions across Step, 8 class attacks, 3 elements, enemy, sail, mid-animation reloads, reduced motion switch')
 }finally{await b.close()}
}
Promise.all([test(chromium,'Chromium'),test(webkit,'WebKit')]).catch(err=>{console.error(err);process.exit(1)})
