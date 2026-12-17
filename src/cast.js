const icons={
 chart:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17M15 5v17',
 menu:'M3 5h18M3 12h18M3 19h18',
 help:'M12 6Q8 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15',
 save:'M3 3h14l4 4v14H3z M7 3v6h9V3M7 21v-8h10v8',
 load:'M12 16V2m-5 5 5-5 5 5M3 14v7h18v-7',
 export:'M12 2v14m-5-5 5 5 5-5M3 16v5h18v-5',
 arrow:'M3 12h18m-7-7 7 7-7 7',back:'M21 12H3m7-7-7 7 7 7',cross:'M5 5l14 14m0-14L5 19',
 check:'M3 12l6 6L21 5',mute:'M3 9h4l6-5v16l-6-5H3z M17 10l5 5m0-5-5 5',sound:'M3 9h4l6-5v16l-6-5H3zM16 9q3 3 0 6M19 5q6 7 0 14',
 compass:'M12 2a10 10 0 1 1-.1 0M16 7l-6 3-3 7 7-3z',
 sword:'M3 21l6-6m-5-2 7 7M7 14L18 3l4-1-1 5-11 10',
 coin:'M12 2a10 10 0 1 1-.1 0M12 6l4 6-4 6-4-6z',
 flask:'M8 3h8m-7 0v6a7 7 0 1 0 6 0V3M6 14q4-3 7 0t5 0',
 day:'M12 6a6 6 0 1 0 .1 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 gem:'M12 1l8 11-8 11-8-11zM12 7l3 5-3 5-3-5z',
 guard:'M12 2l9 4-1 8q-2 5-8 8-7-4-8-8L3 6zM12 7v9M8 11h8',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 wing:'M2 6l10 4 10-4-3 5-7 3-7-3zM6 15l6 3 6-3',heart:'M12 21L3 12C-2 5 7 0 12 7C17 0 26 5 21 12z',
 people:'M9 4a4 4 0 1 1-.1 0M2 20a7 6 0 0 1 14 0zM16 4q6 3 0 7m2 3q4 1 4 6h-3',
 spark:'M12 1l2 8 8 3-8 2-2 9-2-9-8-2 8-3zM20 2v4m-2-2h4',
 storm:'M13 1L4 14h7l-1 9L21 9h-8z',
 flag:'M5 22V2q3-2 8 1t8 0v10q-4 3-8 0t-8-1'
}
function ico(i,size=20){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[i]}"/></svg>`}
const seal=(size=40)=>`<span class="seal" style="width:${size}px">${svg('-102 -102 204 204',compass(100))}</span>`
const mirror=body=>body+`<g transform="scale(-1 1)">${body}</g>`
function portrait(n,faceOnly=false){
 if(n>=4)return newPortrait(n,faceOnly)
 const ink='#0b1c29',cream='#ffe6b4',gold='#ecab54',light='#fff294',fox='#db5223',blue='#218496',fur='#352845',sage='#8eaf91'
 let head=[
 mirror(P('M0 22L-39 6L-34 -8L-41 -50L-9 -31L1 -32Z',fox,ink,3)+P('M-34 -39L-28 -16L-15 -28Z',ink)+P('M-25 -14L-43 3L-32 4L-38 12L0 28L1 7Z',cream)+P('M-32 -19L-5 -3L-9 7L-26 -1Z',ink)+P('M-23 -9L-11 -3Q-17 1 -23 -9',light)+P('M-25 -20L-8 -10L-16 -23Z','#ffb54b'))+P('M-9 8L9 8L0 17Z',ink)+P('M0 -34L6 -28L0 -16L-6 -28Z',cream),
 mirror(P('M1 -32L-46 -50L-39 -18Q-50 13 1 32Z','#674044',ink,3)+P('M0 23Q-42 9 -34 -13Q-32 -36 1 -12Z',cream)+C(-16,-5,9,ink)+C(-16,-5,6,gold)+C(-15,-5,3.5,ink)+C(-18,-8,1.4,cream)+P('M-4 -21L-45 -43L-26 -20L-4 -13Z','#dc8541')+P('M-15 10L-34 2L-15 16Z',gold))+P('M0 -7L7 3L0 19L-7 3Z',gold,ink,2)+P('M-15 -34L0 -53L15 -34L0 -16Z',blue,gold,2)+P('M0 -46L6 -34L0 -24L-6 -34Z',light),
 mirror(P('M0 -29L-11 -30L-30 -53L-38 -8L-34 9L-41 13L-4 26L2 26Z',fur,ink,3)+P('M-29 -42L-17 -27L-33 -20Z','#c37679')+P('M-33 -14Q-39 0 -12 12L0 22L-30 14L-36 4Z','#65446b')+P('M-29 -9L-9 -3Q-17 7 -29 -9Z','#70fedd')+P('M-19 -9L-16 -2L-18 1L-21 -5Z',ink)+P('M-12 9L-46 6L-13 12ZM-12 12L-48 18L-13 15Z',cream))+P('M-37 -24Q-24 -41 34 -23L35 -12Q-5 -24 -37 -11Z','#ce3b36',ink,2)+P('M0 -32L8 -24L0 -16L-8 -24Z',gold)+P('M-6 8H6L0 13Z','#feb093')+C(31,11,7,'none',gold,3),
 mirror(P('M-5 -12Q-1 -67 -34 -54Q-45 -49 -23 -9Z',sage,ink,3)+P('M-12 -13Q-16 -51 -30 -48L-20 -17Z','#b85b4d'))+mirror(P('M0 -23Q-30 -29 -31 -5L-40 8L-30 8L-32 13L0 26Z',sage,ink,3)+P('M0 -20L-7 5L-33 10L0 24Z',cream)+C(-15,-3,10,ink,gold,2)+C(-15,-3,7,'#276669')+P('M-21 -5L-16 -9L-11 -8L-20 0Z','#8fe9be')+C(-12,-1,2,light))+P('M-6 8H6L0 13Z',ink)
 ][n]
 if(faceOnly)return head
 let outfit=[['#92352a','#e77734'],['#205780','#67d6da'],['#6d325c','#f75646'],['#1c594e','#8dde81']][n]
 return svg('-60 -60 120 120',C(0,0,59,outfit[0])+C(0,2,47,'none',outfit[1],1)+mirror(P('M-57 60L-51 30L-26 13L1 20V60Z',ink)+P('M-57 60L-48 35L-17 25L-7 60Z',outfit[0],gold,2)+P('M-49 37L-21 26L-25 34L-52 46Z',gold)+P('M-36 7L-32 31L1 45L1 25Z',outfit[1],ink,2))+head+P('M-28 25L0 35L29 24L0 45Z',gold)+P('M0 31L10 40L0 53L-10 40Z',ink,gold,2)+C(0,41,4,outfit[1]),'portrait')
}
function beast(t,boss=true){
 const k='#0b172b',g='#ffb555',iv='#fffac0',a=['#cf4b27','#27779d','#6852a3'][t],b=['#ff9637','#42e7dd','#fa71ab'][t];
 let wings=[
 P('M-28 -20L-132 -74L-110 -28L-149 -22L-100 0L-125 21L-43 29Z',k,g,2)+P('M-42 -12L-121 -62L-83 -17L-128 -19L-59 8L-102 13L-35 22Z',a)+P('M-96 -37L-77 -28L-59 -5Z',b)+P('M-23 -21Q-108 -80 -49 -111Q-64 -73 -19 -61Z',k,g,2)+P('M-46 -51L-28 -40L-35 -56L-51 -66Z',b),
 P('M-19 -15Q-72 -90 -156 -78Q-122 -54 -141 -16L-110 -36L-119 16L-92 -8L-98 45L-58 20L-64 70L-16 20Z',k,g,2)+P('M-133 -70Q-81 -57 -41 -16L-95 -40L-131 -43Z',a)+seq(4,i=>P(`M${-114+i*18} ${-47+11*i}l10 8 -14 28 5 -33Z`,b)),
 P('M-27 21Q-76 22 -99 61Q-41 24 -12 69L-7 26Z',a,k,3)+P('M-27 -8Q-148 -32 -147 78Q-109 33 -64 45Q-38 43 -18 33Z',k,g,2)+P('M-32 3Q-105 -19 -136 53Q-110 19 -68 33Z',a)+P('M-22 -27Q-90 -12 -121 -75Q-75 -48 -54 -66L-79 -39L-13 -50Z',k,g,2)+P('M-118 33Q-93 2 -56 8Q-107 21 -118 33Z',b)
 ][t]
 let crown=mirror(P('M0 -56L-47 -78L-31 -47L-64 -54L-38 -27L0 -20Z',a,g,3)+C(-46,-79,4,iv))+P('M0 -97L20 -53L0 -25L-20 -53Z',k,g,3)+P('M0 -86L10 -54L0 -38L-10 -54Z',b)
 return svg('-160 -116 320 232',mirror(wings)+mirror(P('M1 -59Q-53 -70 -61 -9L-56 24L-70 35L-24 63L-34 75L1 102Z',k,g,2)+P('M0 -50Q-46 -60 -59 -15L-25 -25L-11 5L0 20Z',a)+P('M-46 17L-57 31L-8 66L-16 43Z',a)+P('M-45 0L-10 13Q-37 25 -45 0',b)+P('M-38 6L-20 13L-27 15Z',iv)+P('M-52 -16L-16 -9L-6 11Z',g)+P('M-52 28L-15 56L-37 31Z',b)+P('M-32 45L-21 53L-30 61Z',iv))+P('M0 -24L14 18L0 50L-14 18Z',a,g,2)+P('M0 -14L7 18L0 40Z',b)+(boss?crown:C(0,-38,9,iv,g,3))+seq(6,i=>C(i%2?-85-i*9:96+i*10,i*17-15,2+i%3,b)),'beast')
}
