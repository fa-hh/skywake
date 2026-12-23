const {url,metal}=require('./browser.cjs')
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict')
async function probe(type,width,height){
 const b=await type.launch(type===chromium?{args:metal}:{})
 try{
  const p=await b.newPage({offline:true,isMobile:width<600,hasTouch:true,viewport:{width,height}})
  let errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  await p.clock.install({time:new Date('2026-12-17T10:00:00Z')})
  await p.goto(url)
  await p.clock.pauseAt(new Date('2026-12-17T10:00:25Z'))
  const results=[]
  async function check(ids,seq,op,seed=9923){
   await p.evaluate(({ids,seq,seed})=>{
    const s=expedition([0,3,0,seed,...ids],1)
    action(s,['enter',0])
    for(const a of seq)action(s,Array.isArray(a)?a:[a])
    start(s)
   },{ids,seq,seed})
   await p.clock.runFor(64)
   assert.ok(await p.evaluate(()=>Fleet.available()))
   const snaps=await p.evaluate(op=>{
    const get=()=>{
     const live=[...document.querySelectorAll('[data-live]')]
     const hp={},bars={},labels={}
     for(const panel of live){
      const k=panel.dataset.live
      hp[k]=+panel.dataset.value
      bars[k]=parseFloat(panel.querySelector('.bar>div').style.width)
      labels[k]=[...document.querySelectorAll(`[data-hp="${k}"]`)].map(e=>parseInt(e.textContent))
     }
     return {hp,bars,labels,fx:[...document.querySelectorAll('[data-impact] text[data-damage]')].map(e=>Number(e.dataset.damage)),duration:Number(document.querySelector('.callout')?.dataset.duration),phase:document.querySelector('.callout')?.dataset.phase,title:document.querySelector('.callout')?.textContent,
     time:performance.now(),displaced:Fleet.stats().recoil.map(v=>Math.abs(v)>.001)}
    }
    const pre=get()
    move(...(Array.isArray(op)?op:[op]))
    window.animationSamples=[]
    function collect(){if(!busy)return;window.animationSamples.push(get());requestAnimationFrame(collect)}
    requestAnimationFrame(collect)
    return {pre,moves:g.fx}
   },op)
   await p.clock.runFor(7000)
   const frames=await p.evaluate(()=>window.animationSamples)
   assert(frames.length>4)
   let prev=snaps.pre,lastPhase
   const phases=[]
   for(const f of frames){
    if(f.phase!==lastPhase){
     phases.push({title:f.title,frames:[],before:prev})
     lastPhase=f.phase
    }
    phases.at(-1).frames.push(f)
    prev=f
   }
   assert.equal(phases.length,snaps.moves.length)
   for(let j=0;j<phases.length;j++){
    const {title,frames,before}=phases[j],o=snaps.moves[j]
    const foe=o.op==='foe'||o.op==='trap'
    const affected=foe?o.struck.map(([i,d])=>['hero'+i,d]):!['walk','guard'].includes(o.op)?[['foe'+o.i,o.dmg],...(o.chain||[]).map(i=>['foe'+i,o.arcDamage??5])]:[]
    const hit=frames.findIndex(f=>f.fx.length)
    if(!o.ok||!affected.length){
     assert.equal(hit,-1)
     if(!o.ok){
      assert.deepEqual(before.hp,frames.at(-1).hp)
      const miss=frames.find(f=>f.title.endsWith(' · Miss'))
      assert.ok(miss&&Math.abs(miss.time-frames[0].time-frames[0].duration*.5)<17)
      assert.ok(miss.time-frames[0].time>=frames[0].duration*.5)
     }
     continue
    }
    const duration=frames[0].duration
    assert.ok(duration>=720 && duration<=1920)
    assert(hit>0,title)
    const time=frames[hit].time-frames[0].time
    assert(time>=duration*.5&&time<duration*.5+17,`${time} vs ${duration*.5}`)
    assert.deepEqual(frames[hit].fx.slice().sort(),affected.map(([,d])=>d).sort())
    for(const [key,d] of affected){
     const num=frames.findIndex(f=>f.hp[key]!==before.hp[key])
     const bar=frames.findIndex(f=>f.bars[key]!==before.bars[key])
     assert.equal(num,d?hit:-1,title+' '+key+' text')
     assert.equal(bar,d?hit:-1,title+' '+key+' bar')
     assert.equal(frames[hit].hp[key],Math.max(0,before.hp[key]-d))
     assert(frames[hit].labels[key].every(n=>n===frames[hit].hp[key]))
     if(!foe)assert.equal(frames.findIndex(f=>f.displaced[+key[3]]),hit,title+' recoil')
    }
    results.push([title,time,affected.length])
   }
   assert(!await p.evaluate(()=>busy))
  }
  await check([0,4,5,7],['riposte','strike','endTurn','strike'],'endTurn')
  await check([0,4,5,7],['riposte','strike','endTurn','strike'],'endTurn',3)
  await check([0,4,5,7],['strike','endTurn','guard'],'endTurn',1)
  await check([0,4,5,7],['riposte','strike','endTurn','strike','endTurn','strike','endTurn','strike'],'endTurn')
  await check([4,5,0,6],[['step',1]],'element',4)
  await check([4,5,0,6],[['step',1],'element','endTurn',['target',1],'aim'],'skill',4)
  await check([6,0,1,7],[],['element',1],4)
  await check([0,1,2,7],[],'skill',4)
  await check([2,4,6,7],[],'strike',4)
  await check([7,3,1,0],[],'skill',4)
  assert.deepEqual(errors,[])
  console.log(type.name(),width,results)
 }finally{await b.close()}
}
Promise.all([probe(chromium,1440,900),probe(webkit,320,568)]).catch(e=>{console.error(e);process.exit(1)})
