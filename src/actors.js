// The stage is 840 by 340. Arms, weapons, legs and heads have independent pivots.
const jewels=['#ffc469','#78f7ff','#ff9adb','#b2ff86'],coats=['#ad713c','#edd6af','#583746','#905a38'],scarves=['#2b8ab1','#d89e52','#ed4655','#aade73']
const part=(id,body)=>`<g data-part="${id}">${body}</g>`
const inkD='#0b1a2c',brass='#efac53',rimD='#ffdf89',iceD='#faffef'
function arsenal(n){
 if(n>=4)return newArms(n)
 const d=inkD,g=brass,l=rimD,a=jewels[n],m=coats[n]
 const hilt=P('M-16 -4H17V4H-16Z',d,g,2)+P('M21 -22L16 -6L22 0L16 6L21 22L5 12V-12Z',g,d,2)+C(12,0,6,a,d,2)
 const dagger=hilt+P('M19 -6Q53 -1 85 -18Q68 6 19 9Z',iceD,d,3)+P('M21 1Q60 -2 79 -13Q49 7 19 7Z','#aa75bd')
 return [
  [hilt+P('M18 -9L87 -11L116 0L87 12L18 9L25 0Z',iceD,d,3)+P('M25 0L111 0L87 10L20 8Z','#62aeba')+P('M21 0L35 -7L81 0L35 6Z',g)+C(35,0,4,m),
   C(0,0,38,g,d,4)+C(0,0,31,m,d,3)+compass(26,l)+C(0,0,10,g,d,3)],
  [P('M-74 0H63','none',d,12)+P('M-74 0H63','none',g,6)+C(80,0,23,m,d,6)+C(80,0,23,m,g,3)+E(80,0,17,26,'none',a,2)+C(80,0,10,a,d,3)+C(62,-15,5,l,d,2)+C(-72,0,7,a,d,3),
   P('M-23 -21L13 -12L20 22L-18 17Z',m,d,4)+P('M-20 -18L11 -11L15 15L-16 9Z',d,l,2)+P('M-14 -7L0 -11L9 2L-3 6Z',a)],
  [dagger,dagger],
  [P('M-11 -7L34 -14L61 -9V9L-8 14Z',d,g,3)+P('M17 -9H54V7H17Z',a,m,2)+P('M12 -16H22V12H12ZM46 -13H56V12H46Z',g,d,3)+C(9,0,14,m,d,3)+C(9,0,8,a,g,2),
  C(0,0,17,d,g,3)+C(0,1,11,a)+P('M-7 -14L-5 -23H7L8 -14Z',g,d,2)+C(-3,-3,4,iceD)]
 ][n]
}
function puppet(n){
 const d=inkD,g=brass,l=rimD,a=jewels[n],m=coats[n],r=scarves[n],weapons=arsenal(n)
 function leg(s){
  const boot=P('M-12 -4L10 -5L10 15L25 23V30H-14Z','#263548',d,4)+P('M-15 -6L13 -7L12 3L-14 5Z',m,g,2)+P('M-10 25H23V28H-12Z',g)
  return part('leg'+s,P('M-15 -9H14L11 29H-11Z',m,d,4)+C(0,24,12,d)+part('boot'+s,boot))
 }
 function limb(s){
  let fore=P('M-3 -10L31 -9L33 9L-3 11Z',d,d,3)+P('M1 -10L23 -8L21 10L4 10Z',m,g,2)+P('M8 -8L16 -7L13 7L6 8Z',r)
  return part('arm'+s,P('M-6 -12L34 -9L33 10L-6 13Z',m,d,4)+C(0,0,16,g,d,4)+C(0,0,11,m)+C(0,0,6,a)+part('elbow'+s,fore+part('hand'+s,weapons[s===1?0:1]+(s===-1&&n===0?'':C(0,0,10,'#69423c',d,3)+P('M-6 -4L6 -4M-6 2H5','none',l,2)+C(n===2?-6:6,-6,4,g,d,2)))))
 }
 let tail=[
  P('M-11 0Q-66 37 -118 -46Q-65 -43 -21 -7Z','#dc5228',d,4)+P('M-113 -42L-59 -23L-76 -21L-65 -5Q-93 -15 -113 -42Z','#ffe4b2'),
  P('M0 5Q-55 44 -92 -14L-80 -9L-105 -41L-80 -29L-110 -73Q-45 -65 0 -29Z','#7f4644',d,4)+P('M-84 -12L-7 0L-87 -35L-16 -11L-95 -60L-7 -26L-11 6Z','#f4ac53'),
  P('M-18 1Q-81 23 -82 -25T-122 -54','none',d,18)+P('M-19 0Q-81 23 -82 -25T-122 -54','none','#793967',11),
  C(-36,4,20,'#b6d2b2',d,4)
 ][n]||newTail(n)
 // Cut the back silhouette around the actual load. No shared blanket
 // over the instruments, pack, tail or flight feathers.
 const cloak=[
  P('M-7 -54L-45 -44L-93 26L-38 19L-5 34L21 23L12 -28Z',m,d,4)+P('M-19 -41L-76 17L-34 10L-12 24Z',r,g,3),
  P('M-8 -55L-81 -69L-61 -38L-95 -36L-64 -18L-85 -4L-42 6L-25 43L5 14L20 35L24 -43Z',m,d,4)+P('M-32 -36L-78 -29L-42 -16L-69 -6L-34 -8L-26 24L-16 -23Z',a),
  P('M-12 -14L-75 22L-39 16L-49 30L15 0Z',m,d,3),
  P('M-67 -68L-35 -76L-14 4L-61 7Z',m,d,5)+C(-57,-29,26,d,g,5)+C(-57,-29,16,r)+P('M-57 -29L-66 -40','none',d,5)+C(-57,-29,4,l),
  P('M-48 -8L-30 -54L-14 -36L-9 12L-48 21Z',d,g,4)+P('M-53 -13L-49 8L-24 6L-27 -16Z','#d54830',d,3)+C(-39,-6,5,l),
  P('M-25 -46L-81 -100L-59 -23L-76 12L-12 -7Z',m,d,4)+P('M-69 -79L-44 -52L-56 -32Z',l)+C(-53,-52,7,a,d,3),
  P('M-6 -54L-49 -48L-77 4L-43 0L-49 33L22 11L24 -32Z',m,d,4)+P('M-28 -29L-57 -14L-36 -14L-42 17L12 -9Z',r),
  P('M0 -48Q-61 -44 -86 9L-53 6L-50 30L-22 12L3 37L24 -36Z',m,d,4)+P('M-17 -33L-72 3L-47 -2L-46 17Z',r)+C(-50,30,7,l,d,3)
 ][n]
 const pack=n===3?P('M-69 -63L-72 -94L-56 -98L-50 -67Z',g,d,4)+P('M-79 -97L-54 -104L-50 -92L-76 -86Z',a,d,3):
  n===6?P('M-25 -5L-81 -66L-61 -83L-8 -22Z',d,g,4)+[-9,7].map(x=>group(x,0,1,P('M-69 -72L-92 -100','none',l,4)+P('M-84 -88L-98 -96L-100 -112L-84 -104Z',a,d,3))).join(''):''
 const vest=P('M-31 -47L-8 -62L29 -47L32 -24L23 -6L35 21L3 15L-27 24L-22 -8Z',m,d,4)+P('M-17 -40L9 -21L30 -38L4 -8Z',r)+P('M-25 -14L28 -7V3L-23 -4Z',d,g,2)+P('M-4 -14H12V0H-4Z',g,d,2)+C(4,-7,4,a,d,2)
 const scarf=[
  P('M-12 -60L-63 -58L-83 -73L-74 -44L-46 -34L-4 -46Z',r,d,4)+P('M-68 -53L-30 -41L-57 -41Z',l),
  P('M-9 -44L-48 -75L-96 -83L-76 -56L-42 -39Z',iceD,d,3)+P('M-85 -76L-29 -46L-65 -59Z',r),
  P('M-12 -60Q-52 -44 -117 -69L-101 -57L-129 -47Q-72 -24 -8 -44Z',r,d,3)+P('M-17 -52L-112 -14L-61 -20L-35 -30Z',a,d,3),
  P('M-19 -48L-40 -41L-36 -24L-11 -37Z',r,d,3),
  P('M-17 -50L-72 -62L-52 -48L-81 -45L-57 -32Z',r,d,3),
  P('M-15 -51L-82 -98L-76 -56L-43 -38Z',m,d,3)+C(-66,-71,9,a,d,3),
  P('M-14 -52L-110 -33L-91 -26L-130 -9L-49 -18Z',r,d,3)+P('M-97 -32L-44 -40L-79 -27Z',a),
  P('M-15 -42Q-60 -29 -86 -72L-99 -51L-81 -29L-35 -28Z',r,d,4)+C(-93,-52,7,l,d,3)
 ][n]
 const crest=n===1?mirror(C(-13,4,10,'none',g,3))+P('M-4 2Q0 -3 4 2','none',g,3):
  n===3?mirror(C(-13,-21,10,'#81cace',d,4)+C(-13,-21,8,'none',g,3)+P('M-17 -18L-12 -26','none',iceD,2)):
  n===5?mirror(P('M-9 -23Q-42 -34 -44 -62L-29 -53L-24 -53L-12 -35Z','#c692e1',d,3)):
  n===7?P('M-37 -21L-15 -39L4 -39L31 -20L39 -18L4 -17Z',m,d,3)+P('M-15 -23Q-43 -32 -37 -54L-17 -39Z',iceD,d,2):''
 const mantle=n===5||n===6?P('M-46 -57L-27 -70L-7 -61L11 -52L35 -63L47 -48L34 -50L30 -39L24 -44L6 -34L-19 -47L-26 -41L-35 -50Z',n===5?'#ce9edc':'#ebd0ab',d,3):''
 const helm=group(7,-81,.82,portrait(n,true)+crest)
 return part('actor',part('tail',tail)+leg(1)+leg(-1)+part('spine',cloak+pack+(n===0||n===5||n===6?'':limb(-1))+vest+part('ribbon',scarf)+part('head',helm)+P('M-32 -66L9 -54L41 -63L32 -48L8 -36L-27 -49Z',r,d,3)+P('M-25 -55L8 -44L37 -56L12 -37Z',g)+mantle+C(7,-41,6,a,d,2)+limb(1)+(n===0||n===5||n===6?limb(-1):'')))
}
function airDeck(t){
 const rand=rng(507),k=['#693748','#1d4b68','#513961'][t],l=['#ffcc7b','#8cf2ea','#ffc2c5'][t],mid=['#f17c48','#4795ae','#a9619d'][t],base='#132239'
 const rail=seq(18,i=>group(-410+100*i,231,1,P('M-11 45V-10L0 -22L11 -10V45Z',base,'#142234',3)+P('M-12 -7L0 -18L12 -7L0 0Z',brass)+P('M0 -16L7 -7L0 -2Z',l)+P('M-1 0Q49 42 100 0','none',base,6)))
 const silhouettes=seq(18,i=>{let x=-470+104*i,y=90+rand(126);return P(`M${x-126} 260L${x} ${y}l17 24 12 -5 102 153Z`,k)+P(`M${x-47} ${y+63}L${x} ${y}l-9 24 -9 3 -3 13Z`,l)})
 return `<defs>${grad('afterglow',[k.slice(1),mid.slice(1),l.slice(1),mid.slice(1)].join(' '))}${grad('deckpaint','ba6446 623641 25223a')}</defs>`+
 P('M-600 -100H1480V340H-600Z',url('afterglow'))+C(455,135,90,'#fff5b4')+C(455,135,101,'none',l,2)+
 seq(30,i=>E(rand(1090)-110,30+rand(142),15+rand(93),rand(4)+1,l+'8a'))+
 group(0,0,1,silhouettes,'opacity=".68"')+
 P('M-500 165L0 99L152 222L263 176L352 213L377 195L489 231L550 192L660 173L714 192L840 121L1535 200V295H-500Z','#1b2b47a3')+
 seq(11,i=>group(415+rand(100),42+rand(53),.24+rand(32)*.01,P('M-17 -6Q-3 -5 0 1Q3 -7 18 -10Q6 -4 0 6Z',base)))+
 mirrorRig(base,l)+rail+
 P('M-500 255H1400V540H-500Z',url('deckpaint'),base,5)+P('M-500 259H1400M-500 289H1400M-500 333H1400','none','#281e34',4)+P('M-500 262H1400M-500 292H1400M-500 337H1400','none','#d68952',2)+
 seq(18,i=>P(`M${i*108-500} 259l${(i-8.5)*55} 120`,'none','#261b30',3))+
 seq(87,i=>E(rand(1040)-100,266+rand(84),4+rand(27),1,'#ffb36b55'))
}
function mirrorRig(base,l){
 const rig=P('M15 -190L54 270H22L-19 -190Z',base)+P('M-2 -12L92 225M-13 226L132 -36M-4 230L100 -11','none',base,5)+P('M34 79Q78 35 191 -3Q81 68 64 133Z','#9b3540',base,3)+P('M41 79L64 125L60 100L97 47Z',l)+P('M48 51V190','none',base,4)+P('M33 158L48 144L65 158L60 194L48 210L37 194Z',l,base,6)+C(48,175,51,url('lamp'))
 return rig+`<g transform="translate(840 0) scale(-1 1)">${rig}</g>`
}
