'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
const path=require('node:path')
const {outputFiles}=buildSync({
  stdin:{contents:[
    "export {Scene,Box3} from 'three'",
    "export {Workshop,V,deckPoint,tilt,toHUD} from './src/deck/shop.ts'",
    "export {playable} from './src/deck/cues.ts'",
    "export * as character from './src/deck/character.ts'",
    "export {course} from './src/deck/path.ts'",
    "export {stance,hover,spring,hitWeight} from './src/deck/motion.ts'",
    "export {recruit} from './src/deck/crew.ts'",
    "export {forge,perform} from './src/deck/tempest.ts'",
    "export {poseTime,duration} from './src/deck/phrasing.ts'",
    "export {hatch} from './src/deck/foes.ts'"
  ].join('\n'),resolveDir:path.join(__dirname,'..')},
  write:false,bundle:true,platform:'node',format:'cjs'
})
const {playable,character,Scene,Box3,Workshop,V,deckPoint,tilt,toHUD,course,stance,hover,spring,hitWeight,recruit,hatch,forge,perform,poseTime,duration}=
  new Function('module','require',outputFiles[0].text+'\nreturn module.exports')({exports:{}},require)

const {rules}=require('../scripts/build.cjs')
const formation=require('node:fs').readFileSync(path.join(__dirname,'../src/formation.js'),'utf8')
const plans=new Function(rules()+'\n'+formation+'\nreturn deckPlans')()
const wide={...plans.wide,spots:plans.wide.foes[3]}
const tall={...plans.tall,spots:plans.tall.foes[3]}
const lantern={...wide,spots:plans.wide.foes[2]}
function checkRoute(plan,crew,id,n,i,to){
  const positions=crew.map(q=>plan.seats[q])
  const p={op:to==null?'strike':'walk',title:to==null?'Strike':'Step',n,i,to}
  const l={...plan,enemies:plan.spots.map(()=>({alive:true}))}
  const road=p.road=course(l,positions,p,id)
  const unit=recruit(new Workshop(new Scene()),id)
  const home=deckPoint(positions[n],l)
  const dest=to==null?deckPoint(l.spots[i],l).add(V(0,69,69/Math.tan(tilt))):deckPoint(l.seats[to],l)
  let clearance=Infinity,drag=0
  const landings=[],plants=[]
  for(let k=0;k<=road.ms;k++){
    const t=k/road.ms
    stance(unit,home,dest,p,t,k,0,false,l.w)
    const [x,y]=toHUD(unit.root.position,l)
    for(const [j,[a,b]] of positions.entries())if(j!==n)clearance=Math.min(clearance,Math.hypot(x-a,y-b))
    const boots=unit.legs.map(leg=>leg.boot.getWorldPosition(V()))
    for(let j=0;j<2;j++){
      const foot=boots[j]
      assert.ok(foot.y>=5.999)
      if(foot.y>6.0001){plants[j]=null;continue}
      if(!plants[j]){
        if(k)landings.push(k)
        plants[j]=foot
      }
      drag=Math.max(drag,plants[j].distanceTo(foot))
    }
  }
  const intervals=landings.slice(1).map((u,j)=>u-landings[j]).sort((a,b)=>a-b)
  const median=intervals[Math.floor(intervals.length/2)]
  assert.ok(clearance>=93.99,'clearance '+clearance)
  assert.ok(landings.length>=4,'footfalls '+landings.length)
  assert.ok(median>=75,'median time between contacts '+median+'ms')
  assert.ok(drag<.001,'supporting sole drift '+drag)
  assert.ok(unit.root.position.distanceTo(to==null?home:dest)<.001)
  return [clearance.toFixed(2),drag.toFixed(7),landings.length,median+'ms']
}

test('Brin, Nix and Kit attack across occupied rows without planted sliding',t=>{
  for(const [label,l,id,n,i] of [['Brin',lantern,0,0,0],['Nix',lantern,2,2,1],['Kit',wide,4,0,2]]){
    const sample=checkRoute(l,[0,3,1,4],id,n,i)
    t.diagnostic(label+' clearance, drift, landings, median '+sample.join(' / '))
  }
})

