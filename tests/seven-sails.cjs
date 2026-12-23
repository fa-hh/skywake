'use strict'
// Replay real portable saves through the offline UI and compare each committed
// action against a separate deterministic run. No browser clock modifications.
const {chromium,webkit}=require('playwright')
const {metal,url,open,gpu}=require('./browser.cjs')
const {g:engine,order}=require('./voyage-seven-matrix.cjs')
const {voyageFixtures}=require('./voyage-seven-fixtures.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const media=process.env.MEDIA
const supplied=process.env.SAVES
const folder=process.env.RECORD?media:null
const brief=process.env.BRIEF
const saves=voyageFixtures()
const profiles=[[chromium,1376,733,'lit'],[webkit,320,568,'flat'],[webkit,390,844,'lit'],[chromium,1440,900,'flat']]
const decks=[[0,1],[2,5,7],[4,5,6,7],[1,3,6],[1,2,4,0],[7,2],[4,3],[6,0,3,5]]
function routes(){
 const runs=[]
 for(let i=0;i<8;i++){
  const route=i.toString(2).padStart(3,'0')
  const s=engine.voyageSeven([0,3,Math.floor(i/2)%2,13+i,...decks[i]],i%2)
  runs.push(['route-'+route,engine.pack(s),route])
 }
 return runs
}
const files=()=>Object.entries(saves).map(([name,value])=>{
 if(supplied)assert.equal(fs.readFileSync(path.join(supplied,name+'.json'),'utf8'),value)
 return [name,value,/beacon|salvages|wreck/.test(name)?'111':'000']
})
function snapshot(s){
 const f=s.battle
 return [engine.pack(s),s.phase,s.turn,s.draws,s.party.map(p=>[p.hp,p.focus,p.gear]),s.loot,s.bag,
  s.coins,s.tea,s.tonics,s.finale??null,s.routeLedger,f?.seats??null,f?.foes.map(v=>v.hp)??null,
  f?.line.map(v=>[v.intentId??'',v.cancel??false,v.seat??-1])??null]
}
async function play(browser,width,height,quality,[name,save,route]){
 const phone=width<600
 const tag=[browser.browserType().name(),width,quality,name].join('-')
 const mode=process.env.REDUCED?'reduce':'no-preference'
 const {p,press,close}=await open(browser,width,height,{deviceScaleFactor:phone&&!folder?3:1,reducedMotion:mode,
  ...(folder?{recordVideo:{dir:folder,size:{width,height}}}:{})})
 const v=p.video()
 p.setDefaultTimeout(16000)
 const s=engine.unpack(save)
 let steps=0,handoffs=0,reloads=0,gpuName,now=Date.now(),last
 const visited=new Set()
 const snap=async label=>{if(media)await p.screenshot({path:media+'/'+tag+'-'+label+'.png',scale:'css'})}
 const check=async()=>{
  const [actual,extra]=await p.evaluate(()=>{
   const f=g.battle
   return [[pack(g),g.phase,g.turn,g.draws,g.party.map(p=>[p.hp,p.focus,p.gear]),g.loot,g.bag,
    g.coins,g.tea,g.tonics,g.finale??null,g.routeLedger,f?.seats??null,f?.foes.map(v=>v.hp)??null,
    f?.line.map(v=>[v.intentId??'',v.cancel??false,v.seat??-1])??null],document.documentElement.scrollWidth-innerWidth]
  })
  assert.deepEqual(actual,snapshot(s))
  assert.ok(extra<=0,tag+' overflow '+extra+' '+s.phase)
  if(s.phase==='battle'&&!s.pass){
   if(!gpuName)gpuName=await gpu(p)
   assert.equal(await p.evaluate(()=>Fleet.available()),quality!=='flat')
  }
 }
 const reload=async()=>{
  await p.reload()
  await p.evaluate(m=>Fleet.quality(m),quality)
  await press('resume')
  await check()
  reloads++
 }
 const run=async command=>{
  const [op,n]=last=command
  if(op==='ready'){
   assert.equal(await p.locator('.curtain h1').innerText(),'Player '+(s.turn+1))
   handoffs++
  }
  if(op==='step'){
   await press('chooseStep')
   await press(null,null,'dialog [data-do=planStep][data-i="'+n+'"]')
  }
  if(op==='talent'&&n!=null)await press('talentPicker')
  if(op==='element'&&n!=null)await press('anchor')
  if(op==='artifactUse')await press('artifactPicker')
  if(op==='tea'){await press('teaPicker');await press('confirmTea',n)}
  if(op==='drink'){await press('heal');await press('confirmCare',12+n)}
  if(op==='collect')await press('recipient',n)
  if(op==='research')await press('study',n)
  if(['strike','skill','disrupt','center','snip','aim','guard','endTurn'].includes(op)){
   const desk='#orders [data-do="'+op+'"]'
   const short='[data-order="'+op+'"]:visible'
   if(phone&&await p.locator(short).count())await press(null,null,short)
   else{
    if(phone)await press('commands')
    await press(null,null,desk)
   }
  }else await press(op,n)
  engine.action(s,command)
  assert.ok(++steps<300)
  await check()
 }
 try{
  await p.goto(url)
  await p.evaluate(m=>Fleet.quality(m),quality)
  await press('saves');await press('import')
  await p.locator('#import').setInputFiles({name:name+'.json',mimeType:'application/json',buffer:Buffer.from(save)})
  await press('restore')
  await check()
  await snap('start')
  if(name==='center-empty-focus'||name==='disrupt-one-beat'){
   if(phone)await press('commands')
   await snap('orders')
   if(name==='center-empty-focus'){
    await run(['center'])
    assert.equal(engine.hero(s).focus,2)
    assert.equal(s.waiting.op,'center')
   }else{
    await run(['disrupt'])
    const rows=p.locator('.predictions [data-enemy-id=coilwyrm]')
    assert.match(await rows.nth(0).innerText(),/Cancelled/)
    assert.doesNotMatch(await rows.nth(1).innerText(),/Cancelled/)
    for(const key of ['center','skill'])assert.ok(await p.locator('#orders [data-do='+key+']').isDisabled())
    assert.equal(s.waiting,null)
   }
   await reload()
   if(name==='disrupt-one-beat')await run(['strike'])
   await run(['endTurn'])
  }
  while(s.phase!=='end'){
   const a=order(s,process.env.COACH||'counter',route)
   const op=a[0]
   if(op==='roomLeave')await snap('fork'+s.floor)
   await run(a)
   if(op==='roomLeave'){
    await reload()
    await snap('port'+s.floor)
   }
   if(op==='enter'&&s.floor===3){
    if(!s.finale.route)assert.equal(s.battle.shelter,s.finale.ward)
    await reload()
   }
   if(op==='collect'&&!visited.has(op))await reload()
   visited.add(op)
   if(brief&&steps>=Number(brief))break
  }
  if(s.phase==='end'){
   assert.equal(s.result,'won')
   assert.match(await p.locator('.ending h1').innerText(),s.finale.route?/beacon/i:/still wheel/i)
   await reload()
   await snap('end')
  }
  console.log(JSON.stringify({tag,steps,reloads,handoffs,route,mode,gpuName,draws:s.draws,result:s.result,elapsed:(Date.now()-now)/1000}))
 }catch(err){
  console.error(tag,steps,last,s.phase)
  await snap('failure')
  throw err
 }finally{
  await close()
  if(v){await v.saveAs(folder+'/'+tag+'.webm');await v.delete()}
 }
}
async function main(){
 if(media)fs.mkdirSync(media,{recursive:true})
 let entries=process.argv.includes('--routes')?routes():files()
 if(process.env.MATCH)entries=entries.filter(([name])=>new RegExp(process.env.MATCH).test(name))
 assert.ok(entries.length)
 for(const [index,[type,w,h,mode]] of profiles.entries()){
  if(process.env.PROFILES&&!process.env.PROFILES.split(',').includes(String(index)))continue
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{for(const entry of entries)await play(b,w,h,mode,entry)}finally{await b.close()}
 }
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})
