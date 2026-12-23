'use strict'
// Test the shipped files directly. Source verification runs separately.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {decide}=require('./route.cjs')
const {choose}=require('./voyage-six-matrix.cjs')
const {order}=require('./voyage-seven-matrix.cjs')
const files=dir=>fs.readdirSync(dir).filter(n=>n.endsWith('.json')).map(n=>[n,fs.readFileSync(path.join(dir,n),'utf8')])
const game=version=>new Function(fs.readFileSync(path.join(__dirname,'..','Skywake-'+version+'.html'),'utf8')
  .split('<script>')[1].split('var Fleet=')[0]+';return {action,unpack,pack'+(version===7?',voyageSeven,fairEnding':'')+'}')()
const old=game(6),app=game(7)
let steps=0,starts=0
for(const [name,save] of files(__dirname+'/fixtures')){
 const a=old.unpack(save),b=app.unpack(save)
 assert.deepEqual(a,b)
 starts++
 while(a.phase!=='end'){
  const cmd=a.phase==='room'&&!a.pass&&!a.room.result&&a.room.choice===1?['roomResolve',0]:
   a.encounterRules?choose(a,'basic',0):decide(a)
  app.action(b,cmd)
  old.action(a,cmd)
  assert.deepEqual(a,b,name)
  assert.equal(app.pack(b),old.pack(a),name)
  steps++
 }
}
console.log('Archived HTML matched complete state and save bytes for',starts,'voyages over',steps,'commands')
const cases=files(process.env.SAVES||__dirname+'/voyages')
assert.equal(cases.length,7)
let modern=0,passes=0,commands=0
const result=[0,0]
function complete(s,route,coach){
 let i=0
 while(s.phase!=='end'){
  const cmd=order(s,coach,route)
  if(cmd[0]==='ready')passes++
  app.action(s,cmd)
  if(cmd[0]==='roomLeave'||cmd[0]==='center'||cmd[0]==='disrupt'||i%17===2)assert.deepEqual(app.unpack(app.pack(s)),s)
  assert.ok(++i<340)
 }
 commands+=i
 modern++
 assert.equal(s.result,'won')
 const ending=s.finale.route
 result[ending]++
 assert.equal(app.fairEnding(s).title,ending?'A beacon of our own':'The still wheel')
 assert.deepEqual(app.unpack(app.pack(s)),s)
}
for(const [name,save] of cases){
 const s=app.unpack(save)
 assert.equal(app.pack(s),save)
 if(name.startsWith('disrupt')||name.startsWith('center')){
  app.action(s,[name.split('-')[0]])
  assert.deepEqual(app.unpack(app.pack(s)),s)
 }
 complete(s,/beacon|salvages|wreck/.test(name)?'111':'000','counter')
}
for(let n=0;n<8;n++)for(const band of [[0,1],[2,5,7],[4,5,6,7]])for(const pace of [0,1])for(const local of [0,1]){
 const s=app.voyageSeven([0,3,local,13,...band],pace)
 const route=n.toString(2).padStart(3,'0')
 complete(s,route,'counter')
 assert.equal(s.routeLedger.join('')+s.finale.route,route)
}
console.log({modern,passes,commands,result})