test('short and long approaches keep readable support changes past the occupied Prow',t=>{
  for(const plan of [wide,tall]){
    for(const [id,n,i,to] of [[0,0,0,3],[0,0,0,7],[0,0,0],[0,0,2],[2,1,0],[4,0,2]]){
      const values=checkRoute(plan,[0,2,4,5],id,n,i,to)
      const move=to==null?'attack '+i:'step '+to
      t.diagnostic([plan.w,id,move,'clearance, drift, landings, median',...values].join(' / '))
    }
  }
})

test('Step takes all eight heroes around a blocked route on both deck layouts',()=>{
  for(const l of [wide,tall])for(let id=0;id<8;id++){
    for(const to of [2,6,7])checkRoute(l,[0,1,4,5],id,0,0,to)
  }
})

test('Pier and Garden routes keep moving heads and torsos clear of other bodies',t=>{
  // Sample the painted geometry in world space. Weapons, fins, ears, capes
  // and arms deliberately extend past these head and trunk bounds.
  let samples=0
  for(const plan of [wide,tall])for(const garden of [false,true]){
    const families=garden?[2,0,1]:[0,1]
    const l={...plan,spots:plan.foes[families.length],enemies:families.map(()=>({alive:true}))}
    const shop=new Workshop(new Scene())
    const crew=[0,1,2,3].map(i=>recruit(shop,i+(garden?4:0)))
    const monsters=families.map(type=>hatch(shop,type,false))
    shop.finish()
    const positions=[0,2,4,5].map(q=>l.seats[q])
    const homes=positions.map(q=>deckPoint(q,l))
    const targets=l.spots.map(q=>deckPoint(q,l).add(V(0,69,69/Math.tan(tilt))))
    const parts=[...crew,...monsters].map(actor=>shop.parts.filter(({node})=>
      actor.head ? node.parent===actor.chest||node.parent===actor.head
        : node.parent===actor.body||node.parent===actor.skull))
    const bounds=group=>group.map(({node,shape,glow})=>{
      const points=shop.batches.get(shape+Number(glow)).geometry.attributes.position
      const box=new Box3()
      for(let j=0;j<points.count;j++)box.expandByPoint(V().fromBufferAttribute(points,j).applyMatrix4(node.matrixWorld))
      return box
    })
    for(const [n,i,to] of garden?[[0,2],[2,0,1]]:[[0,0],[2,1],[0,0,3],[0,0,7]]){
      const p={op:to==null?'strike':'walk',title:to==null?'Strike':'Step',n,i,to}
      const road=p.road=course(l,positions,p,crew[n].id)
      const dest=to==null?targets[i]:deckPoint(l.seats[to],l)
      crew.forEach((unit,j)=>{
        stance(unit,homes[j],dest,undefined,0,0,0,false,l.w)
        unit.chest.scale.setScalar(plan===wide?1.06:1)
      })
      monsters.forEach((unit,j)=>{
        hover(unit,targets[j],undefined,0,0,0,0)
        unit.root.scale.setScalar(plan===wide?1.04:.92)
      })
      shop.sync()
      const fixed=parts.flatMap((group,j)=>j===n?[]:bounds(group))
      assert.ok(parts[n].length>5&&fixed.length>20)
      for(let k=0;k<=240;k++){
        stance(crew[n],homes[n],dest,p,k/240,road.ms*k/240,0,false,l.w)
        crew[n].root.updateMatrixWorld(true)
        const overlap=bounds(parts[n]).some(a=>fixed.some(b=>a.intersectsBox(b)))
        assert.ok(!overlap,[l.w,garden,n,i,to,k].join('/'))
        samples++
      }
    }
    shop.dispose()
  }
  t.diagnostic(samples+' moving body samples against resting crew and foes')
})

