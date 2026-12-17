'use strict'
// Replay the same commands against the archived offline files. This optional
// check needs a Git checkout containing both baseline commits.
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
   const input=decide(a)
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
