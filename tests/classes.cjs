'use strict'
// Use the visible recruitment, gear, loot, battle and roll controls offline.
// The odds matrix starts each trial with a fresh, legal opening encounter.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {metal,url,open,gpu}=require('./browser.cjs')
const ratings=[
 [82,79,82],[90,94,92],[86,76,84],[84,85,84],
 [88,81,88],[80,87,78],[96,89,98],[89,86,91]
]
const newRatings=[
 [77,76,77],[82,81,84],[76,73,74],[77,78,77],
 [79,78,79],[77,80,75],[86,77,88],[80,77,82]
]
async function run(b,width,height){
 const phone=width<600
 const {p,press,load,close}=await open(b,width,height,{deviceScaleFactor:phone?3:1,reducedMotion:'reduce'})
 const key=op=>press(null,null,'[data-order='+op+']')
 const saved=()=>p.evaluate(()=>pack(g))
 const fit=async()=>{
  const overflow=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll(
   'dialog[open],.match,.locker,.rosterTable,.crewSheet,.slotCard,.member,.calling,.attacks,.classNotes,.odds'
  )].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth]))
  assert.deepEqual(overflow,[])
 }
 await p.goto(url)
 await press('fair')
 await press('recruit')
 await fit()
 const cards=await p.locator('.member .attacks').evaluateAll(nodes=>nodes.map(e=>[...e.querySelectorAll('strong')].map(v=>parseInt(v.textContent))))
 assert.deepEqual(cards,newRatings)
 await press('compareCrew')
 await fit()
 assert.equal(await p.locator('.rosterTable tbody tr').count(),8)
 assert.equal(await p.locator('.rosterTable .picked').count(),4)
 assert.ok(await p.locator('dialog').evaluate(e=>e.scrollHeight<=e.clientHeight+1))
 await p.keyboard.press('Escape')
 await press('crew',7)
 await press('crew',2)
 await press('sail')
 assert.deepEqual(await p.evaluate(()=>[JSON.parse(pack(g)).version,g.party.map(v=>v.id)]),[15,[4,5,6,2]])
 await press('enter',0)
 await load('static')
 await press(null,null,'header [data-do=pack]')
 await fit()
 const sheet=p.locator('.crewSheet')
 assert.ok((await sheet.innerText()).includes('Needs Stormwire'))
 assert.deepEqual(await sheet.locator('[data-stat=strikeHit] td').allTextContents(),['80%','+8 pp','88%'])
 assert.ok((await sheet.locator('.liveRatings').innerText()).includes('85%'))
 await press('owner',2)
 assert.equal(await sheet.locator('[data-stat=armor] td').last().innerText(),'2')
 assert.ok((await sheet.innerText()).includes('Bulwark'))
 await press('close')
 if(phone)await key('aim')
 else await press('aim')
 assert.equal(await p.locator('.order.strike b').innerText(),'100%')
 const mid=await saved()
 await p.reload()
 await press('resume')
 assert.equal(await saved(),mid)
 if(phone)await key('strike')
 else await press('strike')
 assert.deepEqual(await p.evaluate(()=>[g.dice[0].value,g.dice[0].chance,g.waiting.dmg]),[14,100,13])
 await load('overload')
 const untouched=await saved()
 for(const n of [3,0,1,2,0]){
  await press('recipient',n)
  assert.equal(await saved(),untouched)
  await fit()
 }
 const card=p.locator('.match')
 assert.ok((await card.innerText()).includes('Equipping activates +6'))
 assert.deepEqual(await card.locator('[data-stat=skill] td').allTextContents(),['11','14','+3'])
 assert.deepEqual(await card.locator('[data-stat=elementHit] td').allTextContents(),['90%','78%','−12 pp'])
 const equip=p.locator('dialog [data-do=collect].gold')
 assert.ok(await equip.evaluate(el=>{
  const r=el.getBoundingClientRect()
  return r.bottom<=innerHeight&&r.height>=44&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
 }))
 await press('collect',0)
 await p.reload()
 await press('resume')
 assert.deepEqual(await p.evaluate(()=>[g.party[0].gear,g.loot.length,g.bag.filter(v=>v===1).length]),[[2,null,8],0,1])
 await press(null,null,'header [data-do=pack]')
 await press('owner',0)
 await press('inspect',await p.evaluate(()=>g.bag.indexOf(1)))
 await fit()
 assert.ok((await card.innerText()).includes('Equipping disables the +6'))
 assert.deepEqual(await card.locator('[data-stat=elementHit] td').allTextContents(),['78%','90%','+12 pp'])
 await press('swap',await p.evaluate(()=>4*g.bag.indexOf(1)))
 assert.equal(await p.evaluate(()=>g.party[0].gear[0]),1)
 await press('close')
 console.log(width,'recruitment, comparison, research, restore, equip and reverse swap passed')
 let trials=0
 for(let id=0;id<8;id++)for(const [slot,op] of ['strike','skill','element'].entries()){
  for(const [seed,value] of [[140,1],[58,100]]){
   await p.evaluate(({id,seed})=>{
    const s=expedition([0,3,0,seed,id,(id+1)%8,(id+2)%8,(id+3)%8],1)
    action(s,['enter',0])
    start(s)
   },{id,seed})
   await press(null,null,'.aimpoint[data-i="1"]')
   const chance=ratings[id][slot]-6
   const cmd=p.locator('.order.'+op)
   assert.equal(await cmd.locator('b').innerText(),chance+'%')
   if(phone)assert.ok((await p.locator('.odds').innerText()).includes(['Strike','Class','Gear'][slot]+' '+chance+'%'))
   const frost=op==='element'&&[1,6,7].includes(id)
   const name=frost?'anchor':op
   if(phone)await key(name)
   else await press(name)
   if(frost)await press('element',0)
   assert.deepEqual(await p.evaluate(()=>[g.dice[0].value,g.dice[0].chance,g.dice[0].ok,g.waiting.ok]),[value,chance,value<=chance,value<=chance])
   assert.equal(await p.locator('.readout b').first().innerText(),value+'/'+chance)
   trials++
  }
 }
 console.log(b.browserType().name(),width,await gpu(p),trials,'button odds and displayed rolls passed')
 await close()
}
;(async()=>{
 for(const [type,w,h] of [[chromium,1440,900],[webkit,390,844],[webkit,320,568]]){
  const b=await type.launch(type===chromium?{args:metal}:{})
  try{await run(b,w,h)}finally{await b.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1})
