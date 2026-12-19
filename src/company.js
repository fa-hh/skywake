// Crew of the Moonbell Fair
jewels.push('#ffe466','#fab9ff','#80ffff','#b6ff92')
coats.push('#8f4026','#54288c','#255f82','#256456')
scarves.push('#ffb334','#df68ee','#39ccd4','#9ce74a')
function newPortrait(n,faceOnly){
 const m=coats[n],r=scarves[n],a=jewels[n],d=inkD,w='#fff3cd',g=brass
 const face=[
  mirror(C(-27,-27,15,'#99a1aa',d,3)+C(-28,-27,10,d)+P('M1 -32L-23 -29L-34 -8L-44 4L-32 6L-36 13L0 28Z','#9aa8b1',d,3)+P('M0 5L-18 2L-33 10L0 26Z',w)+P('M-34 -9L-19 -16L-2 -6L-14 8L-34 2Z',d)+C(-17,-4,6,a)+C(-15,-4,3,d)+P('M-32 -18L-8 -8L-19 -18Z',w))+
  P('M-8 9Q0 5 8 9L0 16Z',d)+P('M-32 -20L-26 -34L23 -35L34 -20L0 -25Z',m,d,2)+mirror(C(-13,-29,12,d,g,3)+C(-13,-29,8,'#30898f')+P('M-20 -31L-15 -36L-10 -36L-20 -26Z',w)),
  mirror(P('M-6 -19Q-20 -57 -41 -50Q-17 -43 -21 -25M-28 -27L-43 -38','none',g,3)+C(-41,-50,4,a)+P('M1 -30L-30 -18L-47 4L-29 3L-32 18L0 29Z','#ceb1f8',d,3)+P('M-10 -21L-31 -23L-41 -8L-29 -12L-33 5L-3 15Z',m)+E(-17,-2,7,8,d)+C(-15,-4,3.7,'#87fff1')+C(-19,1,1.3,w)+P('M-8 12L-24 13L0 26Z',w))+
  P('M0 -43L12 -28L0 -7L-12 -28Z',m,g,2)+P('M0 -36L5 -28L0 -17L-5 -28Z',a)+C(0,12,4,g),
  mirror(P('M1 -29L-18 -26L-39 -54L-34 -13L-45 -4L-35 -4L-42 9L-30 6L-36 19L-5 25L1 24Z','#d4e5e8',d,3)+P('M-36 -45L-32 -18L-20 -26Z',m)+P('M-36 -14L-5 -4L-11 5L-31 0Z',d)+P('M-27 -8L-11 -3Q-16 3 -27 -8Z',a)+P('M-13 7L-31 16L-5 23Z',w)+P('M-19 -24L-7 -11L-6 -26Z M-34 -4L-27 4L-35 3Z',m)+C(-21,9,2,d))+
  P('M0 -34L5 -24L0 -13L-5 -24Z',r,d,2)+P('M-8 8H8L0 15Z',d),
  mirror(P('M-10 -16L-22 -36L-36 -43L-33 -53L-30 -45L-22 -43L-21 -57L-15 -36L-4 -28Z',g,d,2)+P('M-12 -19L-48 -29Q-42 0 -18 -4Z','#c46a3c',d,3)+P('M-41 -23L-20 -15L-30 -9Z',w)+P('M1 -29Q-43 -23 -24 7L-10 26L0 29Z','#d78147',d,3)+P('M-26 -8L-11 -4L0 19L1 29L-13 23Z',w)+E(-16,-3,5,6,d)+C(-15,-5,2.5,a)+C(-9,-16,3,w)+C(-22,-13,2,w)+C(-30,-6,5,g,d,2))+
  P('M0 -31L5 -19L0 9L-5 -19Z',w)+P('M-8 14Q0 8 8 14L0 21Z',d)+P('M0 -43L7 -32L0 -21L-7 -32Z',r,d,2)
 ][n-4]
 if(faceOnly)return face
 return svg('-60 -60 120 120',C(0,0,59,m)+C(0,2,50,'none',a,1)+mirror(P('M-55 60L-48 31L-17 14L1 23V60Z',m,d,3)+P('M-48 33L-20 21L-43 42Z',g)+P('M-37 12L-31 27L1 42L1 23Z',r,d,3))+face+P('M0 29L12 39L0 54L-12 39Z',d,g,2)+C(0,40,5,a),'portrait')
}
function newTail(n){
 const d=inkD,r=scarves[n]
 return [
 P('M-23 4Q-95 34 -113 -40Q-71 -60 -23 -9Z','#abb6ba',d,4)+P('M-94 -43L-78 -43L-65 3L-83 -5ZM-64 -40L-50 -33L-41 7L-54 9Z',d),
 P('M-20 -45Q-132 -153 -109 -48L-82 -23Q-117 51 -43 13Z',r,d,4)+P('M-21 -40L-93 -94L-78 -40L-43 -31L-78 -18L-89 7Z',coats[n])+C(-85,-57,8,jewels[n]),
 P('M-15 0Q-95 26 -90 -27','none','#def0ef',17)+C(-90,-27,12,coats[n]),
 P('M-21 0Q-62 26 -69 -22L-29 -17Z','#ffdfb6',d,4)
 ][n-4]
}
function newArms(n){
 const d=inkD,g=brass,a=jewels[n],r=scarves[n],m=coats[n]
 const staff=P('M-24 0H82','none',d,11)+P('M-24 0H82','none',g,5)
 const orb=C(0,0,16,m,d,4)+C(0,0,10,a,g,2)+C(-3,-4,4,iceD)
 return [
 [staff+P('M57 -12L78 -26L97 -18L79 -9L81 8L101 12L78 25L57 12Z',g,d,4)+C(67,1,7,r,d,3),orb+P('M0 -16L6 -26L14 -23','none',a,4)],
 [staff+C(82,0,23,m,g,4)+P('M82 -30L91 -10L114 0L91 9L82 30L73 9L53 0L73 -10Z',a,d,3)+C(82,0,8,iceD),orb],
 [P('M-14 -64Q69 0 -14 64L5 30L11 0L6 -30Z',g,d,3)+P('M-14 -64L-18 0L-14 64','none',iceD,3,'data-part="string"')+part('shaft',P('M-23 0H83','none',iceD,3)+P('M70 -11L109 0L70 11L79 0Z',r,d,3)),orb],
 [staff+P('M18 0Q17 -55 83 -32L83 32Q17 55 18 0Z',m,g,4)+P('M34 -24V24M48 -28V28M62 -30V30M75 -30V30','none',a,3)+C(87,0,9,r,d,3),orb]
 ][n-4]
}
