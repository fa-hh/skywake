// A room's stock and roll are determined on their own streams. The command
// log records each committed choice, including an open recipient picker.
const fairRoomRevision=1
const roomNames=['Safe passage','Trap room','Bonus room','Artifact room']
const artifacts=[
 {name:'Windward Seal',copy:'Prevent forced movement on one hero this round. Damage still applies.',cost:7},
 {name:'Spark Lantern',copy:'Give one standing hero up to 2 Focus for a class move.',cost:8}
]
const roomGear=[0,1,2,3,4,5,6,7,8]
const fairRoomRng=(s,salt)=>rng(mixSeed(s.seed^Math.imul(s.floor,0x434d213b)^salt))

function openFairRoom(s){
 const random=fairRoomRng(s,0x37c5f49a)
 const id=random(artifacts.length),gearId=roomGear[random(roomGear.length)]
 s.room={choice:null,result:null,bought:false,stock:[
  {artifact:id,name:artifacts[id].name,copy:artifacts[id].copy,cost:artifacts[id].cost},
  {gear:gearId,name:gear[gearId].name,copy:gearText(gearId,s),cost:6}
 ]}
 s.phase='room'
}

function roomTrap(s,p){
 return {
  chance:p.id===3||p.id===4?90:65,
  harm:Math.min(Math.max(0,p.hp-1),Math.max(0,7-ratings(s,p).trap))
 }
}
const canReceiveBonus=(s,p)=>alive(p)&&p.hp<cap(s,p)

function artifactTarget(s,i){
 const p=s.party[i]
 if(!p||!alive(p))return false
 if(s.artifact===1)return p.focus<maxFocus
 return s.artifact===0&&!s.battle.anchor[i]
}

function useArtifact(s,i){
 expect(s.roomRules&&deck(s)&&s.phase==='battle'&&!s.pass&&!s.waiting&&!s.used&&!s.battle.side&&artifactTarget(s,i))
 const id=s.artifact,p=s.party[i],item=artifacts[id]
 s.artifact=null
 s.used=true
 s.fx=[]
 if(id===0){
  s.battle.windward[i]=true
  tell(s,`${item.name} · ${who(p)} resists pushes this round.`)
 }else changeFocus(s,p,2,item.name)
 s.battle.artifactUsed=item.name+' · '+who(p)
}

function roomAction(s,op,n,len){
 if(op==='artifactUse'){
  expect(len===2&&int(n,s.party.length-1))
  useArtifact(s,n)
  return true
 }
 if(!['roomPick','roomBack','roomResolve','roomBuy','roomLeave'].includes(op))return false
 expect(s.roomRules&&s.phase==='room'&&!s.pass&&!s.waiting)
 const r=s.room
 if(op==='roomPick'){
  expect(len===2&&r.choice===null&&int(n,3)&&(n!==3||s.artifact==null))
  if(n===2)expect(s.party.some(p=>canReceiveBonus(s,p)))
  r.choice=n
  if(n===0){
   s.coins+=3
   r.result='Safe passage · Found 3 gold.'
  }
 }else if(op==='roomBack'){
  expect(len===1&&r.choice!==null&&r.result===null)
  r.choice=null
 }else if(op==='roomResolve'){
  expect(len===2&&r.choice!==null&&r.result===null)
  if(r.choice===3){
   expect(int(n,artifacts.length-1)&&s.artifact==null)
   s.artifact=n
   r.result='Artifact room · Received '+artifacts[n].name+'.'
  }else{
   expect(int(n,s.party.length-1)&&alive(s.party[n]))
   const p=s.party[n]
   if(r.choice===1){
    const {chance,harm}=roomTrap(s,p)
    const roll=fairRoomRng(s,0x593af75b)(100)+1
    const ok=roll<=chance
    if(ok)s.coins+=6
    else p.hp-=harm
    r.result=`Trap room · ${who(p)} · ${roll}/${chance} · ${ok?'+6 gold':`−${harm} HP`}.`
   }else{
    const hp=Math.min(8,cap(s,p)-p.hp)
    expect(r.choice===2&&hp>0)
    recover(s,p,hp)
    r.result=`Bonus room · ${who(p)} recovered ${hp} HP.`
   }
  }
 }else if(op==='roomBuy'){
  expect(len===2&&int(n,r.stock.length-1)&&r.result!==null&&!r.bought)
  const item=r.stock[n]
  expect(s.coins>=item.cost&&(item.artifact===undefined||s.artifact==null))
  s.coins-=item.cost
  if(item.artifact===undefined)s.bag.push(item.gear)
  else s.artifact=item.artifact
  r.bought=true
  tell(s,`Stall · Bought ${item.name} for ${item.cost} gold.`)
 }else{
  expect(r.result!==null&&(s.encounterRules?len===2&&int(n,1):len===1))
  if(s.encounterRules)s.route=n
  commitVoyageRoute(s,n)
  s.room=null
  s.phase='landing'
 }
 if((op==='roomPick'||op==='roomResolve')&&r.result)tell(s,r.result)
 s.fx=[]
 return true
}
