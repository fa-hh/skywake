'use strict'
const {webkit}=require('playwright')
const {url,open,gpu,percentile}=require('./browser.cjs')
const assert=require('node:assert/strict')

// Real click, real dialog dismissal, real frame clock. Observe the first
// and longest gaps independently of the timeline used for rendering.
async function sample(p,press,op) {
  await p.evaluate(()=>{
    document.addEventListener('click',()=>{
      const origin=performance.now()
      const a=window.trace={frames:[],first:0,finish:0,hit:0}
      queueMicrotask(()=>{
        function frame(){
          const now=performance.now()-origin
          if(!busy){a.finish=now;return}
          if(!a.frames.length)a.first=now
          if(document.querySelector('[data-damage]')&&!a.hit)a.hit=now
          a.frames.push(now)
          requestAnimationFrame(frame)
        }
        requestAnimationFrame(frame)
      })
    },{capture:true,once:true})
  })
  await press(op,1)
  await p.waitForFunction(()=>window.trace?.finish>0)
  const {frames,first,finish,hit}=await p.evaluate(()=>window.trace)
  const gaps=frames.slice(1).map((t,i)=>t-frames[i])
  return {first,frames:frames.length,max:Math.max(...gaps),p95:percentile(gaps,.95),hit,finish}
}

async function main(){
  const b=await webkit.launch()
  try{
    for(const mode of ['lit','light','flat']){
      const {p,press,load,close}=await open(b,390,844,{deviceScaleFactor:3})
      await p.addInitScript(m=>localStorage.setItem('skywake-stage',m),mode)
      await p.goto(url)
      assert.equal(await p.evaluate(()=>devicePixelRatio),3)
      for(let i=0;i<Number(process.env.REPEATS||4);i++){
        await load()
        assert.equal(await p.evaluate(()=>Fleet.mode()),mode)
        assert.equal(await p.evaluate(()=>Fleet.available()),mode!=='flat')
        const renderer=await gpu(p)
        await press('target',2,'.aimpoint[data-i="2"]')
        await press('aim')
        await press('anchor')
        const frost=await sample(p,press,'element')
        assert.equal(await p.evaluate(()=>g.battle.foes[2].hp),13)
        await press('endTurn')
        await press('teaPicker')
        await press('confirmTea',1)
        await press('tea',1)
        await press('skill')
        assert.deepEqual(await p.evaluate(()=>g.battle.foes.map(v=>v.hp)),[11,19,8])
        await press('endTurn')
        await press('chooseStep')
        await press('planStep',1)
        const step=await sample(p,press,'step')
        assert.deepEqual(await p.evaluate(()=>[g.battle.seats[2],g.draws]),[1,30])
        console.log(JSON.stringify({version:b.version(),mode,renderer,i,frost,step}))
      }
      await close()
    }
  }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
