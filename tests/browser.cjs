'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
const { chromium, webkit } = require('playwright')
const { output } = require('../scripts/build.cjs')
const fixture = fs.readFileSync(path.join(__dirname, 'fixtures', 'rocket-garden.json'))
const url = pathToFileURL(process.env.GAME || output).href
const metal = process.platform === 'darwin' ? ['--enable-gpu', '--use-angle=metal'] : []
const gpu = async page => page.evaluate(() => {
  const gl = document.querySelector('.littleWorld')?.getContext('webgl2')
  const ext = gl?.getExtension('WEBGL_debug_renderer_info')
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unreported'
})
const percentile = (samples, p) => {
  const ordered = samples.slice().sort((a,b) => a-b)
  return +ordered[Math.ceil(ordered.length*p)-1].toFixed(2)
}
async function open(browser,width,height,{gameUrl=url,...opts}={}) {
  const mobile = width < 600
  const p = await browser.newPage({offline:true,viewport:{width,height},isMobile:mobile,hasTouch:mobile,...opts})
  p.setDefaultTimeout(7500)
  const problems = []
  p.on('pageerror', err => problems.push(String(err)))
  p.on('request', r => { if (r.url() !== gameUrl && !/^(data:|blob:)/.test(r.url())) problems.push(r.url()) })
  p.on('console',msg => { if(msg.type()==='error')problems.push(msg.text()) })
  async function press(op,i,selector) {
    const requested = selector || `[data-do="${op}"]${i==null?'':`[data-i="${i}"]`}`
    let button = p.locator(requested).filter({visible:true}).last()
    // Phone shortcuts and the desktop tray dispatch the same operations.
    // Open the full list when an order is only available in the drawer.
    if(!await button.count() && !await p.locator('dialog[open]').count()){
      const order=p.locator(requested).last()
      if(await order.count() && await order.evaluate(el=>!!el.closest('#orders'))){
        const id=await order.getAttribute('data-do')
        const key=p.locator(`[data-order="${id}"]:visible`)
        if(await key.count())button=key
        else await press('commands')
      }
    }
    if(mobile)await button.tap()
    else await button.click()
    await p.waitForFunction(()=>!busy)
  }
  async function load(name='rocket-garden'){
    const fixture=fs.readFileSync(path.join(__dirname,'fixtures',name+'.json'))
    await press('saves')
    await press('import')
    await p.locator('#import').setInputFiles({name:name+'.json',mimeType:'application/json',buffer:fixture})
    await press('restore')
    assert.equal(await p.evaluate(()=>pack(g)),fixture.toString())
  }
  async function close(){
    await p.close()
    assert.deepEqual(problems,[])
  }
  return {p,press,load,close}
}

// Observe the first animation frame submitted after the UI click and every
// following frame until the game releases input. Never replace the page clock.
async function measure(page,press){
  await page.evaluate(()=>{
    document.addEventListener('click',()=>{
      const start=performance.now()
      const stats=window.timing={start,draws:[],intervals:[],hit:0,finish:0}
      const original=WebGL2RenderingContext.prototype.drawElementsInstanced
      let previous=0
      WebGL2RenderingContext.prototype.drawElementsInstanced=function(...args){
        const now=performance.now()
        if(!previous)stats.first=now-start
        previous=now
        return original.apply(this,args)
      }
      queueMicrotask(()=>{
        function frame(time){
          if(!busy){
            stats.finish=performance.now()-start
            WebGL2RenderingContext.prototype.drawElementsInstanced=original
            return
          }
          if(!stats.hit && document.querySelector('[data-damage]'))stats.hit=performance.now()-start
          const last=stats.draws.at(-1)
          if(last!==undefined)stats.intervals.push(time-last)
          stats.draws.push(time)
          requestAnimationFrame(frame)
        }
        requestAnimationFrame(frame)
      })
    },{capture:true,once:true})
  })
  await press()
  await page.waitForFunction(()=>window.timing?.finish>0)
  const t=await page.evaluate(()=>window.timing)
  assert.ok(t.intervals.length>=3 && t.first>0 && t.hit>0)
  return t
}