test('all two to four hero formations can reach every vacancy past their crewmates',t=>{
  for(const plan of [wide,tall]){
    const l={...plan,enemies:plan.spots.map(()=>({alive:true}))}
    let routes=0,least=Infinity
    for(let mask=1;mask<256;mask++){
      const positions=l.seats.filter((_,q)=>mask&(1<<q))
      if(positions.length<2||positions.length>4)continue
      for(let n=0;n<positions.length;n++)for(let to=0;to<8;to++){
        if(mask&(1<<to))continue
        // Step has no class-specific approach distance. Sample the shared
        // path, including the rounded corners, at 121 points per move.
        const road=course(l,positions,{op:'walk',to,n,i:0},0)
        const goal=deckPoint(l.seats[to],l)
        assert.ok(road.at(1).distanceTo(goal)<.001)
        for(let j=0;j<=120;j++){
          const [x,y]=toHUD(road.at(j/120),l)
          positions.forEach(([a,b],k)=>{
            if(k!==n)least=Math.min(least,Math.hypot(x-a,y-b))
          })
        }
        routes++
      }
    }
    t.diagnostic(l.w+' wide, '+routes+' routes, minimum clearance '+least.toFixed(2))
    assert.equal(routes,2296)
    assert.ok(least>=94)
  }
})

test('a heavy strike pushes the same foe farther and each attack stays within its own berth',()=>{
  for(let type=0;type<3;type++){
    const monster=hatch(new Workshop(new Scene()),type,false)
    const atDamage=d=>{
      hover(monster,V(),undefined,.55,0,spring(.064)*hitWeight(d),0)
      return monster.root.position.x
    }
    const five=atDamage(5),fifteen=atDamage(15)
    assert.ok(fifteen>five*2&&five>0)
    const offsets=[]
    for(const title of ['Claw','Crush','Squall']){
      for(let k=0;k<=100;k++){
        hover(monster,V(),{title},k/100,k*7.2,0,0)
        assert.ok(monster.root.position.length()<80)
        if(k===50)offsets.push(monster.root.position.x)
      }
    }
    assert.equal(new Set(offsets).size,3)
  }
})

test('all eight resting rigs fit the rails and finish a strike in their idle pose',()=>{
  for(let id=0;id<8;id++){
    const scene=new Scene(),shop=new Workshop(scene),actor=recruit(shop,id)
    shop.finish()
    for(const seconds of [0,.5,1.3,2]){
      const draw=(p,t)=>{
        stance(actor,V(),V(300,69,100),p,t,seconds*1000,0,false,tall.w)
        shop.sync()
        return shop.parts.map(part=>part.node.matrixWorld.toArray())
      }
      const rest=draw(undefined,0)
      for(const {node,shape,glow} of shop.parts){
        const position=shop.batches.get(shape+Number(glow)).geometry.attributes.position
        for(let j=0;j<position.count;j++){
          const x=V().fromBufferAttribute(position,j).applyMatrix4(node.matrixWorld).x
          assert.ok(Math.abs(x)<tall.span/2,'edge clipping, class '+id)
        }
      }
      for(const form of [0,1,2])for(const op of ['strike','skill','element','aim','snip','guard','riposte','interrupt','center']){
        const end=draw({op,form,element:0,title:op},1)
        for(let j=0;j<end.length;j++)for(let k=0;k<16;k++){
          assert.ok(Math.abs(end[j][k]-rest[j][k])<.001,'idle mismatch '+id+' '+op)
        }
      }
    }
    shop.dispose()
  }
})

