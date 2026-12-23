'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

// Compare the distributable HTMLs with one decision policy and identical seeds.
const pins=process.argv.slice(2)
assert.equal(pins.length,2,'pass the two trusted Skywake 7.3.3 and 7.4.0 HTML files')
pins.push(path.join(__dirname,'..','Skywake-7.html'))
const { choose } = require('./roles-matrix.cjs')
const labels=['7.3.3','7.4.0','candidate']
const crews={
  matched:[4,3,6,7],nixYva:[2,5],brinOrrisUna:[0,1,7]
}
const seeds=Array.from({length:96},(_,i)=>(Math.imul(i+1,0x9e3779b9)^0x179804)>>>0)

function game(file,index){
  const html=fs.readFileSync(file,'utf8')
  if(index<2)assert.ok(html.includes('const buildVersion="'+labels[index]+'"'))
  const rules=html.split('<script>')[1].split('var Fleet=')[0]
  return new Function(rules+
    '\nreturn {action,cap,pack,unpack,tempoVoyage,rolesVoyage:typeof rolesVoyage==="function"?rolesVoyage:null,'+
    'lootVoyage:typeof lootVoyage==="function"?lootVoyage:null,slot}')()
}

function play(g,edition,seed,crew,route){
  const create=g.lootVoyage||g.rolesVoyage||g.tempoVoyage
  const s=create([0,3,0,seed,...crews[crew]],1)
  assert.equal(JSON.parse(g.pack(s)).version,13+labels.indexOf(edition))
  const details=[],turns=new Set()
  let first=[]
  while(s.phase!=='end'){
    const cmd=choose(s,'tactical',route)
    if(cmd[0]==='collect'){
      const {id}=s.loot[0]
      const wearing=s.party.flatMap((h,i)=>h.gear[g.slot(id)]===id?[i]:[])
      if(!details.length)first=s.loot.map(x=>x.id)
      const saved=g.pack(s),loaded=g.unpack(saved)
      assert.equal(saved,g.pack(loaded))
      assert.deepEqual(loaded.loot,s.loot)
      const equipped=cmd[1]<s.party.length
      const usefulCopy=equipped&&wearing.some(i=>i!==cmd[1])
      if(edition==='candidate'&&crew==='matched'&&route==='011'&&s.wins<=2&&details.some(d=>d.id===id)){
        assert.ok(usefulCopy&&!wearing.includes(cmd[1]),'a repeated early offer should outfit a second hero')
        g.action(loaded,cmd)
        const after=g.unpack(g.pack(loaded))
        for(const i of [...wearing,cmd[1]])assert.equal(after.party[i].gear[g.slot(id)],id)
      }
      details.push({id,fight:s.wins,equipped,usefulCopy})
    }
    if(['strike','skill','element','guard','center'].includes(cmd[0]))turns.add(s.number)
    g.action(s,cmd)
    assert.ok(s.actions.length<650)
  }
  const ids=details.map(x=>x.id),early=details.filter(x=>x.fight<=2)
  const earlyUnique=new Set(early.map(x=>x.id)).size,unique=new Set(ids).size
  return {edition,seed,crew,route,first,details,result:s.result,turns:turns.size,
    hp:s.party.reduce((n,h)=>n+h.hp,0)/s.party.reduce((n,h)=>n+g.cap(s,h),0)*100,
    drops:ids.length,repeats:ids.length-unique,unique,
    earlyDrops:early.length,earlyRepeats:early.length-earlyUnique,earlyUnique,
    earlyEquips:early.filter(x=>x.equipped).length,earlyUsefulCopies:early.filter(x=>x.usefulCopy).length}
}

function summary(rows){
  const sum=k=>rows.reduce((n,row)=>n+row[k],0)
  return {runs:rows.length,wins:rows.filter(r=>r.result==='won').length,
    openers:new Set(rows.map(r=>r.first.join(','))).size,
    earlyOrders:new Set(rows.map(r=>r.details.filter(x=>x.fight<=2).map(x=>x.id).join(','))).size,
    fullOrders:new Set(rows.map(r=>r.details.map(x=>x.id).join(','))).size,
    earlyDrops:sum('earlyDrops'),earlyRepeats:sum('earlyRepeats'),
    earlyUnique:sum('earlyUnique')/rows.length,earlyEquips:sum('earlyEquips'),earlyUsefulCopies:sum('earlyUsefulCopies'),
    drops:sum('drops'),repeats:sum('repeats'),unique:sum('unique')/rows.length,
    turns:sum('turns')/rows.length,hp:sum('hp')/rows.length}
}

const matched=[['matched','011']]
const extra=[['matched','000'],['nixYva','100'],['brinOrrisUna','011']]
const scenarios=process.env.MORE_CREWS==='1'?[...matched,...extra]:matched
const all=pins.map((file,i)=>{
  const g=game(file,i),edition=labels[i]
  return scenarios.flatMap(([crew,route])=>{
    const rows=seeds.map(seed=>play(g,edition,seed,crew,route))
    assert.ok(rows.every(r=>r.result==='won'))
    console.log(JSON.stringify({edition,crew,route,...summary(rows)}))
    return rows
  })
})
const pairCount=(a,b,start=0,end=Infinity)=>a.filter((row,i)=>{
  const offers=r=>r.details.filter(d=>d.fight>=start&&d.fight<=end).map(d=>d.id).join(',')
  return offers(row)===offers(b[i])
}).length
const [old,base,current]=all
const same={baselineExactOrders:pairCount(old,base),
  candidateExactOpeners:pairCount(base,current,1,1),
  candidateExactLater:pairCount(base,current,3)}
console.log(JSON.stringify(same))
for(const n of Object.values(same))assert.equal(n,base.length)
for(let start=0;start<base.length;start+=seeds.length){
  const count=group=>summary(group.slice(start,start+seeds.length)).earlyRepeats
  assert.ok(count(current)>0&&count(current)<count(base))
}
const original=current.slice(0,seeds.length)
assert.equal(summary(original).earlyEquips,summary(original).earlyDrops)
assert.ok(original.every((r,i)=>r.earlyRepeats<=base[i].earlyRepeats))
if(process.env.RESULTS)fs.writeFileSync(process.env.RESULTS,all.flat().map(r=>JSON.stringify(r)).join('\n')+'\n')
