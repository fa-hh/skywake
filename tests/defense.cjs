'use strict'
// A live clock with no seek or playback-rate changes. Check each hero's
// reactions, including the first response to an enemy and a mid-turn reload.
const {chromium,webkit}=require('playwright')
const {open,url,metal,gpu}=require('./browser.cjs')
const {api}=require('./voyage-six-matrix.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const dir=process.env.MEDIA
if(dir)fs.mkdirSync(dir,{recursive:true})
const paths=[['aim','skill'],['guard'],['snip','strike'],['riposte','strike'],['disrupt'],['talent']]
async function exercise(b,w,h,mode){
 const tag=w+'-'+mode
 const {p,press,close}=await open(b,w,h,{deviceScaleFactor:w<600?3:1,reducedMotion:'no-preference'})
 p.setDefaultTimeout(16000)
 try{
  await p.goto(url)
  await p.evaluate(m=>Fleet.quality(m),mode)
  const rows=[]
  for(let id=0;id<8;id++){
   const start=api.voyageSix([0,3,0,1,id,(id+1)%8,(id+2)%8],1,2)
   api.action(start,['enter',0])
   const save=api.pack(start)
   for(const input of paths){
    const s=api.unpack(save)
    await p.evaluate(raw=>{window.scrollTo(0,0);start(unpack(raw))},save)
    if(!rows.length)console.log(tag,await gpu(p))
    const actions=input.map(op=>op!=='talent'?[op]:id===7?[op,1]:id===2?[op,api.openSeats(s.battle)[0]]:[op])
    if(input.at(-1)!=='talent')actions.push(['endTurn'])
    for(const cmd of actions){
     const [op,n]=cmd
     if(n!=null)await press('talentPicker')
     const sel=n!=null?'dialog [data-do=talent][data-i="'+n+'"]':'#orders [data-do='+op+']'
     await p.evaluate(sel=>{
      window.phases=[]
      const btn=document.querySelector(sel)
      if(!btn||btn.disabled)throw Error('Missing '+sel)
      btn.addEventListener('click',()=>{
       const begin=performance.now()
       requestAnimationFrame(function tick(){
        if(!busy)return
        const c=document.querySelector('.callout')
        if(c?.dataset.op){
         const key=Number(c.dataset.phase)
         const ms=Math.round(performance.now()-begin)
         const row=phases[key]??={op:c.dataset.op,start:ms,frames:0,maxGap:0,last:ms}
         row.maxGap=Math.max(row.maxGap,ms-row.last)
         row.last=ms
         row.frames++
         const label=document.querySelector('[data-damage]')
         if(label&&!row.hit)row.hit=ms
        }
        requestAnimationFrame(tick)
       })
      },{once:true})
     },sel)
     api.action(s,cmd)
     await press(null,null,sel)
     const actual=await p.evaluate(()=>({save:pack(g),phases,render:Fleet.available(),overflow:document.documentElement.scrollWidth-innerWidth}))
     assert.equal(actual.render,mode!=='flat')
     assert.equal(actual.save,api.pack(s))
     assert.ok(actual.overflow<=0)
     if(op!=='talent')assert.deepEqual(actual.phases.map(o=>o.op),s.fx.map(o=>o.op))
     for(const [j,o] of s.fx.entries()){
      if(o.struck?.length)assert.ok(actual.phases[j].hit,'Missing impact '+o.title)
     }
     rows.push({id,cmd,phases:actual.phases})
    }
    if(['disrupt','talent'].includes(input[0])){
     await p.reload()
     await press('resume')
     assert.equal(await p.evaluate(()=>pack(g)),api.pack(s))
    }
   }
   console.log(tag,id,rows.length,'commands')
  }
  if(dir)fs.writeFileSync(dir+'/'+tag+'.json',JSON.stringify(rows))
 }finally{await close()}
}
;(async()=>{
 for(const [type,w,h] of [[chromium,1376,733],[webkit,320,568]]){
  if(process.env.WIDTH&&+process.env.WIDTH!==w)continue
  const browser=await type.launch(type===chromium?{args:metal}:{})
  try{
   for(const mode of ['lit','flat']){
    if(!process.env.STYLE||process.env.STYLE===mode)await exercise(browser,w,h,mode)
   }
  }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1})
