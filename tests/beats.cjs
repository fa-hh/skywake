'use strict'
// Controlled RAF timestamps. These are simulation checks, never GPU timings.
const {webkit}=require('playwright')
const {open,url}=require('./browser.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const fixtures=['lantern-pier','rocket-garden'].map(file=>fs.readFileSync(__dirname+'/fixtures/'+file+'.json','utf8'))
const pier=[['strike'],['endTurn'],['skill'],['endTurn'],['target',1],['aim'],['strike'],['endTurn'],['element'],['endTurn'],['riposte'],['skill']]
const garden=[['target',2],['aim'],['element',1],['endTurn'],['tea',1],['skill'],['endTurn'],['step',1],['strike'],['endTurn'],['strike'],['endTurn']]
async function probe(p,mode,hz,gap,reduce){
 await p.emulateMedia({reducedMotion:reduce?'reduce':'no-preference'})
 await p.waitForFunction(value=>motion.matches===value,reduce)
 return p.evaluate(({mode,hz,gap,reduce,fixtures,commands})=>{
  const check=(v,why)=>{if(!v)throw Error([mode,hz,gap,why].join(' '))}
  Fleet.quality(mode)
  const real=window.requestAnimationFrame
  const labels=passingLabels
  let walkFrames=0
  // Sample the progress actually handed to both renderers. Only combat
  // contacts should hold a frame, even when a tick crosses the midpoint.
  passingLabels=(rig,cue)=>{
   const paint=labels(rig,cue)
   if(cue.op!=='walk')return paint
   let frame=0
   return u=>{
    const raw=Math.min(1,frame++*1000/hz/cue.ms)
    check(Math.abs(u-raw)<1e-6,'Step expected '+raw+' but showed '+u)
    walkFrames++
    paint?.(u)
   }
  }
  let next
  const checkpoints=[],impacts=[],warnings=[],times=[]
  try{
   for(let j=0;j<2;j++){
    if(modal.open)modal.close()
    start(unpack(fixtures[j]))
    check(Fleet.available()===(mode==='lit'),'graphics')
    window.requestAnimationFrame=fn=>{next=fn;return 0}
    for(const cmd of commands[j]){
     const hp=()=>document.querySelector('[data-live="foe2"]')?.dataset.value
     const old=hp()
     move(...cmd)
     const saved=pack(g)
     const sampling=cmd[0]==='element'&&j===1
     if(reduce)check(!busy,'reduced')
     let elapsed=0,stalled=false,hits=0,change=-1,contact=-1,active=false,last=''
     while(busy){
      const step=1000/hz
      if(!stalled&&gap&&sampling&&elapsed>=gap){elapsed+=250;stalled=true}
      const fn=next
      next=null
      fn(10000+elapsed)
      if(!busy)break
      const title=document.querySelector('.callout').textContent
      const hit=!!document.querySelector('[data-damage]')
      if(hit&&!active){hits++;contact=elapsed;impacts.push(title)}
      if(hp()!==old&&change<0)change=elapsed
      if(title!==last){
       const zones=[...document.querySelectorAll('[data-threatened]')].map(e=>Number(e.dataset.threatened))
       if(zones.length)warnings.push([title,zones])
       last=title
      }
      active=hit
      elapsed+=step
      check(elapsed<12000,'stuck')
     }
     if(sampling&&!reduce){
      check(hits===1&&contact===change,'contact '+JSON.stringify([hits,contact,change,old,hp(),motion.matches,g.fx,elapsed]))
      check(+hp()===13,'damage')
      if(!gap)check(elapsed<1600,'unlock '+elapsed)
      times.push([Math.round(contact),Math.round(elapsed)])
     }
     check(pack(g)===saved&&pack(unpack(saved))===saved,'replay')
     checkpoints.push([saved,g.draws,g.party.map(h=>h.hp),g.battle?.seats,g.battle?.foes.map(e=>e.hp)])
    }
   }
   check(reduce?walkFrames===0:walkFrames>0,'Step sampling')
   return {checkpoints,impacts,warnings,times}
  }finally{window.requestAnimationFrame=real;passingLabels=labels}
 },{mode,hz,gap,reduce,fixtures,commands:[pier,garden]})
}
;(async()=>{
 const b=await webkit.launch()
 try{
  const {p,close}=await open(b,390,844,{deviceScaleFactor:3})
  await p.goto(url)
  const base=await probe(p,'flat',60,0,true)
  const reduced=await probe(p,'lit',60,0,true)
  assert.deepEqual(reduced,base)
  assert.deepEqual(base.checkpoints.at(-1).slice(1,3),[35,[24,15,17,17]])
  let ref
  for(const mode of ['lit','flat'])for(const [hz,gap] of [[15,0],[30,0],[60,0],[30,410],[30,620]]){
   const out=await probe(p,mode,hz,gap,false)
   assert.deepEqual(out.checkpoints,base.checkpoints)
   assert.deepEqual(out.warnings,[['A Claw',[0]],['B Squall',[2,5]],['Tripwire',[5]],
    ['A Crush',[0,3]],['B Claw',[2]],['C Squall',[1,4]],['Firework',[5]]])
   assert.equal(out.impacts.length,15)
   if(!ref){ref=out;console.log(JSON.stringify(out.warnings),out.impacts.length,'impacts')}
   assert.deepEqual(out.impacts,ref.impacts)
   assert.deepEqual(out.warnings,ref.warnings)
   console.log(mode,hz,gap,'Rimeglass contact / release',...out.times)
  }
  await close()
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
