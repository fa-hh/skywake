// Combat revisions are fixed when a voyage starts and serialized separately
// from class ratings and inventory actions.
const combatRevision=1
const aimBonus=s=>s.combatRules?{hit:10,damage:0}:{hit:20,damage:2}
const aimText=s=>{
 const {hit,damage}=aimBonus(s)
 return '+'+hit+' pp'+(damage?' · +'+damage+' dmg':'')+' · Link'
}

function plateReduction(s,e,seat){
 return s.combatRules&&e.plate&&!e.mark&&!e.quarry&&station(seat)!==2?3:0
}
function openPlate(s,e){
 if(!s.combatRules||!e.plate)return
 e.plate=false
 tell(s,e.name+' · Plate broken for the round.')
}
const siphonSlot=(f,i)=>f.line.find(v=>v.siphon&&v.i===i&&!inactive(f,v))
function breakSiphon(s,i){
 const slot=siphonSlot(s.battle,i)
 if(!slot)return false
 slot.cancel=true
 tell(s,letters[i]+' · Siphon interrupted.')
 return true
}
const damagingFoe=v=>v.kind==='foe'&&!v.siphon&&!v.support
const pushes=(s,v)=>v.kind==='foe'&&(v.push??(v.move===1&&(!s.combatRules||v.name==='Crosswind'||v.cue==='sweep')))

function pairReceipts(s,actor,target,op){
 if(!s.combatRules)return
 const f=s.battle,h=s.party[actor],e=f.foes[target]
 if(h.id===2&&e.quarry)tell(s,'Tao + Nix · Quarry added 4 to '+e.name+'.')
 if(h.id===5&&e.mark&&s.party.some(p=>p.id===3))tell(s,'Pip + Yva · Flux added 3 to '+e.name+'.')
 if(h.id===7&&op==='skill'&&f.kitSnipped){
  f.kitSnipped=false
  tell(s,'Kit + Una · Reprise returns Focus after the disarm.')
 }
}
function pairReadout(s){
 if(!s.combatRules)return []
 const f=s.battle,h=hero(s),e=current(s)
 const has=id=>s.party.some(p=>p.id===id)
 const notes=[]
 if(has(0)&&has(1)&&(h.id===0||h.id===1)){
  if(f.daybreakGuard)notes.push('Brin + Orris · Daybreak will prioritize wounded Brin after his intercept.')
  else if(f.escort&&s.party[f.escort.ally].id===1)notes.push('Brin + Orris · Brin will intercept a Claw aimed at Orris.')
  else if(h.id===0&&h.path===0)notes.push('Brin + Orris · Step beside Orris to intercept Claw and set up Daybreak.')
 }
 if(has(6)&&has(2)&&(h.id===6||h.id===2))
  notes.push(e.quarry?'Tao + Nix · Quarry adds 4 on hit. Twin fangs adds 4 more below half HP.':'Tao + Nix · Quarry sets up Nix’s follow-up for +4.')
 if(has(3)&&has(5)&&(h.id===3||h.id===5))
  notes.push('Pip + Yva · Flux adds 3 on the next hit. Link two living foes to arc with Stormwire.')
 if(has(4)&&has(7)&&(h.id===4||h.id===7))
  notes.push(f.kitSnipped?'Kit + Una · Trap disarmed. Reprise refills the other heroes on hit.':'Kit + Una · Snip a live trap, then use Reprise to refund Focus.')
 return notes
}
