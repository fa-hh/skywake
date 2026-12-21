// The last hour of night. A brass observatory roosts above a migrating sky whale.
// All ornamental randomness is local to the illustration, never the voyage.
function nightPalette(){
 return `<defs>
 ${grad('oceanNight','080e25 142959 304c7a 636099 ff8767 ffc577 3b687a 10203a')}
 ${grad('moonGold','fffede fff5b2 ffe198 ffa463')}
 ${grad('leviathan','97ffff 286d8f 153f62 1c2856 0b1e36')}
 ${grad('caudal','326184 152841 102340 101838')}
 ${grad('china','ffe4ae 87dcd5 3c8499 314466')}
 ${grad('sapphire','84ffe5 4fcdcd 226089 193856')}
 ${grad('portico','695d79 293155 091833')}
 ${grad('vermilion','ffda79 f58046 c73537 5b1d3b')}
 ${grad('fogs','fc9978 d76561 885175 503d66')}
 ${grad('waves','6288ad 254069 111a36 0b152d')}
 <radialGradient id="tideHalo"><stop stop-color="#fffab6"/><stop offset=".45" stop-color="#ffac53" stop-opacity=".48"/><stop offset="1" stop-color="#ff806f" stop-opacity="0"/></radialGradient>
 <radialGradient id="tideGlow"><stop stop-color="#effffc"/><stop offset=".31" stop-color="#5fffec" stop-opacity=".66"/><stop offset="1" stop-color="#2fffee" stop-opacity="0"/></radialGradient>
 </defs>`
}
function poleStar(x,y,k=1){
 return group(x,y,k,P('M0 -21Q1 -2 14 0Q1 2 0 21Q-1 2 -14 0Q-1 -2 0 -21Z','#ffebac')+C(0,0,4,'#fffada'))
}
function tideTower(x,y,k,light,flag=false){
 const dark='#121631',c=light?'#ffc472':'#96e9f2',paint=light?'vermilion':'sapphire'
 return group(x,y,k,
  P('M-25 0L-19 -100H19L25 0Z',url('portico'),dark,3)+P('M-25 -5L-19 -100H-9L-17 -5Z','#7e5563')+
  P('M-32 -88Q-10 -105 0 -162Q9 -105 32 -88Q0 -79 -32 -88Z',url(paint),dark,3)+
  P('M-32 -88Q0 -79 32 -88M-23 -34H23M-21 -69H21','none',c,2)+
  P('M0 -160V-175','none',dark,2)+C(0,-174,4,c)+
  (flag?P('M0 -171Q38 -175 68 -158L54 -156L63 -145Q29 -162 0 -154Z','#f54844',dark,2):'')+
  seq(3,i=>seq(2,j=>P(`M${j?3:-13} ${-50+i*18}v-9l5 -5 5 5v9Z`,j||i!==1?'#fff5b3':'#d68459')))+
  C(0,-55,31,url('tideHalo')))
}
function bellPort(){
 const midnight='#101c38',bronze='#ec9c56',brass='#ffdf8a'
 const strand=(x,y,n,h)=>group(x,y,1,P(`M0 0Q${n/2} ${2*h} ${n} 0`,'none',midnight,2)+
  seq(12,i=>{
   const t=i/12
   return group(n*t,4*h*t*(1-t),1,i%3?P('M-4 0L4 0L0 10Z',i%2?'#e35239':brass):C(0,5,10,url('tideHalo'))+C(0,5,3,'#ffffec'))
  }))
 return group(0,0,1,
   seq(17,i=>tideTower(170+i*26,353+Math.cos(i)*8,.24+.26*(1+Math.sin(i*37)),i%2))+
   tideTower(247,340,.94,true,true)+tideTower(449,340,1.14,false,true)+tideTower(521,362,.78,true)+
   group(344,328,1,
    P('M-52 -16Q-31 -53 -34 -155H34Q32 -53 52 -16Z',url('portico'),midnight,4)+
    P('M-25 -24L-16 -138H16L25 -24Z',midnight,brass,2)+
    P('M-42 -129L-43 -182L-6 -204L43 -182L42 -129Z',midnight,bronze,3)+
    seq(5,i=>P(`M${-36+i*15} -138v-26l6 -9l6 9v26Z`,'#fff4c0'))+
    P('M-54 -179Q-9 -209 0 -269Q12 -207 54 -179Q0 -167 -54 -179Z',url('vermilion'),midnight,4)+
    P('M0 -266V-293M-52 -179Q0 -165 52 -179','none',brass,3)+poleStar(0,-293,.91)+
    C(0,-97,48,midnight,bronze,5)+C(0,-97,40,'#235073',brass,1.8)+
    seq(12,i=>group(0,-97,1,P('M0 -30V-37','none',brass,4,`transform="rotate(${30*i})"`)))+
    group(0,-97,1,'<g class="hourHand">'+P('M-17 -16L0 0L0 -29','none',brass,4)+C(0,0,6,brass)+'</g>')+
    C(0,-155,47,url('tideHalo')))+
   strand(129,261,218,49)+strand(368,217,233,72)+
   seq(14,i=>tideTower(131+i*35,379+Math.cos(i*.47)*14,.29+.16*(1+Math.cos(i*13.4)),i%2===0))+
   P('M110 358Q324 271 631 363L600 393L170 399Z',midnight,bronze,4)+
   P('M123 357Q324 282 610 362','none',brass,4)+
   seq(23,i=>C(146+20*i,336+.00091*(i*20-212)**2,4,brass)))
}
function tidekeeper(){
 const ink='#0b1831',mint='#99fcdf',gold='#ffd77d'
 const trace=(d,w=2,c=mint)=>P(d,'none',c,w)
 const token=(x,y,k)=>group(x,y,k,
   C(0,0,27,ink,gold,5)+C(0,0,22,'#137283',ink,3)+
   P('M0 -23L12 0L0 23L-12 0Z',mint)+C(0,0,4,'#fffae7'))
 const fin=(far=false)=>P('M0 0Q36 105 145 146Q301 213 357 182Q237 165 186 74Q112 -13 0 0Z',
   far?'#152b4d':url('caudal'),ink,5)+
   trace('M18 7Q63 115 173 149L270 176Q207 155 150 102Q96 29 18 7',3,far?'#3573a0':mint)+
   seq(5,i=>trace(`M${49+i*19} ${37+i*7}q38 72 ${86+i*8} ${83+i*4}`,2,far?'#3571a1':'#4ebecc'))
 return `<g stroke-linecap="round" stroke-linejoin="round">`+
  group(226,510,.91,'<g class="farFin">'+fin(true)+'</g>')+
  group(821,454,1,'<g class="flukes">'+group(0,0,1,
   P('M-71 17C64 -22 52 -117 66 -168C78 -207 119 -224 130 -256C171 -205 136 -143 108 -110C176 -157 230 -98 259 -102C240 -41 176 -55 140 -57C78 -62 60 49 -46 67Z',url('caudal'),ink,5)+
   P('M-44 25Q69 -30 74 -158Q77 -201 127 -241Q115 -202 104 -167Q84 -86 95 -93Q159 -129 240 -94Q146 -98 93 -51L39 16Z',url('sapphire'))+
   trace('M-74 35Q73 4 99 -145M100 -72Q144 -102 232 -85',3)+
   seq(9,i=>C(86+4*i,-130-10*i,3,mint)))+'</g>')+
  bellPort()+
  P('M28 461C69 365 222 327 371 333C553 340 695 499 845 432L801 491C687 582 551 610 394 596C260 603 174 612 80 566Q9 542 28 461Z',url('leviathan'),ink,6)+
  P('M38 497C187 536 247 504 390 527Q590 554 817 475Q629 618 390 597Q171 640 73 562Q42 540 38 497Z',url('china'),ink,4)+
  seq(14,i=>trace(`M${66+i*29} ${513+(i>10?11:0)}q${9+i*2} ${32+Math.min(i*10,49)} ${36+i*4} ${52+Math.min(i*7,33)-Math.max(0,i-8)*3}`,3,'#336c81'))+
  P('M36 495Q157 528 250 492Q339 462 392 510Q278 485 243 518Q150 540 36 511Z',ink)+
  trace('M48 455C129 362 289 365 392 372Q545 386 687 447Q502 371 331 350C212 341 69 377 48 455Z',4,'#96eddb')+
  trace('M70 440Q172 396 292 407T552 423Q457 440 380 465M419 490Q509 550 771 481',3,'#6cdbd5')+
  seq(24,i=>C(77+i*22,431+Math.cos(.29*i+.7)*25+Math.sin(i*72)*5,i%3?2:5,i%4?mint:gold))+
  seq(4,i=>C(451+26*i,451+i*7,7,'none',gold,2.4))+
  P('M147 481Q202 412 266 461Q209 454 147 481Z',ink)+
  C(212,461,27,ink,gold,4)+C(212,461,19,'#079aab',mint,3)+C(207,458,13,ink)+C(201,453,5,'#fbfff4')+
  C(213,462,64,url('tideGlow'))+C(207,458,12,ink)+C(203,454,5,'white')+
  trace('M92 466L137 453M77 478L128 467M281 429L308 443L296 472L270 484',4,gold)+
  trace('M20 494Q-32 558 112 601Q201 624 264 654M38 504Q-23 540 47 587T218 657',3,'#99ffe6')+
  group(345,490,1.08,'<g class="nearFin">'+fin()+'</g>')+
  trace('M307 339Q282 471 374 509Q422 468 419 341M323 339Q300 454 375 494Q407 460 406 341',4,gold)+
  token(371,493,1.34)+'<g class="plumb">'+trace('M371 527L371 590',3,gold)+
  group(371,598,.58,token(0,0,1)+P('M0 24L-14 66L0 108L14 66Z',gold))+'</g>'+
  seq(5,i=>{const x=540+i*41
   return group(x,416+Math.sin(.61*i)*30,1,P('M-6 0L5 -12L12 1L0 12Z',i%2?'#ffcd72':mint))})+
  '</g>'
}
function migratingStars(seed=763){
 const rnd=rng(seed)
 return seq(270,i=>{const x=rnd(1690),y=rnd(620)
  return i%27===0?poleStar(x,y,.25+rnd(60)/100):C(x,y,.2+rnd(19)/10,i%3?'#fffbd8':'#8de6ed')})
}
function spray(seed,shade,edge){
 const rnd=rng(seed)
 return seq(38,i=>{
  const x=i*52-133,y=10+rnd(100),size=30+rnd(127)
  return group(x,y,size/70,P('M-120 36Q-90 22 -75 29Q-57 -6 -37 1Q-30 -36 2 -31Q33 -34 55 5Q87 3 98 18Q163 25 225 66H-150Z',shade)+
    P('M-68 17Q-30 -1 -26 -12L-33 12Q18 7 28 24Q-24 13 -68 17',edge))
 })
}
function dialMoon(x,y,r){
 return group(x,y,r/300,C(0,0,532,url('tideHalo'))+C(0,0,300,url('moonGold'))+
  seq(3,i=>C(0,0,327+i*14,'none','#fee4b4',i===1?2:1))+
  seq(100,i=>P(`M0 -327V${i%5?-335:-354}`,'none','#ffe892',i%5?1:3,`transform="rotate(${3.6*i})"`))+
  seq(10,i=>group(0,0,1,P('M0 -320L-7 -355L0 -384L7 -355Z','#ffde93', '#ffe4ae',2,`transform="rotate(${i*36})"`))))
}
function tideSky(){
 const rand=rng(90)
 return `<svg width="0" height="0" aria-hidden="true">${nightPalette()}</svg><div id="dusk"><svg width="100%" height="100%" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`+
 P('M0 0H1600V1000H0Z',url('oceanNight'))+migratingStars()+
 seq(4,i=>P(`M${1180-i*140} 0l-470 360 481 -360`,'#aefff7','none',0,'opacity=".36"'))+
 dialMoon(1121,448,253)+
 group(0,0,1,seq(100,i=>{const y=418+rand(278),x=rand(1600)
  return P(`M${x} ${y}q137 -19 196 -10Z`,'#ffffca')}),'opacity=".39"')+
 group(0,557,1,spray(515,'#cc6f7a','#ffc383'))+
 P('M0 644H1600V1000H0Z',url('waves'))+
 seq(165,i=>{const x=920+rand(394)+rand(214)-131,y=645+rand(280)
  return P(`M${x} ${y}q${rand(162)+16} ${-rand(10)} ${rand(153)+80} -2Z`,i%3?'#ffc583':'#ff8196','none',0,`opacity="${(925-y)/344}"`)})+
 group(0,692,1,spray(7432,'#30466c','#7684a5'))+
 group(0,807,1,spray(17,'#162340','#345078'))+
 P('M0 912H1600V1000H0Z','#101d37')+
 group(0,874,1,spray(4618,'#0e1a34','#202b4a'))+
 seq(65,i=>C(rand(1600),rand(670)+260,rand(6)*.61,'#ffecbc'))+
 '</svg></div>'
}
function arrivalArt(){
 return `<svg class="sentinel" viewBox="-20 0 1120 820" aria-hidden="true">
 <g class="tideBody">${tidekeeper()}</g>
 ${seq(12,i=>{const x=700+Math.cos(i*12.7)*159+Math.sin(i*53)*148
  return group(x,43+Math.cos(i*12)*104+i*29,.26+(i%5)*.11,P('M-32 0Q-15 -13 1 -11L24 -3L36 -14L33 13L23 5Q-11 20 -32 0Z','#14304c','#71f6dc',2)+C(-21,-2,2,'#ffcd76'))})}
 <g class="tideSkiff">${group(21,645,.32,'<use href="#airship"/>')}</g>
 </svg>`
}
// Painted route banners. Distinct architecture, hazards and time of night
// indicate where the same crew is headed. The art has no hit targets.
function portPainting(floor,route,ending=false){
 const dusk=ending?route?'#724165':'#325b74':[['#1d2249'],['#1b4360','#3d244e'],['#081a46','#5a2a3d'],['#102e54','#4b2455']][floor][route]
 const sea=route?'#e68462':'#6dc8cf'
 const gold='#ffe293',ink='#10182f',rnd=rng(54+floor*7+route)
 const tower=(x,k)=>tideTower(x,182,k,route)
 const starGlass=(x,y,k)=>group(x,y,k,
   P('M-42 17L0 -176L40 17Z',url('sapphire'),ink,3)+
   P('M-38 10L0 -171L4 -11L26 10Z',url('china'),gold,2)+P('M-48 12L4 -11L49 12Z',ink,sea,3))
 const rocket=(x,y,k)=>group(x,y,k,
  P('M-49 14V-22L-21 -69V-91Q-25 -172 0 -211Q29 -183 22 -91V-69L49 -22V14L21 -7H-22Z',url('vermilion'),ink,4)+
  P('M-21 -50H20L14 -9H-14Z',ink,gold,2)+C(0,-100,16,ink,gold,4)+C(0,-100,10,sea))
 const dial=(x,y,k)=>group(x,y,k,
   C(0,0,85,ink,sea,7)+C(0,0,73,'#193458',gold,2)+compass(71,gold)+
   seq(16,i=>group(0,0,1,P('M-6 -86V-96H6V-86',gold,ink,2,`transform="rotate(${22.5*i})"`))))
 let body
 const boat=group(0,0,1,'<use href="#airship"/>')
 if(!floor||ending){
  body=group(405,-28,.392,tidekeeper())+group(190,72,.25,boat)
  if(ending&&route)body+=P('M131 104L961 -22V22L131 106Z','#ffeda4','none',0,'opacity=".71"')+C(131,105,73,url('tideHalo'))
 }else if(floor===1){
  body=seq(9,i=>starGlass(96+i*94,205,.18+rnd(81)/100))
  body+=route?group(437,36,.5,'<g transform="rotate(21 182 175)">'+boat+'</g>'):dial(390,105,.87)+dial(617,117,.61)
 }else if(floor===2){
  body=seq(7,i=>rocket(200+i*97,208,.26+rnd(72)/100))
  if(route)body+=seq(4,i=>dial(250+i*164,183,.55+i*.04))
  else body+=group(422,19,.43,boat)
 }else{
  body=seq(5,i=>dial(163+i*149,132,.72+.61*Math.sin(i*.76)))
  body+=route?P('M437 121L363 -10H553L483 121Z','#ffdb71','none',0,'opacity=".58"')+tower(460,.89)+C(460,51,100,url('tideHalo')):dial(460,98,.92)
 }
 return svg('0 0 920 226',
  P('M0 0H920V226H0Z',dusk)+
  group(0,0,.61,migratingStars(592+floor))+
  dialMoon(route?245:595,110,ending?128:93)+
  group(0,0,1,seq(12,i=>tower(i*89,.1+rnd(42)/100)),'opacity=".65"')+
  P('M0 171H920V226H0Z','#071733')+
  seq(72,i=>P(`M${rnd(890)} ${172+rnd(54)}l${12+rnd(87)} -2h-18Z`,sea,'none',0,'opacity=".55"'))+
  body+tower(70,1.1)+tower(870,.93)+tower(32,.62)+tower(801,.54)+
  P('M0 135L63 174L139 197L223 226H0ZM920 131L885 169L712 226H920Z',ink)+
  seq(4,i=>poleStar([194,371,553,720][i],rnd(78)+25,.56)))
}