test('weapons reach the attack plane and return without stretching the elbow',t=>{
 for(const plan of [wide,tall]){
  const l={...plan,enemies:plan.spots.map(()=>({alive:true}))}
  const pos=[plan.seats[0]]
  const goals=l.spots.map(q=>deckPoint(q,plan).add(V(0,69,69/Math.tan(tilt))))
  for(let id=0;id<8;id++){
   const shop=new Workshop(new Scene()),unit=recruit(shop,id)
   const home=deckPoint(pos[0],plan)
   unit.chest.scale.setScalar(plan===wide?1.06:1)
   for(const form of [0,1,2])for(const op of ['strike','skill'])for(const [i,dest] of goals.entries()){
    const p={op,n:0,i,ok:true,form}
    const melee=[0,2,4].includes(id)
    if(melee)p.road=course(l,pos,p,id)
    for(const phase of [.05,.19,.225,.32,.5,.61,.8,.99,1]){
     stance(unit,home,dest,p,phase,0,0,false,plan.w)
     unit.root.updateMatrixWorld(true)
     for(const arm of unit.arms){
      const local=node=>unit.chest.worldToLocal(node.getWorldPosition(V()))
      const a=local(arm.shoulder),b=local(arm.elbow),c=local(arm.hand)
      assert.ok(Math.abs(a.distanceTo(b)-24)<.0001)
      assert.ok(Math.abs(c.distanceTo(b)-24)<.0001)
     }
     if(id===6&&phase===.19){
      const hold=unit.arms[0].hand.getWorldPosition(V())
      assert.ok(hold.distanceTo(unit.bow.arrow.getWorldPosition(V()))<.001,'hand must meet nock '+hold.distanceTo(unit.bow.arrow.getWorldPosition(V())))
     }
     if(melee&&phase===.5){
      const shield=id===0&&op==='skill'
      const tip=unit.arms[shield?0:1].tool.localToWorld(shield?V(0,0,18):V([78,0,56,0,42][id],0,0))
      const [x,y]=toHUD(tip,l),[u,v]=l.spots[i]
      const gap=Math.hypot(u-x,v-y)
      assert.ok(gap<(shield?70:38),[plan.w,op,id,i,gap].join('/'))
      if(i===0&&form===0)t.diagnostic([plan.w,id,op,'contact to target center',gap.toFixed(1)].join(' / '))
     }
    }
   }
   shop.dispose()
  }
 }
})

test('three distinct preparations and recoveries with one contact per attack',()=>{
 const forms=[0,1,2]
 const compare=(draw,label)=>{
  for(const t of [.22,.672]){
   const poses=forms.map(form=>draw(form,t))
   const distances=poses.map((a,i)=>a.distanceTo(poses[(i+1)%3]))
   assert.ok(Math.min(...distances)>2,label+' '+t+' '+distances)
  }
  for(const t of [0,1]){
   const poses=forms.map(form=>draw(form,t))
   for(const pos of poses)assert.ok(pos.distanceTo(poses[0])<.001,label+' rest '+t)
  }
 }
 for(const form of forms){
  for(const hz of [15,30,60]){
   const times=Array.from({length:hz+1},(_,i)=>poseTime(i/hz,form))
   assert.equal(times.filter(t=>t>=.5).length,Math.floor(hz/2)+1)
   assert.ok(times.every((n,i)=>i===0||n>times[i-1]))
   assert.equal(poseTime(.5,form),.5)
  }
 }
 for(let id=0;id<8;id++){
  const unit=recruit(new Workshop(new Scene()),id)
  for(const op of ['strike','skill','element']){
   const base=op==='strike'?720:1040
   assert.equal(new Set(forms.map(form=>duration({op,form},id,base))).size,3)
   compare((form,t)=>{
    stance(unit,V(),V(412,69,105),{n:0,i:0,ok:true,op,form,element:0},t,0,0,false,1100)
    return unit.arms[1].tool.localToWorld(V(48,6,9))
   },id+' '+op)
  }
 }
 for(const design of ['coilwyrm','riveter','lurewing','stormheart']){
  const e=forge(new Workshop(new Scene()),design,1)
  compare((form,t)=>{
   perform(e,V(),{op:'foe',form},t,375,0,0)
   return e.body.localToWorld(V(64,39,20))
  },design)
 }
})

test('reloading before each attack reproduces every pose without consuming a roll',()=>{
 const sim=new Function(rules()+'\nreturn {swingForms,action,unpack,pack}')()
 for(const name of ['brass','silk']){
  const s=sim.unpack(require('node:fs').readFileSync(__dirname+'/fixtures/'+name+'-rounds.json','utf8'))
  const sequence=s.party.map(()=>[])
  for(let turn=0;turn<12;turn++){
   const h=s.turn
   const other=sim.unpack(sim.pack(s))
   for(const state of [s,other])sim.action(state,['strike'])
   const list=state=>state.fx.map(o=>sim.swingForms.get(o))
   assert.deepEqual(list(other),list(s))
   assert.equal(other.draws,s.draws)
   assert.equal(sim.pack(other),sim.pack(s))
   sequence[h].push(list(s)[0])
  }
  for(const attacks of sequence)assert.deepEqual(attacks.sort(),[0,1,2])
 }
})

