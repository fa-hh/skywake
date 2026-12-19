'use strict'
// Controlled frame simulation only. See rounds.cjs for live browser recordings.
const {webkit}=require('playwright')
const {open,url}=require('./browser.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')

const cases=[
 ['stormheart-stagger',['strike','guard','guard']],
 ['coilwyrm-stagger',['disrupt','strike']],
 ['coilwyrm-stagger',['step','strike','guard']],
 ['lurewing-stagger',['strike','strike']],
 ['riveter-stagger',['strike','strike']]
].map(([name,ops])=>({
 save:fs.readFileSync(__dirname+'/fixtures/'+name+'.json','utf8'),
 commands:ops.flatMap(op=>op==='step'?[['step',1]]:[[op],['endTurn']])
}))

async function probe(page,mode,hz,gap=0){
 await page.emulateMedia({reducedMotion:hz?'no-preference':'reduce'})
 await page.waitForFunction(reduce=>motion.matches===reduce,!hz)
 return page.evaluate(({mode,hz,gap,cases})=>{
  const check=(v,why)=>{if(!v)throw Error([mode,hz,gap,why].join(' '))}
  const raf=window.requestAnimationFrame,states=[],events=[]
  let next,clock=10000
  Fleet.quality(mode)
  try{
   window.requestAnimationFrame=fn=>{next=fn;return 0}
   for(const {save,commands} of cases){
    start(unpack(save))
    check(Fleet.available()===(mode==='lit'),'graphics')
    for(const cmd of commands){
     move(...cmd)
     const saved=pack(g),expected=g.fx.filter(o=>o.intentId)
     if(!hz)check(!busy,'reduced motion')
     let last,applied=false,stalled=false,ticks=0
     const seen=[]
     while(busy){
      const fn=next
      next=null
      fn(clock)
      if(!busy)break
      const layer=document.querySelector('[data-impact]')
      const {intentId:id,contact,variant}=layer.dataset
      const shift=layer.querySelector('[data-shift]')
      if(shift){
       const live=document.querySelector('[data-live="foe0"] small').textContent
       const defense=stormPhases[+shift.dataset.shift]
       check(live.includes(defense)&&document.querySelector('.callout').textContent.includes(defense),'stale card')
      }
      if(id){
       if(last!==id){
        check(contact==='pending','skipped wind-up')
        last=id
        applied=false
       }
       if(!applied&&contact!=='pending'){
        const event=expected[seen.length]
        check(event.intentId===id,'out of order')
        const damage=[...layer.querySelectorAll('[data-damage]')].map(e=>Number(e.dataset.damage))
        check(String(damage)===String((event.struck||[]).map(hit=>hit[1])),'impact')
        check(!document.querySelector('.telegraph'),'stale threat')
        events.push([id,variant,contact,damage])
        seen.push(id)
        applied=true
       }
      }
      clock+=1000/hz
      if(!stalled&&id&&contact==='pending'&&gap&&ticks>2){
       stalled=true
       clock+=gap
      }
      check(++ticks<1000,'stuck')
     }
     if(hz)check(seen.length===expected.length,'missing contact')
     check(saved===pack(g)&&saved===pack(unpack(saved)),'save changed')
     states.push([saved,g.draws,g.party.map(h=>h.hp)])
    }
   }
   return {states,events}
  }finally{window.requestAnimationFrame=raf}
 },{mode,hz,gap,cases})
}

;(async()=>{
 const b=await webkit.launch()
 try{
  const {p,close}=await open(b,390,844,{deviceScaleFactor:3})
  await p.goto(url)
  const base=await probe(p,'flat',0)
  assert.deepEqual(await probe(p,'lit',0),base)
  let reference
  for(const mode of ['lit','flat'])for(const [hz,gap] of [[15,0],[30,0],[60,0],[15,250]]){
   const {states,events}=await probe(p,mode,hz,gap)
   assert.deepEqual(states,base.states)
   if(!reference)reference=events
   assert.deepEqual(events,reference)
   assert.ok(events.some(e=>e[2]==='clear'))
   assert.ok(events.some(e=>e[2]==='break'))
   assert.ok(events.some(e=>e[2]==='aid'))
   console.log(mode,hz,'Hz',gap,'ms stall',states.length,'states',events.length,'contacts matched')
  }
  await close()
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
