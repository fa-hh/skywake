'use strict'
// Replay both imported review saves via visible controls. Use the same input
// sequence for the optional recording, with a little reading time between taps.
const {chromium,webkit}=require('playwright')
const {url,open,metal,gpu}=require('./browser.cjs')
const assert=require('node:assert/strict')
const path=require('node:path')
const dir=process.env.MEDIA
const step=['chooseStep',['planStep',1],['step',1]]
const rocket=[['target',2],'aim','anchor',['element',1],'endTurn','teaPicker',['confirmTea',1],['tea',1],
  'skill','endTurn',...step,'strike','endTurn','strike','endTurn']
const lantern=['strike','endTurn','skill','endTurn',['target',1],'aim','strike','endTurn',
  'element','endTurn','riposte','skill']
async function replay(browser,name,width,height,mode){
  const small=width<=600
  const options=small?{deviceScaleFactor:3}:{}
  if(dir)options.recordVideo={dir,size:{width,height}}
  const {p,press,load,close}=await open(browser,width,height,options)
  const video=p.video()
  await p.addInitScript(m=>localStorage.setItem('skywake-stage',m),mode)
  await p.goto(url)
  await load(name)
  assert.equal(await p.evaluate(()=>Fleet.mode()),mode)
  console.log(name,width,mode,await gpu(p))
  const garden=name==='rocket-garden'
  if(small){
    const areas=await p.evaluate(()=>[...document.querySelectorAll('.deckKeys button,.timeline button,.readout button,.phoneAct')].map(e=>{
      const r=e.getBoundingClientRect()
      return [e.textContent,r.width,r.height,r.bottom]
    }))
    assert(areas.length>=8)
    for(const [text,w,h,y] of areas){
      assert(w>=44&&h>=44,text+' '+w+'x'+h)
      if(!text.includes('Rolls'))assert(y<=height,text+' below viewport')
    }
    assert(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
  }
  await p.evaluate(()=>{
    const seen=window.noted={falls:[],miss:[],recoil:{},frames:0}
    function frame(){
      if(busy){
        const {falls=[],recoil=[]}=Fleet.stats()
        const cue=document.querySelector('.callout')?.textContent
        if(cue){
          if(document.querySelector('[data-miss]')&&!seen.miss.includes(cue))seen.miss.push(cue)
          falls.forEach((v,i)=>{if(v>.05&&v<.98)seen.falls[i]=(seen.falls[i]||0)+1})
          const key=cue==='Strike'?cue+g.turn:cue
          for(const d of recoil)seen.recoil[key]=Math.max(seen.recoil[key]||0,d)
          seen.frames++
        }
      }
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
  const rest=ms=>dir?p.waitForTimeout(ms):undefined
  await rest(550)
  for(const entry of garden?rocket:lantern){
    const [op,i]=Array.isArray(entry)?entry:[entry]
    const before=await p.evaluate(()=>g.actions.length)
    const quick=small&&i===undefined&&['chooseStep','aim','strike','anchor','skill','endTurn','element'].includes(op)
    const selector=op==='target'?'.aimpoint[data-i="'+i+'"]':quick?'[data-order="'+op+'"]':undefined
    if(quick){
      const rect=await p.locator(selector).boundingBox()
      assert(rect&&rect.y>=0&&rect.y+rect.height<=height,op+' '+JSON.stringify(rect))
    }
    await press(op,i,selector)
    if(op==='target')assert.equal(await p.evaluate(()=>g.battle.target),i)
    else if(!['chooseStep','planStep','teaPicker','confirmTea','anchor'].includes(op))
      assert.equal(await p.evaluate(()=>g.actions.length),before+1,op)
    if(mode!=='flat')assert.ok(await p.evaluate(()=>g.phase!=='battle'||Fleet.available()))
    if(op==='element'&&garden)assert.equal(await p.evaluate(()=>g.battle.foes[2].hp),13)
    if(op==='skill'&&garden)assert.deepEqual(await p.evaluate(()=>g.battle.foes.map(v=>v.hp)),[11,19,8])
    if(op==='target'||op==='step'||entry==='strike'&&before===1)await rest(280)
    await rest(325)
  }
  const state=await p.evaluate(()=>[g.phase,g.draws,g.party.map(v=>v.hp),g.battle?.foes.map(v=>v.hp)])
  const observed=await p.evaluate(()=>window.noted)
  console.log(JSON.stringify({state,observed}))
  assert.deepEqual(state,garden?['battle',35,[24,15,17,17],[11,2,8]]:['loot',10,[31,27,26,30],undefined])
  if(!garden){
    for(const cue of ['B Squall','Tripwire'])assert.ok(observed.miss.includes(cue+' · Miss'))
    if(mode!=='flat'){
      assert.ok(observed.falls[0]>2&&observed.falls[1]>2)
      assert.ok(observed.recoil.Starfall>observed.recoil.Strike0)
    }
  }
  await rest(750)
  await close()
  if(dir)await video.saveAs(path.join(dir,name+'-'+width+'.webm'))
}
async function main(){
  for(const [type,width,height,name] of [[chromium,1440,900,'lantern-pier'],[webkit,390,844,'rocket-garden'],[webkit,320,568,'rocket-garden'],[webkit,390,844,'lantern-pier']]){
    if(dir&&((width===320)||(name==='lantern-pier'&&type===webkit)))continue
    const b=await type.launch(type===chromium?{args:metal}:{})
    try{
      await replay(b,name,width,height,'lit')
      if(!dir&&width===390)for(const mode of ['light','flat'])await replay(b,name,width,height,mode)
    }finally{await b.close()}
  }
}
main().catch(e=>{console.error(e);process.exitCode=1})
