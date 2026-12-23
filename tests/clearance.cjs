'use strict'
// Inspect the shared overlay while Brin passes between the row and
// station labels on his way from Helm 1 to Hold 1. Tall takes the outside
// lane past Rigging. Wide passes through the middle of the deck.
const {chromium,webkit}=require('playwright')
const {metal,url,open}=require('./browser.cjs')
const assert=require('node:assert/strict')
const {g}=require('./voyage-seven-matrix.cjs')
async function test(browser,width,height){
 const {p,close}=await open(browser,width,height,{deviceScaleFactor:width<600?3:1,reducedMotion:'no-preference'})
 const s=g.voyageSeven([0,3,0,500,0,1,2,3],1)
 g.action(s,['enter',0])
 const input=g.pack(s)
 g.action(s,['step',6])
 try{
  await p.goto(url)
  for(const mode of ['lit','flat']){
   const sample=await p.evaluate(({input,mode})=>{
    Fleet.quality(mode)
    start(unpack(input))
    const raf=window.requestAnimationFrame
    let next,clock=10000,checked=0
    const labels=()=>[...document.querySelectorAll('.plates [data-station],.plates [data-plate]')]
    const hidden=()=>labels().filter(e=>Number(e.getAttribute('opacity')??1)<.1)
    let row=false,seat=false
    try{
     window.requestAnimationFrame=fn=>{next=fn;return 0}
     move('step',6)
     while(busy&&checked++<100){
      next(clock)
      const faded=hidden()
      row ||= faded.some(el=>el.dataset.station==='1')
      seat ||= faded.some(el=>el.dataset.plate==='1')
      if(faded.some(el=>el.dataset.plate==='7'))throw Error('Distant nameplate obscured')
      clock+=1000/60
     }
     return {row,seat,busy,visible:labels().filter(e=>!e.hasAttribute('opacity')).length,
      save:pack(g),lit:Fleet.available()}
    }finally{window.requestAnimationFrame=raf}
   },{input,mode})
   assert.deepEqual(sample,{row:width<600,seat:true,busy:false,visible:12,save:g.pack(s),lit:mode==='lit'})
   console.log(width,mode,'passage clear, distant plate remains visible, all 12 labels restored')
  }
 }finally{await close()}
}
;(async()=>{
 for(const [t,w,h] of [[chromium,1376,900],[webkit,320,568]]){
  const b=await t.launch(t===chromium?{args:metal}:{})
  try{await test(b,w,h)}finally{await b.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1})
