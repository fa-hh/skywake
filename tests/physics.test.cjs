'use strict'
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const { readFileSync } = require('node:fs')
const path = require('node:path')
const { buildSync } = require('esbuild')
const { rules } = require('../scripts/build.cjs')
const { outputFiles } = buildSync({
  stdin:{contents:"export * from './src/deck/physics.ts'; export {Vector3} from 'three'",
    resolveDir:path.join(__dirname,'..')},
  write:false,bundle:true,platform:'node',format:'cjs'
})
const { Vector3, flight, sweep, fragment } = new Function('module','require',
  outputFiles[0].text+'\nreturn module.exports')({exports:{}},require)

test('archived engine, RNG and previous action histories remain compatible',()=>{
  const base=readFileSync(path.join(__dirname,'../Skywake-4.1.html'))
  assert.equal(createHash('sha256').update(base).digest('hex'),
    '522f79e17b682c973c103d85b52377d6c8d900ddab7d5f2cf364d41ff1c3f2ed')
  const reference=base.toString().split('<script>')[1].split('const labels=')[0]
  assert.ok(reference.includes(readFileSync(path.join(__dirname,'../src/tactics.js'),'utf8')))
  const load=code=>new Function('matchMedia',code+'\nreturn {expedition,action,unpack,pack,rng}')(
    ()=>({matches:true,addEventListener(){}}))
  const old=load(reference),current=load(rules())
  assert.equal(old.rng.toString(),current.rng.toString())
  const {decide}=require('./route.cjs')
  for(const pace of [0,1])for(const local of [0,1])for(const seed of [13,41,97]){
    const config=[0,3,local,seed,0,1,2,3]
    const before=old.expedition(config,pace),after=current.unpack(old.pack(before))
    while(before.phase!=='end'){
      const input=before.phase==='battle'&&!before.waiting&&!before.pass&&
        before.turn===0&&!before.battle.side&&!before.used&&!before.battle.seats.includes(3)
        ?['step',3]:decide(before)
      old.action(before,input)
      current.action(after,input)
      assert.deepEqual(after,before)
      assert.equal(current.pack(after),old.pack(before))
      assert.ok(before.actions.length<350)
    }
    assert.deepEqual(current.unpack(old.pack(before)),before)
  }
})

test('a swept strike detects the front surface even if a frame skips the target',()=>{
  const a=new Vector3(-150,0,0),b=new Vector3(150,0,0),center=new Vector3()
  assert.equal(sweep(a,b,center,32).x,-32)
  assert.equal(sweep(a,b,new Vector3(0,40,0),32),undefined)
  assert.deepEqual(sweep(center,b,center,32),center)
})

test('parabolic shots meet the three-dimensional impact sphere at the cue',()=>{
  for(const height of [13,26,48,62,95]){
    const center=new Vector3(55,69,-300)
    const source=new Vector3(-205,110,210)
    for(const step of [1,6,16,30,60]){
      let last=source
      for(let i=1;i<=step;i++){
        const point=flight(source,center,height,32,i/step)
        const contact=sweep(last,point,center,32)
        if(i===step)assert.ok(contact && Math.abs(contact.distanceTo(center)-32)<1e-6)
        else assert.equal(contact,undefined)
        last=point
      }
    }
  }
})

test('fragments collide, lose energy and settle without passing below the floor',()=>{
  const origin=new Vector3(0,72,0),velocity=new Vector3(78,-111,89)
  const heights=Array.from({length:501},(_,n)=>fragment(origin,velocity,n/500).y)
  assert.ok(heights.every(h=>h>=2-1e-7))
  const peaks=heights.filter((h,i)=>h>heights[i-1]&&h>heights[i+1])
  assert.ok(peaks.length>=2&&peaks[1]<peaks[0]&&peaks[0]<origin.y)
  assert.equal(heights.at(-1),2)
})
