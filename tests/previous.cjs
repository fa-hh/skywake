'use strict'
// Replay the archived review saves against the exact pre-class HTML. This
// optional check needs a Git checkout containing the baseline commit.
const {execFileSync}=require('node:child_process')
const {readFileSync}=require('node:fs')
const {createHash}=require('node:crypto')
const assert=require('node:assert/strict')
const {decide}=require('./route.cjs')
const {rules}=require('../scripts/build.cjs')
const base=execFileSync('git',['show','9c39ac69398ec6750b9a878542878826015cd74c:Skywake-5.html'],{
 cwd:__dirname,encoding:'utf8',maxBuffer:2**21
})
assert.equal(createHash('sha256').update(base).digest('hex'),
 '69cd4d66d6d2950244886de78a5442d87da927e82d7b42aaf243025263aa9e41')
const load=js=>new Function('matchMedia',js+'\nreturn {unpack,action,pack}')(()=>({matches:true,addEventListener(){}}))
const old=load(base.split('<script>')[1].split('var Fleet=')[0]),now=load(rules())
for(const name of ['lantern-pier','rocket-garden','storm-rod','hold-midturn']){
 const text=readFileSync(__dirname+'/fixtures/'+name+'.json','utf8')
 const a=old.unpack(text),b=now.unpack(text)
 assert.deepEqual(a,b)
 let actions=0
 while(a.phase!=='end'){
  const input=decide(a)
  old.action(a,input)
  now.action(b,input)
  assert.deepEqual(a,b)
  assert.equal(old.pack(a),now.pack(b))
  assert.ok(++actions<400)
 }
 console.log(name,actions,'matching actions through ending',a.result)
}
