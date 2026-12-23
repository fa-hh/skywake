const turnPilot=(()=>{
 const enabled=new Set()
 let pending=null,timer,committing=false
 const pause=()=>clearTimeout(timer)
 const sameTurn=()=>pending?.voyage===g&&pending.number===g.number&&canPlanTurn(g)
 const active=s=>canPlanTurn(s)&&(enabled.has(s.turn)||sameTurn())
 const job=target=>{
  const orders=weightedOrders(g,target)
  return orders&&{voyage:g,number:g.number,target,...orders}
 }
 function reset(){
  pause()
  enabled.clear()
  pending=null
 }
 function stop(){
  pause()
  enabled.delete(g.turn)
  pending=null
 }
 function dispatch(...command){
  committing=true
  try{move(...command)}finally{committing=false}
 }
 function run(){
  if(busy||modal.open||page!=='game'||!sameTurn())return
  const {target,op,aim}=pending
  const primary=plannedPrimary(g,target,op)||plannedPrimary(g,target,weightedOrders(g,target)?.op)
  if(!primary){stop();draw();return}
  if(g.battle.target!==target)return dispatch('target',target)
  if(aim&&canPlanAim(g)){
   pending.aim=false
   return dispatch('aim')
  }
  pending=null
  dispatch(...primary)
 }
 function schedule(){
  pause()
  if(page!=='game'||!g)return
  if(g.pass){reset();return}
  if(!sameTurn())pending=null
  if(busy||modal.open||!canPlanTurn(g))return
  if(!pending&&enabled.has(g.turn))pending=job(g.battle.target)
  if(pending)timer=setTimeout(run,1000)
 }
 function begin(target,auto){
  if(!canPlanTarget(g,target))return
  pending=job(target)
  if(!pending)return
  if(auto)enabled.add(g.turn)
  draw('[data-do=takeTurnControl]')
 }
 return {
  active,begin,pause,reset,schedule,stop,
  beforeManual(op){if(!committing&&!['ready','endTurn'].includes(op))stop()}
 }
})()

