'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
const path=require('node:path')
const {outputFiles}=buildSync({
  stdin:{contents:[
    "export {Scene} from 'three'",
    "export {Workshop,V,deckPoint,tilt,toHUD} from './src/deck/shop.ts'",
    "export {course} from './src/deck/path.ts'",
    "export {stance,hover,spring,hitWeight} from './src/deck/motion.ts'",
    "export {recruit} from './src/deck/crew.ts'",
    "export {hatch} from './src/deck/foes.ts'"
  ].join('\n'),resolveDir:path.join(__dirname,'..')},
  write:false,bundle:true,platform:'node',format:'cjs'
})
const {Scene,Workshop,V,deckPoint,tilt,toHUD,course,stance,hover,spring,hitWeight,recruit,hatch}=
  new Function('module','require',outputFiles[0].text+'\nreturn module.exports')({exports:{}},require)

const wide={w:1100,h:520,seats:[[84,180],[245,180],[406,180],[84,410],[245,410],[406,410],[567,180],[567,410]],
  spots:[[775,112],[985,112],[880,364]]}
const tall={w:660,h:642,seats:[[82.5,337],[247.5,337],[412.5,337],[82.5,543],[247.5,543],[412.5,543],[577.5,337],[577.5,543]],
  spots:[[110,87],[330,87],[550,87]]}
const lantern={...wide,spots:[[885,109],[885,354]]}
function checkRoute(plan,crew,id,n,i,to){
  const positions=crew.map(q=>plan.seats[q])
  const p={op:to==null?'strike':'walk',title:to==null?'Strike':'Step',n,i,to}
  const l={...plan,enemies:plan.spots.map(()=>({alive:true}))}
  const road=p.road=course(l,positions,p,id)
  const unit=recruit(new Workshop(new Scene()),id)
  const home=deckPoint(positions[n],l)
  const dest=to==null?deckPoint(l.spots[i],l).add(V(0,69,69/Math.tan(tilt))):deckPoint(l.seats[to],l)
  let clearance=Infinity,drag=0,steps=0,previous=[]
  for(let k=0;k<=600;k++){
    const t=k/600
    stance(unit,home,dest,p,t,t*1400,0,false,l.w)
    const [x,y]=toHUD(unit.root.position,l)
    for(const [j,[a,b]] of positions.entries())if(j!==n)clearance=Math.min(clearance,Math.hypot(x-a,y-b))
    const boots=unit.legs.map(leg=>leg.boot.getWorldPosition(V()))
    for(let j=0;j<2;j++){
      const prev=previous[j],foot=boots[j]
      assert.ok(foot.y>=5.999)
      if(!prev||foot.y>6.0001)continue
      if(prev.y>6.0001){steps++;continue}
      drag=Math.max(drag,prev.distanceTo(foot))
    }
    previous=boots
  }
  assert.ok(clearance>=93.99,'clearance '+clearance)
  assert.ok(steps>=4,'footfalls '+steps)
  assert.ok(drag<.001,'supporting sole drift '+drag)
  assert.ok(unit.root.position.distanceTo(to==null?home:dest)<.001)
  return [clearance.toFixed(2),drag.toFixed(4),steps]
}

test('Brin passes Orris, Nix passes Pip and Kit returns past Una without planted sliding',t=>{
  for(const [label,l,id,n,i] of [['Brin',lantern,0,0,0],['Nix',lantern,2,2,1],['Kit',wide,4,0,2]]){
    const sample=checkRoute(l,[0,2,4,5],id,n,i)
    t.diagnostic(label+' minimum projected clearance, max drag, landings '+sample.join(' / '))
  }
})

test('Step takes all eight heroes around a blocked route on both deck layouts',()=>{
  for(const l of [wide,tall])for(let id=0;id<8;id++){
    for(const to of [2,6,7])checkRoute(l,[0,1,4,5],id,0,0,to)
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
        stance(actor,V(),V(300,69,100),p,t,seconds*1000,0,false,660)
        shop.sync()
        return shop.parts.map(part=>part.node.matrixWorld.toArray())
      }
      const rest=draw(undefined,0)
      for(const {node,shape,glow} of shop.parts){
        const position=shop.batches.get(shape+Number(glow)).geometry.attributes.position
        for(let j=0;j<position.count;j++){
          const x=V().fromBufferAttribute(position,j).applyMatrix4(node.matrixWorld).x
          assert.ok(Math.abs(x)<82.5,'edge clipping, class '+id)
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
