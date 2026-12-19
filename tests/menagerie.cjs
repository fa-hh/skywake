'use strict'
// A render-only fixture for rig work. Run without importing this synthetic
// cast into a player's voyage. Gameplay tests use ordinary replay files.
const {chromium,webkit}=require('playwright')
const {open,metal,url}=require('./browser.cjs')
const assert=require('node:assert/strict')
const path=require('node:path')
const folder=process.env.MEDIA
const cast=['coilwyrm','riveter','lurewing','stormheart']
async function pose(page,lineup,pose){
 await page.evaluate(({lineup,pose})=>{
  const f=g.battle
  for(const [i,design] of lineup.entries())Object.assign(f.foes[i],{design,stagePhase:pose, name:design})
  draw()
  cancelAnimationFrame(raf)
  window.rig=stageRig()
  if(!Fleet.frame(125))atRest(rig,125)
 },{lineup,pose})
}
async function run(){
 if(folder)require('node:fs').mkdirSync(folder,{recursive:true})
 for(const [type,w,h] of [[chromium,1376,733],[webkit,320,568]]){
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{
   for(const style of ['lit','flat']){
    const {p,load,close}=await open(b,w,h,{deviceScaleFactor:2})
    await p.goto(url)
    await p.evaluate(style=>Fleet.quality(style),style)
    await load('combat-only-siphon')
    for(const [index,lineup] of [cast.slice(0,3),[cast[3],cast[1],cast[0]]].entries()){
     await pose(p,lineup,index+1)
     assert.equal(await p.evaluate(()=>Fleet.available()),style==='lit')
     const designs=await p.locator('[data-monster]').evaluateAll(list=>list.map(el=>el.dataset.design))
     assert.deepEqual(designs,lineup)
     if(folder)await p.locator('.field').screenshot({path:path.join(folder,w+'-'+style+'-'+index+'.png')})
     for(let i=0;i<3;i++){
      await p.evaluate(async i=>{
       const cue=Fleet.plan({i,n:0,op:'foe',title:'Tell',struck:[[0,2]],ok:true},rig.positions)
       for(let f=0;f<=16;f++){
        if(!Fleet.frame(300+f*50,cue,f/16,800)){
         atRest(rig,300+f*50)
         paintPhase(rig,cue,f/16)
        }
        if(/NaN|Infinity/.test(rig.fx.parentNode.innerHTML))throw Error('invalid pose')
       }
      },i)
     }
     assert.equal(await p.evaluate(()=>Fleet.available()),style==='lit')
    }
    await close()
    console.log(w,style,'all four fixture rigs and attack poses')
   }
  }finally{await b.close()}
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
