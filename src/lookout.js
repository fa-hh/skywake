// Companion preferences live outside the command log and all portable saves.
// A replay with a save in progress uses a separate in-memory voyage.
function makeLookout(returning){
 const key='skywake-lookout-v1'
 let prefs
 try{prefs=JSON.parse(localStorage.getItem(key))}catch{}
 const dismissed=new Set(Array.isArray(prefs?.dismissed)?prefs.dismissed:[])
 let hints=prefs?.hints!==false,finished=prefs?.finished===true
 let touring=!returning&&!finished,practice=false,continuing=prefs?.continuing===true
 const remember=()=>{
  try{localStorage.setItem(key,JSON.stringify({hints,finished,continuing,dismissed:[...dismissed]}))}catch{}
 }
 function finish(){
  finished=true
  touring=continuing=false
  remember()
 }
 function launch(kind){
  // Restoring an imported save or bookmark must never join a previous tour.
  if(kind==='new')touring=touring&&fair(setup)
  else touring=kind==='resume'&&continuing
  practice=kind==='new'&&touring&&!!saved
  if(!touring||practice)finished=true
  continuing=touring&&!practice
  remember()
 }
 function lesson(n,words){
  if(!touring)return ''
  return `<aside data-lesson="${n}" class="micaNote" aria-label="First voyage tutorial">
   ${micaPortrait()}<div id="micaCue" role="status"><div class="micaBy">Mica <span>· ${n} of 4</span></div>${words}</div>
   ${btn('skipTour',n===4?'Done':'Skip','micaClose','aria-label="'+(n===4?'Finish tutorial':'Skip tutorial')+'"')}</aside>`
 }
 function tip(topic,words){
  if(!hints||dismissed.has(topic))return ''
  return `<aside class="micaTip" data-tip="${topic}">${micaPortrait()}<div><b>Mica</b> · ${words}</div>
   ${btn('dismissHint','Got it','micaClose','aria-label="Got it, dismiss this hint"')}</aside>`
 }
 function toggle(){
  return btn('toggleHints',`Hints <span>${hints?'on':'off'}</span><i aria-hidden="true"></i>`,'hintSwitch','aria-pressed="'+hints+'" aria-label="Storyteller hints"')
 }
 function link(){
  return btn('replayTour',ico('compass',19)+'Replay tutorial','replayTour')
 }
 function bind(){
  const note=app.querySelector('[data-lesson]')
  if(!note)return
  const op=['','fair','recruit','sail','intent'][note.dataset.lesson]
  const target=app.querySelector('[data-do="'+op+'"]')
  target.classList.add('micaTarget')
  target.setAttribute('aria-describedby','micaCue')
 }
 // The header can scroll out on a short phone. Keep the forecast and
 // shortcuts together, including on a reload before the first order.
 function frameBattle(){
  const note=app.querySelector('[data-lesson="4"]')
  if(note&&pocket.matches){
   const keys=app.querySelector('.deckKeys')
   keys.scrollIntoView({block:'nearest'})
   if(note.getBoundingClientRect().top<0)note.scrollIntoView({block:'start'})
  }
  return !!note
 }
 function refreshHints(){
  remember()
  // Only landing and research have hints outside a dialog. Preserve the
  // underlying renderer, keyboard focus and the open dialog elsewhere.
  if(page==='game'&&!g.pass&&['landing','research'].includes(g.phase))draw()
  for(const button of document.querySelectorAll('[data-do=toggleHints]')){
   button.setAttribute('aria-pressed',String(hints))
   button.querySelector('span').textContent=hints?'on':'off'
  }
 }
 function handleGuide(op,el,key){
  const dialog=modal.open
  switch(op){
   case 'dismissHint':{
    const note=el.closest('[data-tip]')
    dismissed.add(note.dataset.tip)
    remember()
    note.remove()
    // Removing a focused hint button can drop pointer focus onto the page.
    if(key||note.dataset.tip==='turn-plan'){
     const next=dialog?modal.querySelector('button'):app.querySelector('[data-do=enter],[data-do=study]')
     next?.focus()
    }
    break
   }
   case 'toggleHints':
    hints=!hints
    refreshHints()
    break
   case 'resetHints':
    dismissed.clear()
    hints=true
    refreshHints()
    modal.querySelector('[data-do=toggleHints]').focus()
    break
   case 'replayTour':
    touring=true
    practice=false
    go('home')
    app.querySelector('[data-do=fair]').focus({preventScroll:true})
    break
   case 'skipTour':{
    const next=app.querySelector('.micaTarget').dataset.do
    finish()
    draw()
    const target=app.querySelector('[data-do="'+next+'"]')
    if(key)target?.focus({preventScroll:true})
    if(page==='game')window.scrollTo(0,0)
    else target?.scrollIntoView({block:'nearest'})
    break
   }
   default:return false
  }
  return true
 }
 return {get active(){return touring},get practice(){return practice},
  lesson,tip,link,toggle,bind,frameBattle,launch,finish,handleGuide,
  leave(){if(page==='game'){finish();practice=false}},
  beforeAction(op){
   if(touring&&g.phase==='battle'&&!g.pass&&!['target','pace'].includes(op))finish()
  }
 }
}