test('Step, Strike, class moves and Block meet the live guard at both boundaries',()=>{
  const read=file=>require('node:fs').readFileSync(path.join(__dirname,'../src',file),'utf8')
  const duel=read('duel.js'),bridge=read('bridge.js')
  const pose=new Function('Fleet',[
    duel.slice(duel.indexOf('const tr='),duel.indexOf('function idle(')),
    duel.slice(duel.indexOf('const clamp='),duel.indexOf('const contact=')),
    bridge.slice(bridge.indexOf('function smoothStep('),bridge.indexOf('function walkFrame(')),
    'return pose'
  ].join('\n'))(character)
  const ink=(id,time,t,q={})=>{
    const values={}
    const rig=new Proxy({},{get:(_,key)=>key==='string'?null:{setAttribute:(k,v)=>values[key]=v}})
    pose(rig,id,q,time,t)
    return Object.values(values).flatMap(s=>s.match(/[-+\d.e]+/g).filter(x=>/[\d]/.test(x)).map(Number))
  }
  const plan={...wide,enemies:wide.spots.map(()=>({alive:true}))}
  const positions=[0,1,4,5].map(i=>plan.seats[i])
  const home=deckPoint(positions[0],plan)
  const error=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])))
  for(let id=0;id<8;id++){
    const rig=recruit(new Workshop(new Scene()),id)
    const solid=(from,dest,time,t,p)=>{
      stance(rig,from,dest,p,t,time,0,false,plan.w)
      rig.root.updateMatrixWorld(true)
      const points=[]
      rig.root.traverse(node=>points.push(...node.matrixWorld.elements))
      return points
    }
    for(const op of ['walk','strike','skill','guard']){
      const walk=op==='walk',to=walk?6:undefined
      const dest=walk?deckPoint(plan.seats[to],plan):deckPoint(plan.spots[0],plan).add(V(0,69,69/Math.tan(tilt)))
      const p={op,n:0,i:0,to,title:walk?'Step':op,form:1}
      const road=p.road=course(plan,positions,p,id)
      for(const t of [0,1]){
        const time=721+1131*t
        const base=walk&&t?dest:home
        const gap=error(solid(base,dest,time,0),solid(home,dest,time,t,p))
        assert.ok(gap<.001,`3D ${id} ${op} ${t} gap ${gap}`)
        const q=walk?{road,travel:t,walk:true,scale:.54}:{lean:31,knee:9,wrist:66,arm:48,off:14}
        const diff=error(ink(id,time,0),ink(id,time,t,q))
        assert.ok(diff<.001,`Illustrated ${id} ${op} ${t} gap ${diff}`)
      }
    }
  }
})

