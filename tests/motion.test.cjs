'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
const path=require('node:path')
const {outputFiles}=buildSync({
  stdin:{contents:[
    "export {Scene,Box3} from 'three'",
    "export {Workshop,V,deckPoint,tilt,toHUD} from './src/deck/shop.ts'",
    "export {course} from './src/deck/path.ts'",
    "export {stance,hover,spring,hitWeight} from './src/deck/motion.ts'",
    "export {recruit} from './src/deck/crew.ts'",
    "export {hatch} from './src/deck/foes.ts'"
  ].join('\n'),resolveDir:path.join(__dirname,'..')},
  write:false,bundle:true,platform:'node',format:'cjs'
})
const {Scene,Box3,Workshop,V,deckPoint,tilt,toHUD,course,stance,hover,spring,hitWeight,recruit,hatch}=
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
      for(const op of ['strike','skill','element']){
        const end=draw({op,element:0,title:op},1)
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
   for(const op of ['strike','skill'])for(const [i,dest] of goals.entries()){
    const p={op,n:0,i,ok:true}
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
      if(i===0)t.diagnostic([plan.w,id,op,'contact to target center',gap.toFixed(1)].join(' / '))
     }
    }
   }
   shop.dispose()
  }
 }
})
