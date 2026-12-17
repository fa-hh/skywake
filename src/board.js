const labels={cache:'Salvage',inn:'Sky camp',wild:'Wild isle',shop:'Outfitter',fight:'Ambush',site:'Beacon',boss:'Final foe',start:'Windrest',done:'Charted isle'}
function tileName(s,i){
 const t=tales[s.story]
 return i===port?'Windrest':sites.includes(i)?t.sites[sites.indexOf(i)][0]:i===gate?t.place:s.land[i]==='fight'?foe(s,i).name:labels[s.land[i]]
}
function tileInfo(s,i){
 const t=tales[s.story],k=kind(s,i),need=modes[s.mode].need-s.marks.length
 return {
  site:`Defeat the ${foe(s,i).name} and its escort to earn a beacon and choose a crew upgrade.${s.mode===2?" Bounty of 8 gold.":""}`,
  boss:unlocked(s)?t.encounter+" "+traits[s.story]:`Secure ${need} more beacon${need===1?'':'s'} to open the way east.`,
  cache:'Pick through the wreckage for 6 gold or two healing tonics.',
  inn:'Restore up to 20 HP each, or brew tea and recover 6 HP.',
  shop:'Spend gold on stronger weapons, healing tonics or armour. One trade per stall.',
  fight:`Defeat two foes for 4 gold, gear and a tonic.`,
  wild:'Forage for 2 gold. No enemies here.',
  done:'Safe passage. You have already explored this island.'
 }[k]
}
function atlas(s,sel){
 const hex='M0 -62L54 -31V31L0 62L-54 31V-31Z',rnd=rng(s.seed)
 function pine(x,y,k){
  return group(x,y,k,P('M-3 -3V6H3V-3','#413e30')+P('M0 -37L-11 -16H-6L-15 -2L0 2L15 -2L6 -16H10Z','#123e40')+P('M0 -37L1 -20L-5 -18L0 -18V2L-15 -2L-6 -16H-11Z','#419474')+P('M0 -37V-29L-8 -21Z','#b8d476'))
 }
 const chest=P('M-26 -21L-15 -30H16L26 -20V10L0 17L-26 10Z','#713722','#172a30',3)+P('M-24 -20L-14 -28H15L23 -21L0 -16Z','#f78e36')+P('M-24 -8L0 -2L25 -8M-16 -23V10M15 -22V10M0 -16V3','none','#ffcb5c',4)+C(0,-2,5,'#fff895')
 const fire=P('M-36 11L-12 -37L21 -30L42 8L4 18Z','#ffe093','#1b3937',2)+P('M-11 -34L23 -30L42 8L6 18Z','#b45234')+P('M-30 10L-12 -27L-1 16Z','#362834')+P('M-35 22L-21 17L-26 8L-19 9L-17 -5L-10 10L-6 7L-7 19L-14 24Z','#ff6229')+P('M-22 20L-17 8L-12 21Z','#fff391')
 const hut=P('M-27 12V-18L5 -25L29 -16V9L0 20Z','#6d402e','#263733',3)+P('M-27 1L0 10L29 0V10L1 20L-27 12Z','#f8b459')+
 seq(6,i=>P(`M${-36+i*12} -10l${i<3?10:4} -24 9 2 ${i<3?-7:-1} 22q-5 9 -12 0`,i%2?'#ffe9b7':'#cf4228'))+C(5,-30,10,'#ffc752','#62362a',2)+P('M5 -37L9 -30L5 -23L1 -30Z','#945123')
 function tower(x,y,k){return group(x,y,k,P('M-14 5L-9 -34L-13 -38L-10 -52L0 -65L10 -52L13 -38L9 -34L14 5L0 10Z','#233449','#132b38',2)+P('M-14 4L-9 -34L-1 -31L0 9Z','#ffc779')+P('M-13 -51L0 -67L13 -51L0 -47Z','#dc4328')+P('M-10 -49L0 -46L10 -49V-39L0 -36L-10 -39Z','#ffea80')+P('M-6 6V-6L-1 -9L2 -6V8Z','#142939'))}
 const towers=tower(-21,2,.97)+tower(21,3,.97)+tower(0,14,1.3)+P('M0 -69V-85L30 -78L0 -73Z','#ec5536')
 const beacon=tower(0,13,.97)+C(0,-49,33,url('lamp'))+P('M0 -75L10 -57L0 -39L-10 -57Z','#fff8a8','#975030',2)
 const blade=P('M-16 16L-30 2M-22 9L14 -27L24 -30L21 -20L-16 16Z','#f6e8cd','#2b1d30',3)+P('M-25 12L-7 -4M-23 -4L-9 10','none','#ffb33f',5)
 const fight=C(0,-6,25,'#9b3429','#422331',3)+mirror(blade)
 const terrain=['#40796b','#609560','#86a75b','#ca9b53']
 let faces='',rim='',objects='',badges=''
 for(let i=0;i<33;i++){
  const {x,r,ref}=cells[i],u=65+x*110,v=87+r*95,k=kind(s,i),here=s.pos===i,next=near(i,s.pos),chosen=i===sel,lock=i===gate&&!unlocked(s)
  const safe=k==='done',top=k==='boss'?'#764c61':k==='site'?'#db9950':k==='fight'?'#b46c48':safe?'#51807c':terrain[rnd(4)]
  faces+=group(u,v+8,1,P(hex,'#172a32','#0e252e',3)+P('M0 62L54 31V15L0 48Z','#334545'))
  let shrubs=seq(12,j=>{let xx=rnd(80)-40,yy=rnd(49)-18;return P(`M${xx} ${yy}l-4 -6 6 3 3 -5 1 7Z`,j%2?'#16433e55':'#f3db823b')})
  faces+=group(u,v,1,P(hex,top,'#0e2931',2)+P('M0 -60L51 -30L12 -7L-53 15L-53 -30Z','#fff7a425')+P('M-50 30L0 59L51 30L51 3L6 35L-29 13Z','#1839373d')+shrubs+P('M-51 -29L0 -59L50 -29','none','#fce19e85',2))
  const trees=pine(-32,-7,.46+rnd(47)/100)+pine(32,0,.4+rnd(47)/100)
  let art={site:beacon,inn:fire,shop:hut,cache:chest,fight,boss:towers,done:P('M-2 15V-35','none','#193337',4)+P('M0 -35L28 -26L0 -16Z','#8affdc'),wild:pine(-12,5,1.27)+pine(10,11,1)+pine(-24,14,.63)}[k]
  objects+=group(u,v,here?1:.99,here?E(0,14,43,12,'#0e282c88')+`<use data-ship href="#airship" transform="translate(-59 -58) scale(.18)"/>`:trees+art)
  const color=chosen?'#fffbd1':next?'#ffde84':here?'#90ffea':''
  if(color)rim+=group(u,v,.945,P(hex,'none',color,chosen?6:next?3:4,chosen?'':next?'stroke-dasharray="8 4"':''))
  const tag=here?'YOU':k==='boss'?lock?'LOCKED':'FINAL':k==='site'?'BEACON':k==='fight'?'FIGHT':''
  if(tag)objects+=group(u,v+29,1,`<g class="hexname"><rect x="-32" y="-10" width="64" height="19" rx="4" fill="${here?'#0c353b':k==='site'?'#563510':'#4c1f2c'}"/><text y="4.5" text-anchor="middle" fill="#fff5c9" font-size="12" font-weight="700">${tag}</text></g>`)
  badges+=group(u,v,1,`<path role="button" class="tile" data-do="hex" data-i="${i}" tabindex="${i===sel?0:-1}" aria-pressed="${chosen}" aria-label="${ref}, ${tileName(s,i)}, ${labels[k]}${here?', your ship':next?', adjacent':''}" d="${hex}" fill="transparent"><title>${ref} · ${tileName(s,i)} · ${labels[k]}</title></path>`)
 }
 return svg('0 0 790 544',faces+rim+objects+badges,'atlas')
}