test('Class, Strike and Aim keep both grips and tools continuous through every swing form',()=>{
  const names=['Brin','Orris','Nix','Pip','Kit','Yva','Tao','Una']
  const cases=[
    // Include Iron wake's recovery, Tao's folded bow arm, and Nix's alternate Class.
    [0,wide,6,0,0],[1,wide,0,0,0],[2,wide,2,0,1903],[3,tall,6,0,1903],
    [4,tall,6,0,0],[5,wide,0,0,0],[6,wide,5,0,1903],[7,tall,5,0,0]
  ]
  for(const [id,plan,seat,target,clock] of cases){
    const layout={...plan,enemies:plan.spots.map(()=>({alive:true}))}
    const unit=recruit(new Workshop(new Scene()),id)
    if(plan===wide)unit.chest.scale.setScalar(1.06)
    const positions=[seat,...[0,2,4,5].filter(n=>n!==seat).slice(0,3)].map(q=>plan.seats[q])
    const home=deckPoint(positions[0],layout)
    const dest=deckPoint(plan.spots[target],layout).add(V(0,69,69/Math.tan(tilt)))
    const axes=[V(),V(40,0,0),V(0,40,0),V(0,0,40)]
    const points=Array.from({length:8},()=>V()),before=points.map(point=>point.clone())
    for(const form of [0,1,2])for(const op of ['skill','strike','aim']){
      const p={op,n:0,i:target,title:op,ok:true,form,
        line:Math.max(-1,Math.min(1,(positions[0][1]-78-plan.spots[target][1])/295))}
      if(op!=='aim'&&[0,2,4].includes(id))p.road=course(layout,positions,p,id)
      const ms=duration(p,id,Math.max(p.road?.ms||0,op==='skill'?1040:op==='aim'?510:720))
      for(let elapsed=0;elapsed<=ms+.25;elapsed+=.25){
        const u=poseTime(Math.min(1,elapsed/ms),form)
        stance(unit,home,dest,p,u,clock+elapsed,0,false,plan.w)
        unit.arms.forEach(({tool},side)=>{
          tool.updateWorldMatrix(true,false)
          axes.forEach((axis,j)=>{
            const i=side*4+j
            points[i].copy(axis).applyMatrix4(tool.matrixWorld)
            if(elapsed){
              const distance=points[i].distanceTo(before[i])
              assert.ok(distance<3,`${names[id]} ${op} form ${form} moved ${distance} at ${elapsed} ms`)
            }
            before[i].copy(points[i])
          })
        })
      }
    }
  }
})

test('Illustrated Nix keeps the ankle at the solved point through a compressed plant',()=>{
  const bridge=require('node:fs').readFileSync(path.join(__dirname,'../src/bridge.js'),'utf8')
  const soles=new Function('Fleet','tr',
    bridge.slice(bridge.indexOf('function smoothStep('),bridge.indexOf('function walkFrame('))
    +'\nfunction between(t,a,b){return Math.max(0,Math.min(1,(t-a)/(b-a)))}\nreturn soles'
  )({footfall:()=>({from:0,to:0,swing:0,up:0,roll:0})},(x,y,a)=>`translate(${x} ${y}) rotate(${a})`)
  for(const horizontal of [-.25,0,.25]){
    const values={}
    const parts=new Proxy({},{get:(_,key)=>({setAttribute:(name,value)=>values[key]=value})})
    // The path puts the left boot 0.1 units below the hip at its closest point.
    const road={beats:2,length:100,delta:t=>t===0?[0,0]:[-7-horizontal,28.9]}
    soles(parts,9,0,road,.5,1,2,0,false)
    const [x,y,a,,stretch]=values['leg-1'].match(/[-+\d.e]+/g).filter(x=>/\d/.test(x)).map(Number)
    const radians=a*Math.PI/180
    assert.ok(Math.abs(x-Math.sin(radians)*26*stretch-(-12+horizontal))<1e-6)
    assert.ok(Math.abs(y+Math.cos(radians)*26*stretch-(-58.9))<1e-6)
  }
})

test('eight independent idle and stride cycles ease into and out of travel',()=>{
  const idle=new Set(),stride=new Set()
  for(let id=0;id<8;id++){
    const rest=[],steps=[]
    for(let i=0;i<=120;i++){
      const u=i/120,x=character.distanceAt(u,id)
      rest.push(character.poise(id,i*33))
      steps.push(character.poise(id,i*10,u,true,x*7))
      if(i)assert.ok(x>character.distanceAt((i-1)/120,id))
    }
    assert.ok(character.distanceAt(.001,id)<1e-6&&1-character.distanceAt(.999,id)<1e-6)
    assert.ok(Math.max(...rest.map(v=>v.shift))-Math.min(...rest.map(v=>v.shift))>3)
    assert.ok(Math.max(...steps.map(v=>v.arm))-Math.min(...steps.map(v=>v.arm))>.15)
    idle.add(JSON.stringify(rest.map(v=>v.shift)))
    stride.add(JSON.stringify(steps.map(v=>v.lean)))
  }
  assert.equal(idle.size,8)
  assert.equal(stride.size,8)
})


