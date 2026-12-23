'use strict'
// Explicit animation clock. Use stride.cjs or finale-profile.cjs for live timings.
const {chromium,webkit}=require('playwright')
const {metal,url,open}=require('./browser.cjs')
const {g}=require('./voyage-seven-matrix.cjs')
const assert=require('node:assert/strict')
const cases=Array.from({length:8},(_,id)=>{
 const ids=[id,...[0,1,2,3].map(q=>q+(id>=4?4:0)).filter(q=>q!==id)]
 const s=g.voyageSeven([0,3,0,500,...ids],1)
 g.action(s,['enter',0])
 const save=g.pack(s)
 g.action(s,['step',6])
 const step=g.pack(s)
 g.action(s,['skill'])
 return {id,save,step,skill:g.pack(s)}
})

async function check(p,mode,reduce){
 await p.emulateMedia({reducedMotion:reduce?'reduce':'no-preference'})
 await p.waitForFunction(v=>motion.matches===v,reduce)
 return p.evaluate(({cases,mode,reduce})=>{
  const raf=window.requestAnimationFrame
  let next,clock=10000
  const contacts=[]
  Fleet.quality(mode)
  try{
   window.requestAnimationFrame=fn=>{next=fn;return 0}
   for(const c of cases){
    const verify=(value,msg)=>{if(!value)throw Error([c.id,mode,reduce,msg].join(' '))}
    start(unpack(c.save))
    verify(Fleet.available()===(mode==='lit'),'graphics')
    for(const cmd of [['step',6],['skill']]){
     const skill=cmd[0]==='skill'
     move(...cmd)
     verify(busy!==reduce,'input lock')
     const before=pack(g)
     verify(before===c[cmd[0]],'command')
     let elapsed=0,hit=false
     while(busy){
      const fn=next
      next=null
      fn(clock)
      if(!busy)break
      const banner=document.querySelector('.callout')
      if(skill&&banner.dataset.op==='skill'){
       const ms=Number(banner.dataset.duration)
       const contact=document.querySelector('[data-impact]').dataset.contact
       if(!hit&&contact!=='pending'){
        verify(elapsed>=ms/2&&elapsed<ms/2+40,'late impact')
        contacts.push([c.id,ms,elapsed,contact])
        hit=true
       }
      }
      clock+=40
      elapsed+=40
      verify(elapsed<9000,'stuck')
     }
     if(skill)verify(hit!==reduce,'contact')
     verify(pack(g)===before&&pack(unpack(before))===before,'save drift')
    }
   }
   return contacts
  }finally{window.requestAnimationFrame=raf}
 },{cases,mode,reduce})
}
;(async()=>{
 for(const [type,width,height] of [[chromium,1376,733],[webkit,320,568]]){
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{
   const {p,close}=await open(b,width,height)
   await p.goto(url)
   let base
   for(const mode of ['flat','lit']){
    const frames=await check(p,mode,false)
    assert.equal(frames.length,8)
    if(base)assert.deepEqual(frames,base)
    base=frames
    assert.deepEqual(await check(p,mode,true),[])
    console.log(type.name(),width,mode,JSON.stringify(frames),'reduced and save parity passed')
   }
   await close()
  }finally{await b.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1})
