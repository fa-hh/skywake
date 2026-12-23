// These values apply to new voyages. A pre-class command log keeps its
// old ratings for the whole voyage, including actions added after import.
const profiles=[
 {strike:82,skill:79,armor:2,trap:0,name:'Breakwater',text:'Strike deals +2 damage from Helm.'},
 {strike:90,skill:94,armor:0,trap:0,name:'Daybreak',text:'Strike heals another wounded ally by up to 3 HP on hit. Lowest HP first.'},
 {strike:86,skill:76,armor:0,trap:0,name:'Footwork',text:'Step adds 12 points to attack odds this turn.'},
 {strike:84,skill:85,armor:1,trap:2,name:'Tinker',text:'Weapon moves deal +2 direct damage.'},
 {strike:88,skill:81,armor:0,trap:4,name:'Trip switch',text:'Snip always works and adds 3 to Strike this turn.'},
 {strike:80,skill:87,armor:0,trap:0,name:'Static',text:'Deal +3 direct damage to linked foes.'},
 {strike:96,skill:89,armor:0,trap:1,name:'First blood',text:'Strike deals +2 damage against a full HP foe.'},
 {strike:89,skill:86,armor:1,trap:0,name:'Chorus',text:'A Strike hit blocks 2 from the next foe this round. Stronger wards stay.'}
]
const uniform={strike:88,skill:83,armor:0,trap:0}
const profile=(s,h)=>s.classRules?profiles[h.id]:uniform
const starter=id=>9+[0,1,2,0,0,2,1,1][id]
// Ratings retain excess accuracy until evasion is subtracted. Only the
// final roll threshold is capped. Armor from items also absorbs trap damage.
function ratings(s,h){
 const d=crew[h.id],p=profile(s,h),m=elements[affinity(h)]
 const hit=s.rolesRules?combatRoles[h.id]:p
 const item=key=>gearBonus(s,h,key)
 const power=s.force+item('pow'),accuracy=item('acc'),armor=item('def')
 const weaponAcc=item('weaponAcc'),classAcc=item('classAcc')
 return {
  strike:d.atk+power,skill:d.power+power+item('skill'),
  element:m?m.base+power+(s.classRules&&h.id===3?2:0):0,
  strikeHit:hit.strike+accuracy+weaponAcc,skillHit:hit.skill+accuracy+classAcc,
  elementHit:m?m.chance+hit.strike-88+accuracy+weaponAcc:0,
  armor:p.armor+armor,trap:p.trap+armor+item('trap'),riposte:5+item('rip')
 }
}
function classEdge(s,op){
 const f=s.battle,h=hero(s),e=current(s)
 if(!s.classRules)return {hit:0,power:0}
 const strike=op==='strike'
 const hit=!s.rolesRules&&h.id===2&&f.side?.op==='step'?12:0
 const power=h.id===5&&linked(f,e)?3:
  !strike?0:
  h.id===0&&station(f.seats[s.turn])===0?2:
  h.id===4&&f.side?.cut?3:
  h.id===6&&e.hp===e.max?2:0
 return {hit,power}
}
function strikeGift(s,h,fx){
 if(h.id===1){
  const wounded=s.party.filter(p=>p!==h&&alive(p)&&p.hp<cap(s,p)).sort((a,b)=>a.hp-b.hp)
  const protectedAlly=s.combatRules&&s.battle.daybreakGuard&&wounded.find(p=>p.id===0)
  const ally=protectedAlly||wounded[0]
  if(!ally)return
  const before=ally.hp
  recover(s,ally,3)
  fx.restored={index:s.party.indexOf(ally),hp:ally.hp}
  if(protectedAlly){
   s.battle.daybreakGuard=false
   tell(s,'Brin + Orris · Daybreak healed the Watchkeeper.')
  }
  tell(s,`Daybreak · ${who(ally)} +${ally.hp-before} HP.`)
 }else if(h.id===7&&s.battle.cover<2){
  s.battle.cover=2
  tell(s,'Chorus · Crew ward 2 against the next foe this round.')
 }
}
