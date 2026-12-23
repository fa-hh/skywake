'use strict'
// One warmed four-hero, three-foe capture. Keep video recording separate.
const {chromium,webkit}=require('playwright')
const {metal,url,open,gpu,percentile}=require('./browser.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
const save=fs.readFileSync(__dirname+'/finale-profile.json','utf8')
const rounds=5
async function measure(type,width,height,mode,gameUrl){
 const b=await type.launch(type===chromium?{args:metal}:{})
 const {p,close}=await open(b,width,height,{gameUrl,deviceScaleFactor:width>900?1:3,reducedMotion:'no-preference',isMobile:type===webkit,hasTouch:type===webkit})
 try{
  await p.goto(gameUrl)
  const rows=await p.evaluate(async({save,mode,rounds})=>{
    const raf=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())))
    const samples=[]
    Fleet.quality(mode)
    for(let i=0;i<=rounds;i++){
      start(unpack(save))
      await raf()
      await raf()
      if(Fleet.mode()!==mode||Fleet.available()!==(mode!=='flat'))throw Error('Incorrect graphics mode')
      const startMs=performance.now(),times=[]
      move('strike')
      let hit,stats
      do{
        const elapsed=await raf()-startMs
        times.push(elapsed)
        if(!hit&&document.querySelector('[data-contact=resolved]')){
          hit=elapsed
          stats=Fleet.stats()
        }
      }while(busy)
      if(!hit)throw Error('No contact')
      if(i)samples.push({first:times[0],hit,end:times.at(-1),calls:stats.calls,triangles:stats.triangles,
        intervals:times.slice(1).map((v,j)=>v-times[j]),result:pack(g)})
    }
    return samples
  },{save,mode,rounds})
  const frames=rows.flatMap(r=>r.intervals)
  assert.ok(rows.every(r=>r.result===rows[0].result))
  const median=key=>percentile(rows.map(r=>r[key]),.5)
  return {browser:type.name(),width,height,mode,gpu:await gpu(p),rounds,frames:frames.length,p50:percentile(frames,.5),
   p95:percentile(frames,.95),long:frames.filter(f=>f>33.3).length,first:median('first'),hit:median('hit'),unlock:median('end'),
   calls:rows[0].calls,triangles:rows[0].triangles,check:JSON.parse(rows[0].result).check}
 }finally{try{await close()}finally{await b.close()}}
}
;(async()=>{
 const prior=process.env.BASELINE&&require('node:url').pathToFileURL(process.env.BASELINE).href
 const games=prior?[prior,url]:[url]
 for(const profile of [[chromium,1376,733],[webkit,390,844],[webkit,844,390]]){
  for(const mode of ['lit','light','flat']){
   const checks=new Set()
   for(const game of games){
    const row=await measure(...profile,mode,game)
    console.log(JSON.stringify({version:game===url?'candidate':'baseline',...row}))
    checks.add(row.check)
   }
   assert.equal(checks.size,1)
   games.reverse()
  }
 }
})().catch(err=>{console.error(err);process.exitCode=1})
