'use strict'

// Real-time browser campaign. Drive visible controls and compare the serialized
// result of every command to a separate headless run on the same seed. Use
// legacy:true for the published 4.1 engine and a format 5 import.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const { chromium, webkit }=require('playwright')
const { open, gpu, url, metal }=require('./browser.cjs')
const { decide }=require('./route.cjs')
const source=fs.readFileSync(path.join(__dirname,'../Skywake-4.1.html'),'utf8')
const legacy=source.split('<script>')[1].split('const labels=')[0]
const {rules}=require('../scripts/build.cjs')

async function campaign(browser,scenario){
  const {width,height,config,pace,quality}=scenario
  const entry=scenario.six?'voyageSix':'expedition'
  const {expedition,action,pack}=new Function('matchMedia',(scenario.legacy?legacy:rules())+
    '\nreturn {expedition:'+entry+',action,pack}')(()=>({matches:true,addEventListener(){}}))
  const {p,press,close}=await open(browser,width,height,scenario.motion==='reduced'?{reducedMotion:'reduce'}:{})
  const expected=expedition(config,pace)
  const began=Date.now()
  await p.goto(url)
  await p.evaluate(({config,pace,quality,save,six})=>{
    Fleet.quality(quality)
    start(save?unpack(save):(six?voyageSix:expedition)(config,pace))
  },{...scenario,save:scenario.legacy?pack(expected):null})
  let handoffs=0,battles=0,steps=0,renderer,commands=0
  const reach=async(op,i)=>{commands++;await press(op,i)}
  while(expected.phase!=='end'){
    const a=decide(expected)
    if(scenario.six&&a[0]==='roomLeave')a.push(scenario.route??0)
    const [op,i]=a
    const battle=expected.phase==='battle' && !expected.pass
    if(battle){
      if(!renderer)renderer=await gpu(p)
      assert.equal(await p.evaluate(()=>Fleet.available()),quality!=='flat')
    }
    try{
      if(op==='ready'){
        assert.equal(await p.locator('.curtain h1').innerText(),'Player '+(expected.turn+1))
        handoffs++
      }
      if(op==='move'){
        await reach('hex',i)
        await reach('go')
      }else if(op==='drink'||op==='care'){
        if(op==='drink')await reach('heal')
        else await reach('chooseCare',Math.floor(i/4))
        await reach('confirmCare',op==='drink'?12+i:i)
        await reach(op,i)
      }else{
        if(op==='collect')await reach('recipient',i)
        if(op==='research')await reach('study',i)
        await reach(op,i)
      }
      action(expected,a)
      const actual=await p.evaluate(()=>[pack(g),g.draws,g.phase,g.turn,g.party.map(x=>[x.hp,x.focus]),g.battle?.foes.map(f=>f.hp)??[]])
      assert.deepEqual(actual,[pack(expected),expected.draws,expected.phase,expected.turn,expected.party.map(x=>[x.hp,x.focus]),expected.battle?.foes.map(f=>f.hp)??[]])
      if(battle&&expected.phase!=='battle')battles++
      assert.ok(++steps<350)
    }catch(error){
      console.error(JSON.stringify({scenario,steps,a,phase:expected.phase}))
      throw error
    }
  }
  assert.equal(expected.result,'won')
  assert.ok(await p.locator('.ending').isVisible())
  await close()
  console.log(JSON.stringify({...scenario,renderer,steps,battles,handoffs,commands,draws:expected.draws,
    result:expected.result,elapsed:Math.round((Date.now()-began)/100)/10}))
}

async function main(){
  const cfg=[]
  if(process.argv[2]==='--matrix'){
    for(const mode of [0,1,2,3])for(const story of mode===3?[0]:[0,1,2]){
      const group=mode===3?2:(story+mode)%3, local=(story+mode)%2
      const party=[[4,5],[0,2,7],[4,5,6,7]][group]
      for(const pace of [0,1]){
        const [width,height]=pace===local?[1440,900]:group===2?[390,844]:[320,568]
        cfg.push({width,height,config:[story,mode,local,13,...party],pace,
          quality:'lit',browser:(story+pace)%2?'webkit':'chromium'})
      }
    }
  }else cfg.push(...process.argv.slice(2).map(s=>JSON.parse(s)))
  if(!cfg.length)cfg.push({width:320,height:568,config:[0,3,1,13,4,5,6,7],pace:1,quality:'lit'})
  for(const entry of cfg){
    const type=entry.browser==='webkit'?webkit:chromium
    const browser=await type.launch(type===chromium?{args:metal}:{})
    try{await campaign(browser,entry)}finally{await browser.close()}
  }
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})
