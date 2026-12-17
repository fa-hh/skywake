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

test('baseline and rule scripts match the archived 4.1 release',()=>{
  const base=readFileSync(path.join(__dirname,'../Skywake-4.1.html'))
  assert.equal(createHash('sha256').update(base).digest('hex'),
    '522f79e17b682c973c103d85b52377d6c8d900ddab7d5f2cf364d41ff1c3f2ed')
  // The only change allowed in the shared script prefix is removal of the
  // full-screen SVG noise filter and the path that referenced it.
  const reference=base.toString().split('\n').filter(line=>
    !line.includes('<filter id="grain"')&&!line.includes('filter="url(#grain)"'))
  assert.ok(reference.join('\n').includes(rules()))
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
