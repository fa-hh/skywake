'use strict'
// One fixed crew, decision policy and route. Vary only the seed.
const assert=require('node:assert/strict')
const {g,choose}=require('./roles-matrix.cjs')
const {rules}=require('../scripts/build.cjs')
const names=new Function(rules()+';return gear.slice(0,9).map(item=>item.name)')()
const drops=names.map(()=>0),runs=new Set(),openers=new Map()
let attempts=0,duplicates=0,repeated=0
for(let i=0;i<96;i++){
 const seed=(Math.imul(i+1,0x9e3779b9)^0x179804)>>>0
 const s=g.rolesVoyage([0,3,0,seed,4,3,6,7],1)
 const offered=[],first=[]
 while(s.phase!=='end'){
  assert.ok(s.actions.length<650)
  const command=choose(s,'tactical','011')
  if(command[0]==='collect'){
   const item=s.loot[0].id
   if(!offered.length)first.push(...s.loot.map(l=>l.id))
   if(offered.includes(item))duplicates++
   offered.push(item)
   drops[item]++
   attempts++
   const save=g.pack(s)
   assert.deepEqual(g.unpack(save).loot,s.loot)
  }
  g.action(s,command)
 }
 const show=seq=>seq.map(id=>names[id]).join(' / ')
 if(i<3)console.log(seed,show(offered))
 const key=show(first)
 openers.set(key,(openers.get(key)||0)+1)
 runs.add(show(offered))
 if(new Set(offered).size<offered.length)repeated++
}
assert.ok(runs.size>1&&openers.size>1)
console.log(JSON.stringify({runs:96,distinctOrders:runs.size,distinctOpeners:openers.size,mostFrequent:[...openers].sort((a,b)=>b[1]-a[1])[0],attempts,duplicates,repeated,drops:Object.fromEntries(names.map((name,i)=>[name,drops[i]]))}))