async function rocket(browser,width,height,repeat=1,opts={}){
  const {p,press,load,close}=await open(browser,width,height,opts)
  await p.goto(url)
  const cold=await p.evaluate(()=>performance.now())
  const results=[]
  for(let n=0;n<repeat;n++){
    await load()
    assert.equal(await p.evaluate(()=>Fleet.available()),true)
    for(const [i,name,hit] of [[0,'Reef phantom',99],[1,'Coalback',100],[2,'Cloud rook',96]]){
      await press('target',i,`.aimpoint[data-i="${i}"]`)
      assert.equal((await p.locator('.lockon').innerText()).trim(),`Target ${'ABC'[i]} · ${name}`)
      assert.equal(await p.locator('.order.strike b').innerText(),hit+'%')
    }
    await press('aim')
    await press('anchor')
    const frost=await measure(p,()=>press('element',1))
    assert.ok(await p.evaluate(()=>g.battle.anchor[1]))
    await press('endTurn')
    await press('teaPicker')
    await press('confirmTea',1)
    await press('tea',1)
    const chain=await measure(p,()=>press('skill'))
    assert.deepEqual(await p.evaluate(()=>g.battle.foes.map(v=>v.hp)),[11,19,8])
    assert.equal(await p.evaluate(()=>g.draws),29)
    const crush=await measure(p,()=>press('endTurn'))
    assert.equal(await p.evaluate(()=>g.draws),30)
    assert.equal(await p.evaluate(()=>g.turn),2)
    assert.ok(await p.evaluate(()=>Fleet.available()))
    results.push({frost,chain,crush})
  }
  const metrics={browser:browser.browserType().name(),width,height,renderer:await gpu(p),
    coldMs:Math.round(cold),...await p.evaluate(()=>Fleet.stats()),repeat}
  for(const key of ['frost','chain','crush']){
    const series=results.map(r=>r[key])
    const frames=series.flatMap(t=>t.intervals)
    const median=name=>percentile(series.map(t=>t[name]),.5)
    metrics[key]={input:median('first'),inputP95:percentile(series.map(t=>t.first),.95),contact:median('hit'),unlock:median('finish'),
      frameP50:percentile(frames,.5),frameP95:percentile(frames,.95),over33ms:frames.filter(f=>f>33.34).length,intervals:frames.length}
  }
  console.log(JSON.stringify(metrics))
  await close()
  return {metrics,results}
}

async function recovery(browser,failure){
  const {p,press,load,close}=await open(browser,320,568)
  if(failure==='absent')await p.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(name,...args){
      return name==='webgl2'?null:get.call(this,name,...args)
    }
  })
  await p.goto(url)
  await load()
  if(failure==='loss'){
    await p.evaluate(()=>{
      const ext=document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context')
      if(!ext)throw Error('Missing context loss extension')
      move('aim')
      requestAnimationFrame(()=>ext.loseContext())
    })
    await p.waitForFunction(()=>!busy)
    assert.equal(await p.evaluate(()=>g.draws),27)
  }
  if(failure==='menu'){
    for(const mode of [1,0,2]){
      await press('menu');await press('graphics');await press('viewMode',mode)
      assert.equal(await p.evaluate(()=>Fleet.mode()),['lit','light','flat'][mode])
      assert.equal(await p.evaluate(()=>pack(g)),fixture.toString())
    }
  }
  assert.equal(await p.evaluate(()=>Fleet.available()),false)
  assert.ok(await p.locator('[data-unit]').first().isVisible())
  await press('strike')
  const before=await p.evaluate(()=>pack(g))
  await p.reload()
  await press('resume')
  assert.equal(await p.evaluate(()=>pack(g)),before)
  await press('endTurn')
  assert.equal(await p.evaluate(()=>g.turn),1)
  await close()
  console.log(browser.browserType().name(),failure,'fallback, reload and handoff passed')
}

async function main(){
  for(const type of [chromium,webkit]){
    const browser=await type.launch(type===chromium?{args:metal}:{})
    try{
      for(const size of [[1440,900],[320,568],[390,844]])await rocket(browser,...size,Number(process.env.REPEATS||1))
      for(const mode of ['absent','loss','menu'])await recovery(browser,mode)
    }finally{await browser.close()}
  }
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})
module.exports={open,rocket,gpu,metal,url,percentile}
