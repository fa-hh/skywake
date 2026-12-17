const $=s=>document.querySelector(s),seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),group=(x,y,k,body,more='')=>`<g transform="translate(${x} ${y}) scale(${k})" ${more}>${body}</g>`,
P=(d,c='none',s='none',w=1,attr='')=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" ${attr}/>`,
C=(x,y,r,f,s='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`,
E=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`,
svg=(v,body,cl='')=>`<svg viewBox="${v}" class="${cl}" ${cl==='atlas'?'role="group" aria-label="Island chart. Use the arrow keys to select a hex."':'aria-hidden="true" focusable="false"'} xmlns="http://www.w3.org/2000/svg">${body}</svg>`,
grad=(id,colors,radial=false,diag=false)=>`<${radial?'radial':'linear'}Gradient id="${id}" ${radial?'':`x2="${diag?1:0}" y2="1"`}>${colors.split(' ').map((c,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`).join('')}</${radial?'radial':'linear'}Gradient>`,
url=id=>`url(#${id})`
function rng(seed){return n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}}
function compass(r=100,c='#ffdf95',face=true){
 return group(0,0,r/100,C(0,0,66,'none',c,1.5)+C(0,0,77,'none',c,1)+seq(32,i=>P(`M0 -77V${i%4?-70:-60}`,'none',c,i%4?1:3,`transform="rotate(${i*11.25})"`))+(face?seq(8,i=>`<g transform="rotate(${i*45}) scale(${i%2?.62:1})">${P('M-16 0L0 -100 16 0Z',c)}${P('M0 0V-97L15 0Z','#774322')}</g>`)+C(0,0,12,'#132f3d',c,4):''))
}
function zephyr(){
 const ink='#102638',dark='#0b1c2a',wood='#90402a',gold='#ecaa4e',light='#ffdf8a',red='#bf3822',flame='#fa692b';
 let line=(d,w=2,c=ink)=>P(d,'none',c,w);
 const flag=(x,y,k)=>group(x,y,k,P('M0 0 Q-50 -18 -101 6T-223 6Q-180 25 -124 22L-145 31Q-77 36 -55 20L0 21Z',red)+P('M0 0 Q-50 -18 -101 6T-223 6Q-160 24 -96 11T0 8Z',flame))
 let ropes=seq(6,i=>line(`M${137+61*i} 165 L${220+40*i} ${340-i*3} L${310+i*30} 196`,2))+line('M100 178L302 369L484 199M160 358L469 183M104 162L583 293L421 359M240 160L95 338L244 330');
 return `<g stroke-linejoin="round">`+flag(155,162,.95)+flag(202,332,.72)+flag(160,280,1.35)+ropes+
 P('M220 130Q124 120 59 20Q137 39 186 63L229 95M173 166L54 246L200 218',ink,gold,3)+
 P('M79 34L186 71L196 103ZM98 225L168 183L194 211Z',red)+
 P('M121 126Q145 33 310 25Q487 12 552 101L578 103L547 117 Q502 212 316 222Q174 231 121 148Z',url('silk'),ink,5)+
 P('M123 127Q183 50 352 39Q475 32 548 99Q426 51 324 66T123 127',url('sailglow'))+
 P('M125 131Q312 42 551 104 Q332 73 125 142Z','#4f9a9d')+
 P('M122 143Q310 169 552 106Q498 211 320 223Q154 218 122 143Z',ink)+
 P('M126 145Q324 197 554 110Q368 225 126 145Z','#22526a')+
 seq(4,i=>line(['M123 135Q295 96 548 105','M129 150Q298 238 537 124','M138 157Q308 277 511 147','M121 133Q180 42 321 27Q493 16 554 103'][i],2,i==3?light:gold))+
 seq(6,i=>{let x=[197,242,285,381,433,480][i],y=[56,39,29,25,32,49][i],a=[-54,-44,-29,41,52,55][i];return line(`M${x} ${y}q${a} 82 4 ${[142,175,192,188,168,132][i]}`,i==2||i==3?7:3,gold)})+
 P('M485 50Q542 62 566 101L615 100L565 110 Q532 163 472 176Q513 154 525 124L477 142L529 105L477 83L525 88Z',ink,gold,4)+
 P('M526 74L558 98L585 101L543 104Z',light)+
 P('M117 128L67 138L125 146L180 166L145 136L179 99Z',dark,gold,3)+
 group(335,121,1,C(0,0,55,ink,gold,4)+compass(68,light))+
 line('M181 190Q334 259 487 171L465 191Q344 259 211 213Z',7,ink)+
 seq(11,i=>line(`M${187+i*27} ${194+35*Math.sin(i*.32)-i*1.6}l8 13 14 -11`,2,light))+
 line('M94 172L216 368M171 202L275 367M261 229L273 370M430 201L412 373M509 161L445 353M552 125L513 325M494 318L571 216M352 230L354 365',3)+
 P('M259 254L99 311Q152 274 154 223Q209 263 259 254Z',url('ember'),ink,3)+P('M255 255L137 291L169 275Z',light)+
 P('M491 183Q533 221 563 215Q527 250 522 306Q461 276 423 286Q468 248 491 183Z',url('ember'),ink,3)+
 P('M491 192Q481 248 447 278L508 289Q478 281 460 279Q504 231 491 192Z',light)+
 P('M355 230Q376 266 429 284L367 322Z',red,ink,3)+
 P('M279 245L195 345L267 319Z',url('ember'),ink,3)+
 line('M204 350V244M370 360V271M524 319V249',4)+flag(205,245,.47)+flag(525,249,.33)+
 P('M134 303L245 304L262 330L369 337L383 320L451 325L463 298L572 286Q504 320 483 373Q395 448 264 407L215 382L194 346L151 340Z',ink,dark,5)+
 P('M145 311L237 309L253 340L383 346L389 328L463 335L474 311L532 301L468 371Q354 404 234 371L202 334L154 330Z',wood)+
 P('M162 325L250 326L284 387L443 383L524 302L554 288L635 267L524 319Q465 437 255 391Z',ink)+
 line('M113 294L246 305L266 336L375 342L383 320L455 324L466 296L539 291L635 267M155 336L223 344L261 384Q437 425 527 315L471 326L440 348L258 350M267 398Q417 435 489 361',4,gold)+
 P('M423 388L494 349L533 310L548 287L562 264L573 297L518 331Z',gold)+P('M546 290L562 264L558 287L619 276Z',light)+
 seq(8,i=>C(267+23*i,363+(i<4?i*2:16-i*2),6,light,wood,3))+
 seq(4,i=>P(`M${161+18*i} 310l12 1 4 14 -12 -1Z`,light))+
 P('M254 404L321 410L364 430L312 428ZM460 376L410 424L361 427L405 396Z',dark,gold,2)+
 line('M224 341L120 380M248 374L145 356',6)+C(160,365,22,dark,gold,4)+C(160,365,8,light)+
 P('M160 365L117 303L116 328ZM160 365L203 428L202 404Z',dark,gold,2)+
 flag(270,393,.84)+
 line('M303 416V450M454 393V424',3)+[303,454].map((x,i)=>group(x,452-i*26,.9,P('M0 -10L10 0L1 15L-9 0Z','#ffeb98',ink,3)+C(0,0,32,url('lamp')))).join('')+'</g>'
}
function landscape(){
 const rnd=rng(245);
 function cloud(x,y,k,c,hi){
  let body='',glint=''
  for(let i=0;i<24;i++){
   let u=rnd(400),r=(22+rnd(41))*(.44+Math.sin(u*.0078)),v=-(rnd(48)+10)*Math.sin(u*.0078)
   body+=E(u,v,r,r*.75,c);glint+=E(u,v-5,r+1,r*.75,hi)
  }
  return group(x,y,k,glint+body+E(205,4,272,24,c)+seq(9,i=>E(rnd(540)-40,rnd(60)-16,24+rnd(100),1+rnd(3),c)))
 }
 function rock(x,y,k,c,face,trees=true){
   let b=P('M-150 0L-131 -32L-46 -61L73 -56L149 -18L129 48L95 65L52 131L12 170L-45 128L-86 57L-136 42Z',c)
   b+=seq(22,i=>{let u=i*13-140,v=-35+rnd(22),h=rnd(82)+70-Math.abs(u)*.45;return P(`M${u} ${v}l24 -9 -5 ${h*.8} -15 ${h*.37} -8 -9Z`,i%3?c:face)})
   if(trees)b+=seq(29,i=>{let u=rnd(250)-125,s=12+rnd(74);return P(`M${u-9} -25l9 -${s} 12 ${s}Z`,c)})
   return group(x,y,k,b)
 }
 function spire(x,y,k){
   return group(x,y,k,P('M-46 6L-27 -163L-37 -177L-32 -184L-24 -184L-21 -217L-29 -221L0 -286L32 -219L22 -214L24 -184L36 -182L36 -173L27 -162L46 8Z','#173446','#d88646',3)+
   P('M-46 8L-27 -163L-4 -163L-11 0Z','#b05535')+P('M-22 -216H20V-184H-22Z','#ffde7a')+seq(3,i=>P(`M${-13+13*i} -221v38`,'none','#392a34',4))+
   P('M-29 -219L0 -286L-8 -227L16 -221ZM-38 -172H32L-28 -165Z','#ff9546')+
   seq(3,i=>P(`M-7 ${-140+i*46}l5 -7 4 7v17h-9Z`,'#ffb749'))+P('M0 -268v-63','none','#203345',4)+P('M0 -324Q-49 -331 -94 -302L-66 -304L-80 -289L0 -305Z','#b93e22')+C(0,-201,117,url('lamp')))
 }
 return `<svg id="panorama" width="100%" height="100%" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"><defs>
 ${grad('sky','123d54 338397 fab97c f58b50 367686 102837')}
 ${grad('silk','f9c775 60acad 277497 102f50 081b31')}
 ${grad('sailglow','ffe688 f5a64c 5d9898',false,true)}
 ${grad('ember','ffb933 ff632c a92b25 61172b',false,true)}
 ${grad('clouds','ffce79 f59055 414767 14324a')}
 <radialGradient id="sun"><stop stop-color="#fffad4"/><stop offset=".36" stop-color="#ffdb72"/><stop offset=".68" stop-color="#ff9052" stop-opacity=".6"/><stop offset="1" stop-color="#ff8546" stop-opacity="0"/></radialGradient>
 <radialGradient id="lamp"><stop stop-color="#fffbbb"/><stop offset=".28" stop-color="#ffbb34" stop-opacity=".65"/><stop offset="1" stop-color="#ff843c" stop-opacity="0"/></radialGradient>
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="3" stitchTiles="stitch"/></filter>
 <g id="airship">${zephyr()}</g>
 </defs>
 <path d="M0 0H1600V1000H0Z" fill="url(#sky)"/>
 ${C(1220,394,610,url('sun'))+group(1220,394,1,compass(330,'#ffedab',false)+C(0,0,192,'none','#fff4b6',1)+seq(72,i=>P(`M0 -267V-${i%6?276:332}`,'none','#ffe499',1.5,`transform="rotate(${i*5})"`)),`opacity=".62"`)+C(1220,394,160,'#fff5b8')}
 ${seq(140,i=>C(rnd(1600),rnd(450),rnd(15)/10+.3,'#ffedab'))}
 ${group(0,0,1,seq(70,i=>{let x=rnd(1660),y=100+rnd(440);return P(`M${x} ${y}q${rnd(200)} -${rnd(24)} 280 -${rnd(20)}Q${x+130} ${y-3} ${x} ${y}`,'#fff0c1')}),'opacity=".26"')}
 ${cloud(50,515,1.3,'#e99060','#ffc974')+cloud(1360,475,.87,'#ffb463','#ffeb94')+cloud(542,452,.74,'#ffb063','#ffdf94')}
 ${seq(12,i=>rock(270+rnd(1420),405+rnd(236),.08+rnd(24)/100,'#b86b54','#da7e4c'))}
 ${rock(728,495,.69,'#8c5559','#b85c52')+spire(726,469,.58)+rock(1320,542,.42,'#98514c','#ce6a47')}
 ${P('M0 617Q630 535 1600 567V1000H0Z',url('clouds'))}
 ${seq(7,i=>cloud(i*292-156,635+rnd(50),.85+rnd(30)/100,'#f39859','#ffcf7e'))}
 ${seq(5,i=>cloud(i*360-168,748+rnd(60),1.25,'#af5a51','#f59759'))}
 ${rock(803,694,.51,'#2d4454','#723f48')+rock(1496,605,1.08,'#233348','#653743')+spire(1500,561,.93)+spire(1409,590,.42)}
 ${group(1376,588,1,seq(14,i=>P(`M${i*1.7} 0l${rnd(6)+1} -3 -12 ${180+rnd(130)}Z`,i%3?'#ffc472':'#e46440')),'opacity=".71"')}
 ${seq(6,i=>cloud(i*342-213,869+rnd(35),1.31,'#454565','#b85e54'))}
 ${seq(5,i=>cloud(i*380-190,1000+rnd(50),1.7,'#162e42','#754454'))}
 ${rock(507,654,1.09,'#133144','#34404a')+rock(1640,905,1.52,'#0e2332','#183144')+rock(75,602,2.4,'#102636','#183342')}
 ${seq(19,i=>{let x=i%2?1240+rnd(220):681+rnd(145),y=i%2?161+rnd(150):590+rnd(81);return group(x,y,.23+rnd(83)/100,P('M-17 -6Q-3 -5 0 1Q3 -7 18 -10Q6 -4 0 6Z','#1b3544'))})}
 <g transform="translate(769 205) rotate(-7 330 210) scale(1.05)"><use class="float" href="#airship"/></g>
 ${seq(36,i=>group(rnd(1600),rnd(970),.29+rnd(80)/100,P('M0 -6L1 -1L4 0L1 1L0 6L-1 1L-4 0L-1 -1Z','#fff2ab'),`class="glim" style="animation-delay:-${rnd(47)/10}s"`))}
 <path d="M0 0H1600V1000H0Z" filter="url(#grain)" opacity=".105" style="mix-blend-mode:overlay"/>
 </svg>`
}