function turnPlanButton(s){
 if(!canPlanTurn(s))return ''
 const live=turnPilot.active(s)
 return `<div class="turnTools" role="group" aria-label="Plan this turn">
 ${btn('turnPlan','Plan turn','turnPlanOpen subtle')}
 ${live?btn('takeTurnControl','Take control','turnPlanOpen gold'):pocket.matches?btn('commands',otherOrders(s),'subtle moreOrders'):''}</div>`
}
function planImpact(view){
 const role=view.role?' · '+view.role:''
 if(view.focus!==undefined)return '+'+view.focus+' Focus'
 if(view.ward!==undefined)return (view.ward===100?'Full ward':view.ward+' ward')+(view.strain?' · −'+view.strain+' HP':'')+role
 return view.chance+'% hit · '+view.dmg+' damage on hit'+(view.defeats?' · Lethal on hit':'')+
  (view.arc?' · Arc '+view.arc.dmg+' to '+letters[view.arc.target]:'')+
  (view.tuning?' · '+resistText(view.tuning):'')+
  (view.status?' · '+effectText(view.status)+' on hit'+(view.status.damage!=null?' · '+view.status.damage+' round-end damage':''):'')+
  (view.arcs?.length?' · Arc '+view.arcs.map(arc=>letters[arc.target]+' '+arc.damage+' dmg ('+resistText(arc)+')').join(', '):'')+role
}
function showTurnPlan(target=g.battle.target,focusTarget=false,suggest=false){
 const plan=turnPreview(g,target)
 if(!plan)return
 const h=hero(g),f=g.battle
 const targets=f.foes.flatMap((e,i)=>alive(e)?[pick('planTarget',i,letters[i]+' · '+esc(e.name),
  i===target?'chosen':'',`aria-pressed="${i===target}"`)]:[]).join('')
 const cards=plan.rows.slice().sort((a,b)=>Number(planAttacks.includes(b.op))-Number(planAttacks.includes(a.op))).map(({op,direct,success,miss,combined})=>{
  const cost=op==='skill'?' · 2 Focus':op==='element'?' · skips next round':''
  // The direct line gives the full resistance breakdown. Only repeat
  // modifiers if the Aim branch would change them, e.g. a lethal link.
  const branchImpact=view=>{
   const sameType=view.tuning?.type===direct.tuning?.type&&view.tuning?.resistance===direct.tuning?.resistance
   const sameEffects=JSON.stringify(view.status)===JSON.stringify(direct.status)&&JSON.stringify(view.arcs)===JSON.stringify(direct.arcs)
   return planImpact(sameType&&sameEffects?{...view,tuning:null,status:null,arcs:null}:view)
  }
  const details=success?(combined!==null?`<small>Aim succeeds: ${branchImpact(success)}</small>
   <small>Aim misses: ${branchImpact(miss)}</small><small>Overall with Aim: ${combined}% hit</small>`:
   op==='center'?`<small>After Aim: ${planImpact(success)}</small>`:''):''
  const anchor=op==='element'&&affinity(h)===1?`<small>Rimeglass anchors a standing ally on hit. Suggest and Auto anchor ${who(h)}.</small>`:''
  const name=op==='skill'?crew[h.id].skill:op==='element'?elements[affinity(h)].name:planNames[op]
  return `<div><b>${name}${cost}</b><small>${plan.aim===null?'Now':'Without Aim'}: ${planImpact(direct)}</small>${details}${anchor}</div>`
 }).join('')
 const options=weightedOptions(g,target),total=options.reduce((sum,row)=>sum+row.weight,0)
 const shares=options.map(({op,weight})=>planNames[op]+' '+new Intl.NumberFormat(undefined,{maximumFractionDigits:2}).format(100*weight/total)+'%').join(' · ')
 const aimShare=options.some(row=>planAttacks.includes(row.op))&&canPlanAim(g)?planWeights(g)[0]:0
 const orders=suggest?weightedOrders(g,target):null
 const auto=total?`<p>Primary selection · ${shares}<br>Aim selection before an attack · ${aimShare}%</p>
   ${orders?`<p role="status">Suggested for ${letters[target]} · ${orders.aim?'Aim then ':''}${planNames[orders.op]}</p>
    ${pick('useTurnSuggestion',target,'Use suggestion','gold wide')}`:''}
   <p id="autoScope">${g.local?'Auto stops at handoff. Weights persist.':'Auto repeats on this hero’s turns.'}</p>
   <div class="planTargets">${pick('suggestTurn',target,'Suggest')}${pick('autoTurn',target,'Auto for this hero','','aria-describedby="autoScope"')}</div>
   <p>Auto starts with this target.${g.local?'':' On later turns it uses the highlighted foe.'} It pauses for menus and End turn. Choose Take control or make a manual move to stop it.</p>`:
   `<p>${planWeights(g)?.slice(1).some(Boolean)?'No weighted primary is currently available. Choose a manual move or edit weights.':'Manual play · Weighted turns are off.'}</p>`
 dock('Plan turn · '+player(g,g.turn),`<section class="turnPlan planGrid">
  <div class="planDetail">
  ${lookout.tip('turn-plan','Selection odds pick a move. Hit odds show its chance to land.')}
  <div class="planTargets" role="group" aria-label="Preview target">${targets}</div>
  <div class="planSummary"><b>Damage on hit</b>${btn('jumpWeights','Weights ↓','subtle')}</div>
  <p>${plan.aim===null?'Secondary already spent.':'Aim · '+plan.aim+'% success · Uses your secondary. '+plan.aimEffects.join(' · ')+' on success.'}${plan.steady?' A Strike without a secondary can earn 1 Focus.':''}</p>
  <div class="planMoves">${cards}</div>
  ${target===f.target?'':pick('target',target,'Select '+letters[target]+' as battle target','wide')}
  </div><div class="planAuto"><div class="row"><b>Weighted turns</b>${pick('editTurnWeights',target,'Edit weights','subtle')}</div>
  ${turnPilot.active(g)?btn('takeTurnControl','Take control','gold wide'):''}
  ${auto}</div></section>`)
 if(focusTarget)modal.querySelector('[data-do=planTarget][aria-pressed=true]').focus()
 else if(suggest)modal.querySelector('[data-do=useTurnSuggestion]')?.focus()
 if(suggest&&pocket.matches)modal.querySelector('.planAuto [role=status]')?.scrollIntoView({block:'center'})
}
function editTurnWeights(target){
 if(!canPlanTarget(g,target))return
 const weights=planWeights(g)||[0,0,0,0,0,0]
 const fields=['Aim first (%)',...planPrimaries.map(op=>planNames[op]+' weight')]
 dock('Action weights · '+player(g,g.turn),`<section class="turnPlan">
 <p>Aim is a percentage. Available primary moves share the chance in proportion to their weights. Hit odds stay the same.</p>
 <p>Use 0 to exclude a move. Leave all at 0 for manual play.</p>
 <form class="planWeights">${fields.map((name,i)=>`<label>${name}
  <input type="number" inputmode="numeric" min="0" max="100" step="1" value="${weights[i]}" required></label>`).join('')}</form>
 <div id="weightFormat">${g.tempoRules?'Format '+(g.lootRules?15:g.rolesRules?14:13)+' · Saving updates this hero’s weights. Auto stays off until you choose it.':g.turnPlanRules?'Format 12 · planner '+g.turnPlanRules:
  '<b>Saving upgrades this voyage to format 12.</b> Older builds can’t load it. Close without saving and export first to keep a format 11 copy.'}
  ${lookout.practice?' Practice leaves your real saves untouched.':''}</div>
 <div class="row">${pick('planTarget',target,'Back')}${pick('saveTurnWeights',target,'Save weights','gold','aria-describedby="weightFormat"')}</div>
 </section>`)
}
function saveTurnWeights(target){
 if(!canPlanTarget(g,target))return
 const form=modal.querySelector('.planWeights')
 if(!form.reportValidity())return
 const settings=Array.from(form.elements,input=>input.valueAsNumber)
 turnPilot.stop()
 action(g,['turnWeights',settings])
 auto=storeRun()
 draw()
 // Saving replaces the underlying buttons while the dialog stays open.
 modal.launcher=app.querySelector('[data-do=turnPlan]')
 showTurnPlan(target)
 modal.querySelector('[data-do=editTurnWeights]').focus()
}