// Mica, a puffin lookout with a brass telescope, a star badge and a coral scarf.
function micaPortrait(){
 return `<svg class="mica" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
  <circle cx="47" cy="49" r="42" fill="#133650" stroke="#90d5d3" stroke-width="2"/>
  <path fill="#38879a" d="M7 56L20 50 32 58 47 51 84 54Q79 90 47 90T7 56"/>
  <path fill="#ffe5a0" d="M17 33l2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM74 12l1.5 4.5L80 18l-4.5 1.5L74 24l-1.5-4.5L68 18l4.5-1.5Z"/>
  <g stroke="#08192f" stroke-width="2.6" stroke-linejoin="round">
   <path fill="#122843" d="M19 80Q19 63 26 58Q16 42 27 27L57 23Q71 28 70 46L62 60 74 81Q49 101 19 80Z"/>
   <path fill="#fff1cb" d="M27 81Q33 69 44 66L60 66 66 85Q46 94 27 81Z"/>
   <path fill="#f35f42" d="M27 57Q42 68 64 54L67 65Q59 73 38 70L25 84 25 74 12 77 24 65Z"/>
   <path fill="#ffb452" stroke="none" d="M25 63Q44 72 65 60L65 63Q45 74 25 65Z"/>
   <g class="micaHead">
    <path d="M29 46Q31 25 52 33Q66 27 68 48L59 56Q48 65 36 57Z" fill="#fff5d8" stroke="none"/>
    <path fill="#ffac46" d="M58 42Q75 34 85 51Q76 59 59 55L55 52Z"/>
    <path fill="#f2543e" stroke="none" d="M72 42Q79 44 83 51L72 55Q75 48 72 42Z"/>
    <path d="M59 51Q69 53 83 50" fill="none" stroke-width="1.8"/>
    <circle cx="46" cy="45" r="7" fill="#1d5161" stroke="#ec9a48" stroke-width="3"/>
    <circle cx="48" cy="44" r="3.5" fill="#041225" stroke="none"/><circle cx="49" cy="43" r="1.8" fill="white" stroke="none"/>
    <path fill="#e1ffed" d="M24 28Q10 19 32 10Q54 0 64 19L62 24 31 33Z"/>
    <path fill="#076076" d="M22 24L61 15 64 25 25 34Z"/>
    <path fill="#152747" d="M41 30Q57 37 74 25L60 22Z"/>
    <path fill="#ffcf71" stroke-width="1" d="M47 13L50 20 57 21 51 25 51 32 46 27 39 30 42 23 37 19 44 19Z"/>
   </g>
   <g transform="rotate(-24 66 73)">
    <path fill="#9d6040" d="M42 67H85V78H42Z"/><path fill="#ffca6c" d="M56 65H81V80H56ZM78 62H88V83H78Z"/>
    <ellipse cx="88" cy="72.5" rx="4" ry="10" fill="#85e0d9"/>
    <path d="M64 67H72V78H64Z" fill="#1e4156" stroke="none"/>
   </g>
   <path fill="#184668" d="M26 69Q33 82 54 72Q55 85 35 85L27 83"/>
  </g></svg>`
}
