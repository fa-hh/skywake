// A format-14 voyage starts here. Imported voyages keep their original rules.
const rolesRevision=1
function rolesVoyage(conf,pace){
 const s=tempoVoyage(conf,pace)
 s.rolesRules=rolesRevision
 return s
}

const combatRoles=[
 {strike:77,skill:76,name:'Bodyguard',text:'If the next attack threatens an ally, Iron wake gains +8 pp and Block adds 3 while it still grants ward.'},
 {strike:82,skill:81,name:'Field medic',text:'Starfall gains +10 pp when another standing ally is wounded.'},
 {strike:76,skill:73,name:'Skirmisher',text:'Step adds +16 pp to your attack this turn. Twin fangs hits harder below half foe HP.'},
 {strike:77,skill:78,name:'Sapper',text:'Attacks against Flux or completed cover gain +8 pp. Flux bomb also bypasses completed cover.'},
 {strike:79,skill:78,name:'Interrupter',text:'Class gains +12 pp against a foe with an active special, or +8 pp with a live trap.'},
 {strike:77,skill:80,name:'Conductor',text:'Class and Gear gain +8 pp against linked foes. Arc chain hits every other standing foe.'},
 {strike:86,skill:77,name:'Marksman',text:'Quarry gains +8 pp from Rigging. Strike deals +2 damage to a full-HP foe.'},
 {strike:80,skill:77,name:'Quartermaster',text:'Reprise gains +10 pp if another hero is down or has 0–1 Focus. It revives fallen allies with 12 HP.'}
]

// Keep the same drops, prices, slots, and element moves for existing inventory.
// Each weapon now gives up something for its specialty.
const roleGear=[
 {pow:3,acc:-4},                     // Brightsteel trades accuracy for damage.
 {weaponAcc:10},                     // Wind bow steadies Strike and Gear.
 {skill:4,classAcc:8,weaponAcc:-5},   // Storm rod favors Class over the weapon.
 {def:3},
 {def:1,acc:6},
 {def:1,trap:4},
 {acc:8},
 {heal:6,finisher:1},
 {rip:5,pow:2}
]
const gearStats=(s,id)=>s?.rolesRules&&id<roleGear.length?roleGear[id]:gear[id]
const gearBonus=(s,h,key)=>h.gear.reduce((total,id)=>total+(gearStats(s,id)?.[key]||0),0)

function roleEdge(s,op){
 if(!s.rolesRules)return null
 const h=hero(s),f=s.battle,e=current(s)
 const skill=op==='skill'
 const ally=meets=>s.party.some(p=>p!==h&&meets(p))
 if(h.id===0&&(op==='guard'||skill)){
  const next=f.line.find(v=>damagingFoe(v)&&!inactive(f,v))
  if(next&&intentTargets(s,next).list.some(i=>i!==s.turn))return skill?{hit:8}:{ward:3}
 }
 if(h.id===1&&skill&&ally(p=>alive(p)&&p.hp<cap(s,p)))return {hit:10}
 if(h.id===2&&op!=='guard'&&f.side?.op==='step')return {hit:16}
 if(h.id===3&&op!=='guard'&&(e.mark||e.fortified))return {hit:8,bypassCover:skill&&e.fortified}
 if(h.id===4&&skill){
  if(channelSlot(f,f.target))return {hit:12}
  if(trapLive(f))return {hit:8}
 }
 if(h.id===5&&(skill||op==='element')&&linked(f,e))return {hit:8}
 if(h.id===6&&skill&&station(f.seats[s.turn])===1)return {hit:8}
 if(h.id===7&&skill&&ally(p=>!alive(p)||p.focus<2))return {hit:10}
 return null
}

function roleReceipt(s,edge){
 if(!edge)return ''
 return combatRoles[hero(s).id].name+' · +'+(edge.ward?edge.ward+' ward':edge.hit+' pp'+(edge.bypassCover?' · Bypass cover':''))
}