test('the idle prop tips stay within a compact berth over a full gesture cycle',()=>{
  for(let id=0;id<8;id++){
    const shop=new Workshop(new Scene()),unit=recruit(shop,id)
    shop.finish()
    for(let ms=0;ms<10000;ms+=65){
      stance(unit,V(),V(300,69,100),undefined,0,ms,0,false,tall.w)
      shop.sync()
      for(const {node,shape,glow} of shop.parts){
        const position=shop.batches.get(shape+Number(glow)).geometry.attributes.position
        const m=node.matrixWorld.elements
        for(let j=0;j<position.count;j++){
          const x=m[0]*position.getX(j)+m[4]*position.getY(j)+m[8]*position.getZ(j)+m[12]
          assert.ok(Math.abs(x)<tall.span/2,'class '+id+' edge at '+ms)
        }
      }
    }
    shop.dispose()
  }
})

test('the renderer checks actors, intents, hit tuples, target slots and contact time',()=>{
  const cue={op:'foe',i:2,n:3,ok:true,title:'Rush',intentId:'3-2-rush',
    timing:{durationMs:620,impactMs:310},struck:[[3,5]]}
  assert.ok(playable(cue,4,3))
  for(const change of [{n:4},{i:-1},{i:3},{intentId:2},{struck:[[0,-1]]},{struck:[[4,3]]},
    {op:'strike'},{op:'walk',from:1,to:8},{timing:{durationMs:620,impactMs:200}}]){
    assert.equal(playable({...cue,...change},4,3),false)
  }
})

test('effect pool slots restore the right color after hiding and reappearing',()=>{
  const shop=new Workshop(new Scene())
  const first=shop.make(shop.root,'jewel',0xff0000,1,0,0,1,1,1,true)
  const second=shop.make(shop.root,'jewel',0x00ff00,2,0,0,1,1,1,true)
  shop.finish()
  const batch=shop.batches.get('jewel1')
  for(const [a,b] of [[1,1],[0,1],[0,0],[1,0],[1,1]]){
    first.scale.setScalar(a||.00001)
    second.scale.setScalar(b||.00001)
    shop.sync()
    assert.equal(batch.count,a+b)
    if(!batch.count)continue
    assert.deepEqual([...batch.instanceColor.array.slice(0,3)],a?[1,0,0]:[0,1,0])
    assert.equal(batch.instanceMatrix.array[12],a?1:2)
  }
  shop.dispose()
})

test('shield pin, orb and bowstring track the wrists at rest, in transit and at release',()=>{
  const plan={...tall,enemies:tall.spots.map(()=>({alive:true}))}
  const home=deckPoint(plan.seats[0],plan)
  const target=deckPoint(plan.spots[0],plan).add(V(0,69,69/Math.tan(tilt)))
  for(const id of [0,5,6]){
    const shop=new Workshop(new Scene()),unit=recruit(shop,id)
    const free=unit.arms[0]
    const socket=shop.parts.find(({node,shape})=>node.parent===free.tool&&shape===(id===0?'barrel':'globe'))
    for(const op of ['idle','walk','skill']){
      const p=op==='idle'?undefined:{op,n:0,i:0,to:6,title:op,ok:true}
      if(op==='walk'||op==='skill'&&id===0)p.road=course(plan,[plan.seats[0]],p,id)
      for(let j=0;j<=100;j++){
        const t=j/100
        stance(unit,home,op==='walk'?deckPoint(plan.seats[6],plan):target,p,t,j*17,0,false,plan.w)
        unit.root.updateMatrixWorld(true)
        const palm=free.hand.getWorldPosition(V())
        if(id===6){
          const nock=unit.bow.arrow.getWorldPosition(V())
          if(op!=='skill'||j===19)assert.ok(palm.distanceTo(nock)<.001,op+' nock '+j)
          for(const cord of unit.bow.cords){
            assert.ok(cord.localToWorld(V(0,-.5,0)).distanceTo(nock)<.001)
          }
        }else{
          const distance=socket.node.getWorldPosition(V()).distanceTo(palm)
          assert.ok(Math.abs(distance-(id===0?0:2))<.001,op+' socket '+id)
        }
      }
    }
    shop.dispose()
  }
})
