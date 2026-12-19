'use strict'
// Replay the same commands against the archived offline files. This optional
// check needs a Git checkout containing the referenced commits.
const {execFileSync}=require('node:child_process')
const {readFileSync}=require('node:fs')
const {createHash}=require('node:crypto')
const assert=require('node:assert/strict')
const {decide}=require('./route.cjs')
const {rules}=require('../scripts/build.cjs')
const load=js=>new Function('matchMedia',js+'\nreturn {unpack,action,pack}')(()=>({matches:true,addEventListener(){}}))
const now=load(rules())
const classic=['lantern-pier','rocket-garden','storm-rod','hold-midturn']
function compare(sha,hash,fixtures){
 const base=execFileSync('git',['show',sha+':Skywake-5.html'],{
  cwd:__dirname,encoding:'utf8',maxBuffer:2**21
 })
 assert.equal(createHash('sha256').update(base).digest('hex'),hash)
 const old=load(base.split('<script>')[1].split('var Fleet=')[0])
 for(const name of fixtures){
  const text=readFileSync(__dirname+'/fixtures/'+name+'.json','utf8')
  const a=old.unpack(text),b=now.unpack(text)
  assert.deepEqual(a,b)
  assert.equal(now.pack(b),text)
  let actions=0
  while(a.phase!=='end'){
   const input=a.phase==='room'&&a.room.choice===1&&!a.room.result?['roomResolve',0]:decide(a)
   old.action(a,input)
   now.action(b,input)
   assert.deepEqual(a,b)
   assert.equal(old.pack(a),now.pack(b))
   assert.ok(++actions<400)
  }
  console.log(sha.slice(0,12),name,actions,'matching actions through ending',a.result)
 }
}
compare('9c39ac69398ec6750b9a878542878826015cd74c',
 '69cd4d66d6d2950244886de78a5442d87da927e82d7b42aaf243025263aa9e41',classic)
compare('3309ec2c0d286d917f8132442100d06f247945d3',
 'ef3ea05e06b6909ab500841c7a2af66e74ff32cd9da7fbd96887bc85dacbe695',
 [...classic,'static','overload','bell-toll','wire-cutters'])

// A trade is an inventory command. It must not upgrade the voyage's rules.
const traded='b826358c0b51328688fc1b68d75b8379e6345ebc'
const html=execFileSync('git',['show',traded+':Skywake-5.html'],{cwd:__dirname,encoding:'utf8',maxBuffer:2**21})
assert.equal(createHash('sha256').update(html).digest('hex'),
 'fb1f0974ca976c4d4a5513fbc5294f6d424b6de6bfb114b47219cb908a8af07f')
const prior=load(html.split('<script>')[1].split('var Fleet=')[0])
for(const name of ['overload','storm-rod']){
 const s=prior.unpack(readFileSync(__dirname+'/fixtures/'+name+'.json','utf8'))
 const pending=structuredClone(s.loot)
 let actions=0
 prior.action(s,['transfer',1])
 assert.deepEqual(s.loot,pending)
 const next=now.unpack(prior.pack(s))
 assert.deepEqual(next,s)
 while(s.phase!=='end'){
  const cmd=decide(s)
  prior.action(s,cmd)
  now.action(next,cmd)
  assert.deepEqual(s,next)
  assert.equal(prior.pack(s),now.pack(next))
  assert.ok(++actions<400)
 }
 console.log(traded.slice(0,12),name,'with a pending-drop trade',actions,'matching actions',s.result)
}

// Last pre-menagerie branch head. Include both independent rules selectors,
// pending loot and shopping, a spent artifact and the two cast showcases.
compare('e8802fb556dcfcedc7a8898c4eb2fc50afe5749c',
 '13c4fa45a7258aa5e8bfe8041f1c2f2a9aad7c31ee1b25ddbf9988ecfb33affc',
 ['combat-only-siphon','trap-pending','shop-purchased','artifact-spent','iron-wake','encore'])
