'use strict'
// A reference sheet drawn directly from the production joints and materials.
// Set CAST_BASE to a Git commit to compare the same view at a different revision.
const {chromium}=require('playwright')
const {metal}=require('./browser.cjs')
const {build}=require('esbuild')
const {execFileSync}=require('node:child_process')
const path=require('node:path')
const fs=require('node:fs')
const root=path.join(__dirname,'..')
const base=process.env.CAST_BASE
const media=process.env.MEDIA||'.'
async function main(){
 const old={name:'previous',setup(builder){
  builder.onLoad({filter:/src\/deck\/.*\.ts$/},({path:file})=>({
   contents:execFileSync('git',['show',base+':'+path.relative(root,file).split(path.sep).join('/')],{cwd:root}),loader:'ts'
  }))
 }}
 const {outputFiles}=await build({stdin:{resolveDir:root,contents:`
  import {Scene,OrthographicCamera,WebGLRenderer,DirectionalLight,HemisphereLight} from 'three'
  import {Workshop,V,deckPoint,tilt} from './src/deck/shop.ts'
  import {recruit} from './src/deck/crew.ts'
  import {hatch} from './src/deck/foes.ts'
  import {stance,hover} from './src/deck/motion.ts'
  const canvas=document.querySelector('canvas'),renderer=new WebGLRenderer({canvas,alpha:true,antialias:true})
  const scene=new Scene(),w=new Workshop(scene),l={w:1120,h:850}
  const camera=new OrthographicCamera(-560,560,425,-425,1,9000)
  camera.position.set(0,3400*Math.sin(tilt),3400*Math.cos(tilt))
  camera.lookAt(0,0,0)
  const key=new DirectionalLight(0xffedcc,2.24),rim=new DirectionalLight(0x9bdcff,2.17)
  key.position.set(-620,1370,790)
  rim.position.set(1,1,-1.7)
  scene.add(new HemisphereLight(0xeceaff,0x9284b4,1.68),key,rim)
  const names=['Brin','Orris','Nix','Pip','Kit','Yva','Tao','Una','Coalback','Cloud rook','Reef phantom']
  const titles=['Vanguard','Seer','Duelist','Artificer','Saboteur','Stormcaller','Tracker','Bard','Foreplates','Banking wings','Tidal fins']
  names.forEach((name,id)=>{
   const foe=id>=8
   const x=foe?(id-7.5)*1120/3:(id%4+.5)*280
   const y=foe?694:198+Math.floor(id/4)*270
   const pos=deckPoint([x,y],l)
   if(foe){
    const e=hatch(w,id-8,false)
    hover(e,pos,undefined,0,0,0,0)
    e.root.scale.setScalar(1.21)
   }else{
    const h=recruit(w,id)
    stance(h,pos,V(350,69,10),undefined,0,0,0,false,l.w)
    h.root.scale.setScalar(1.18)
   }
   const legend=document.createElement('div')
   legend.style.left=x+'px'
   legend.style.top=(foe?791:y+11)+'px'
   legend.innerHTML='<b>'+name+'</b><small>'+titles[id]+'</small>'
   document.querySelector('main').append(legend)
  })
  w.finish()
  w.sync()
  renderer.setSize(2240,1700,false)
  renderer.render(scene,camera)
 `},bundle:true,format:'iife',write:false,plugins:base?[old]:[]})
 const b=await chromium.launch({args:metal})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1160,height:950}})
  await p.setContent(`<style>
  body{margin:0;color:#ffdf9a;background:#081826;font:18px system-ui}
  header{padding:22px 35px 12px;font:700 29px Georgia;letter-spacing:1px}
  span{float:right;font:600 14px system-ui;letter-spacing:3px;color:#75efdc}
  main{position:relative;margin:8px 20px;height:850px;border-radius:20px;overflow:hidden;
   background:linear-gradient(to bottom,#0a1a2c,#245268 31.7%,#0a1a2c 31.8%,#234d62 63.5%,#1f1629 63.6%,#4a2d49)}
  div{width:260px;position:absolute;transform:translateX(-50%);text-align:center}
  b{font:700 22px Georgia}small{display:block;color:#dbf4fc;font-size:14px;letter-spacing:2px;text-transform:uppercase}
  canvas{width:1120px;height:850px}
  .mono canvas{filter:grayscale(1)}.mono div,.mono span{visibility:hidden}.mono main{background:#374451}
  </style><header><span>THE DRIFTING ISLES &nbsp; / &nbsp; CREW &amp; FOES</span>Skywake &nbsp; ✦ &nbsp; 5</header><main><canvas></canvas></main>`)
  await p.addScriptTag({content:outputFiles[0].text})
  if(await p.locator('main div').count()!==11)throw Error('Missing actors')
  fs.mkdirSync(media,{recursive:true})
  if(!base)await p.screenshot({path:path.join(media,'cast.png')})
  await p.evaluate(()=>document.body.classList.add('mono'))
  await p.screenshot({path:path.join(media,base?'before-gray.png':'after-gray.png')})
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
