'use strict'
// Use either the previous release in Git or a supplied 7.0 HTML. Play on
// identical visible states, with and without the first weights opt-in.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const {output}=require('../scripts/build.cjs')
const {order}=require('./voyage-seven-matrix.cjs')
const prior=process.env.PREVIOUS_HTML?fs.readFileSync(process.env.PREVIOUS_HTML,'utf8'):
 execFileSync('git',['show','857b7be8611a:Skywake-7.html'],{encoding:'utf8',maxBuffer:2**21})
const api=(html,extras='')=>new Function(html.split('<script>')[1].split('var Fleet=')[0]+
 `;return {action,pack,unpack,voyageSeven${extras}}`)()
const previous=api(prior),next=api(fs.readFileSync(output,'utf8'),',turnPreview,canPlanTurn,weightedOrders')
let voyages=0,commands=0,forecasts=0,weighted=0,handoffs=0
for(const pace of [0,1])for(const local of [0,1])for(const ids of [[0,1],[2,5,7],[4,5,6,7]])for(const route of ['000','111']){
 const old=previous.voyageSeven([0,3,local,13,...ids],pace)
 const manual=next.unpack(previous.pack(old))
 let opted=next.unpack(previous.pack(old))
 const check=()=>{
  assert.deepEqual(manual,old)
  assert.equal(next.pack(manual),previous.pack(old))
  if(opted.turnPlanRules){
   const {turnPlanRules,turnWeights,actions,focusLog,...rest}=opted
   assert.equal(turnPlanRules,1)
   assert.equal(JSON.parse(next.pack(opted)).version,12)
   // Focus receipts store a one-based command index. Translate it into
   // the manual log when dropping the extra settings commands.
   const command=([op])=>op!=='turnWeights'
   const receipts=focusLog.map(row=>({...row,step:actions.slice(0,row.step).filter(command).length}))
   assert.deepEqual({...rest,actions:actions.filter(command),focusLog:receipts},manual)
  }
 }
 check()
 while(old.phase!=='end'){
  if(next.canPlanTurn(manual)){
   if(!opted.turnWeights?.[opted.turn]){
    next.action(opted,['turnWeights',[65,20,10,15,5,2]])
    weighted++
    assert.throws(()=>previous.unpack(next.pack(opted)))
   }
   for(const [i,e] of manual.battle.foes.entries())if(e.hp>0){
    const view=next.turnPreview(manual,i)
    assert.ok(view)
    assert.deepEqual(view,next.turnPreview(opted,i))
    assert.ok(next.weightedOrders(opted,i))
    forecasts++
   }
   check()
  }
  const cmd=order(old,'counter',route)
  previous.action(old,cmd)
  next.action(manual,cmd)
  next.action(opted,cmd)
  if(cmd[0]==='ready')handoffs++
  if(++commands%11===0)opted=next.unpack(next.pack(opted))
  check()
 }
 assert.equal(old.result,'won')
 assert.deepEqual(next.unpack(next.pack(opted)),opted)
 voyages++
}
console.log({voyages,commands,handoffs,forecasts,weighted})
