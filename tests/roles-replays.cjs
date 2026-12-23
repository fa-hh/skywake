'use strict'
// Replay the same four announced attacks in both displays. Advance a 10 ms
// clock around contact. A live timing sample belongs in finale-profile.cjs.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {metal,url,open}=require('./browser.cjs')
const text=name=>fs.readFileSync(__dirname+'/roles/'+name+'.json','utf8')
const variants={pincerCoil:820,seamShot:660,lowPass:680,ventCycle:880}
async function replay(p,variant,mode){
 const report=await p.evaluate(({save,variant,mode})=>{
  const raf=window.requestAnimationFrame
  let next,clock=10000,out
  const verify=(value,msg)=>{if(!value)throw Error(variant+' '+mode+' '+msg)}
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
  const sorted=a=>[...a].sort((a,b)=>a-b)
  Fleet.quality(mode)
  try{
   window.requestAnimationFrame=fn=>{next=fn;return 0}
   start(unpack(save))
   verify(pack(g)===save&&Fleet.available()===(mode==='lit'),'load')
   const v=g.battle.line.find(o=>o.variant===variant)
   const card=document.querySelector('[data-variant="'+variant+'"].forecast')
   verify(card?.dataset.intentId===v.intentId&&card.innerText.includes(v.name),'forecast')
   const area=sorted(v.locked)
   verify(same(sorted(card.dataset.area.split(' ').map(Number)),area),'forecast area')
   for(let j=0;j<9&&!out;j++){
    const op=g.pass?'ready':g.waiting?'endTurn':'strike'
    const hp=g.party.map(h=>h.hp)
    const intent=g.battle.line.find(o=>o.intentId===v.intentId)
    const forecast=intentTargets(g,intent).list.map(i=>[i,projectedHarm(g,intent,i)])
    move(op)
    const saved=pack(g)
    const event=g.fx?.find(o=>o.intentId===v.intentId)
    let begin
    for(let i=0;busy;i++){
     verify(i<550,'input never unlocked')
     const fn=next
     next=undefined
     clock+=begin===undefined?40:10
     fn(clock)
     if(!busy||!event)continue
     const fx=document.querySelector('[data-impact]')
     if(fx.dataset.intentId!==v.intentId||out)continue
     if(begin===undefined){
      begin=clock
      const marks=[...document.querySelectorAll('.telegraph [data-threatened]')].map(e=>Number(e.dataset.threatened))
      verify(same(sorted(marks),area),'outline '+marks+' vs '+area)
     }
     if(fx.dataset.contact==='pending')continue
     const numbers=[...fx.querySelectorAll('[data-damage]')].map(e=>Number(e.dataset.damage))
     verify(same(numbers,event.struck.map(hit=>hit[1])),'numbers')
     verify(same(event.struck,forecast)&&same(sorted(event.area),area),'struck '+JSON.stringify([event.struck,forecast]))
     for(const [index,d] of forecast){
      const live=document.querySelector('[data-live="hero'+index+'"]')
      verify(+live.dataset.value===hp[index]-d,'card HP')
     }
     out={variant,area,forecast,at:clock-begin,ms:Number(document.querySelector('.callout').dataset.duration)}
    }
    verify(saved===pack(g)&&saved===pack(unpack(saved)),'save parity')
   }
   verify(out,'no impact')
   return out
  }finally{window.requestAnimationFrame=raf}
 },{save:text(variant),variant,mode})
 assert.equal(report.ms,variants[variant])
 assert.equal(report.at,report.ms/2)
 return report
}
async function run(type,width,height){
 const b=await type.launch(type===chromium?{args:metal}:{})
 try{
  for(const mode of ['lit','flat']){
   const {p,press,close}=await open(b,width,height,{deviceScaleFactor:width>600?1:3})
   await p.goto(url)
   for(const name of Object.keys(variants)){
    const row=await replay(p,name,mode)
    console.log(width,mode,JSON.stringify(row))
   }
   for(const name of ['aim-spent','spent-primary','handoff','night-fair-ending','wind-bow-drop']){
    const save=text(name)
    await p.evaluate(s=>start(unpack(s)),save)
    assert.equal(await p.evaluate(()=>pack(g)),save)
    await p.reload()
    await press('resume')
    assert.equal(await p.evaluate(()=>pack(g)),save)
    if(name==='handoff'){
     assert.equal(await p.evaluate(()=>g.pass),true)
     await press('ready')
     assert.ok(await p.evaluate(()=>!g.pass))
    }else if(name==='night-fair-ending'){
     assert.equal(await p.evaluate(()=>g.result),'won')
    }else if(name==='wind-bow-drop'){
     await press('recipient',0)
     assert.equal(await p.locator('.match [data-stat=strikeHit] td').last().innerText(),'+10 pp')
     await press('collect',0)
     assert.equal(await p.evaluate(()=>unpack(pack(g)).party[0].gear[0]),1)
    }else{
     await press(name==='aim-spent'?'strike':'endTurn')
     assert.notEqual(await p.evaluate(()=>pack(g)),save)
    }
   }
   await close()
   console.log(width,mode,'nine saves passed')
  }
 }finally{await b.close()}
}
;(async()=>{
 await run(chromium,1376,733)
 await run(webkit,320,568)
})().catch(err=>{console.error(err);process.exitCode=1})
