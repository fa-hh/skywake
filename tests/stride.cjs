'use strict'
// Sample the browser's real clock. Keep recordings out of the default pass.
const {chromium,webkit}=require('playwright')
const {metal,url,open,gpu}=require('./browser.cjs')
const {g}=require('./voyage-seven-matrix.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
const folder=process.env.MEDIA
if(!folder)throw Error('Choose a MEDIA output folder')
const recordVideo=process.env.RECORD==='1'
fs.mkdirSync(folder,{recursive:true})
const profiles=[[chromium,1376,900,'lit'],[webkit,390,844,'flat'],[webkit,390,844,'lit'],[chromium,1376,900,'flat']]
const pause=ms=>new Promise(r=>setTimeout(r,ms))
async function record(which){
 const [type,width,height,mode]=profiles[which],tag=width+'-'+mode
 const prefix=folder+'/'+tag
 const b=await type.launch(type===chromium?{args:metal}:{})
 const {p,close}=await open(b,width,height,{deviceScaleFactor:width>600?1:3,reducedMotion:'no-preference',recordVideo:recordVideo?{dir:folder,size:{width,height}}:undefined})
 p.setDefaultTimeout(25000)
 const video=p.video(),trace=[],saves=[]
 try{
  await p.goto(url)
  const start=await p.evaluate(()=>performance.now())
  const sample=async(op,n)=>{
   const frames=await p.evaluate(async op=>{
    const stamp=performance.now(),rows=[]
    if(op==='step')move(op,6)
    if(op==='skill')move(op)
    return await new Promise(resolve=>{
     const tick=()=>{
      const el=document.querySelector('.callout')
      rows.push([+(performance.now()-stamp).toFixed(2),el?.dataset.op||'',Number(el?.dataset.duration||0),!!document.querySelector('[data-damage]'),Fleet.stats().frames||0])
      if(busy||op==='rest'&&performance.now()-stamp<1100)requestAnimationFrame(tick)
      else resolve({stamp,rows})
     }
     requestAnimationFrame(tick)
    })
   },op)
   trace.push({op,id:n,...frames})
  }
  let renderer
  for(let id=0;id<8;id++){
   const team=[id,...[0,1,2,3].map(q=>q+(id>=4?4:0)).filter(q=>q!==id)]
   const s=g.voyageSeven([0,3,0,500,...team],1)
   g.action(s,['enter',0])
   const save=g.pack(s)
   saves.push(save)
   await p.evaluate(({save,mode})=>{Fleet.quality(mode);start(unpack(save))},{save,mode})
   assert.equal(await p.evaluate(()=>Fleet.available()),mode==='lit')
   if(!id){renderer=await gpu(p); console.log(tag,renderer);await pause(450)}
   await sample('rest',id)
   for(const op of ['step','skill']){
    if(op==='step')g.action(s,[op,6]);else g.action(s,[op])
    await sample(op,id)
    assert.equal(await p.evaluate(()=>pack(g)),g.pack(s))
    if(op==='step')await pause(200)
   }
   await pause(500)
  }
  const end=await p.evaluate(()=>performance.now())
  fs.writeFileSync(prefix+'.json',JSON.stringify({tag,renderer,start,end,trace}))
  fs.writeFileSync(prefix+'-saves.json',JSON.stringify(saves))
  console.log(tag,'complete',Math.round(end-start),'ms',trace.map(v=>v.rows.length).join('/'))
 }finally{
  try{await close();if(video){await video.saveAs(prefix+'.webm');await video.delete()}}finally{await b.close()}
 }
}
;(async()=>{for(const n of profiles.keys())await record(n)})().catch(err=>{console.error(err);process.exitCode=1})
