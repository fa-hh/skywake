import { Group } from 'three'
import { Workshop, joint, sides, gold, sun, iron, indigo, ivory } from './shop'

export const colors=[0xff712e,0x39e9ff,0xff5581,0x8bee66,0xffb636,0xdc61ff,0x48f8ea,0xb0f752]
const coats=[0xb87839,0xffe6af,0x523345,0x98603f,0x627889,0x525daa,0x75513c,0xa84825]
const fur=[0xe85720,0x804034,0x443353,0xb5ce71,0x9da9b7,0xb788ef,0xc0d9eb,0xe38343]
const eyes=[0x92fff3,0xffbc2d,0x47ffe2,0x52eeef,0xffe869,0x67fff5,0x5fffea,0xb7ff75]

// Face plates follow the portrait palette. The brows, ears and snouts project
// beyond the head so the same silhouette works during a three-quarter turn.
function face(w:Workshop, neck:Group, id:number) {
  const m=w.make.bind(w), f=fur[id], c=colors[id], owl=id===1, bard=id===7
  const head=joint(neck)
  head.scale.setScalar(owl?.81:.76)
  m(head,'facet',f,0,0,0,30,25,24)
  m(head,'facet',ivory,0,-10,5,23,17,20)
  for(const s of sides){
    const cheek=m(head,'facet',owl?ivory:f,s*19,-2,7,13,16,14)
    cheek.rotation.z=-s*.5
    if([0,2,6].includes(id)){
      const ear=joint(head,19*s,21,0)
      ear.rotation.z=-s*(id===0?.37:.25)
      m(ear,'cone',f,0,2,0,13,36,9)
      m(ear,'cone',id===6?indigo:0x822f42,0,3,4,8,25,6)
      m(head,'cone',id===2?0x735577:ivory,27*s,-7,7,10,23,8).rotation.z=-s*1.93
    }
    if(owl){
      m(head,'cone',f,25*s,17,0,11,26,10).rotation.z=-s*.95
      m(head,'globe',ivory,14*s,0,15,14,13,8)
      m(head,'ring',gold,11*s,-6,32,10,9,16)
    }
    if(id===3){
      m(head,'facet',f,15*s,25,-4,10,23,9).rotation.z=-s*.36
      m(head,'facet',0xca7874,15*s,27,1,6,17,5).rotation.z=-s*.36
    }
    if(id===4){
      m(head,'barrel',f,23*s,18,0,11,10,11).rotation.x=1.57
      m(head,'globe',iron,23*s,18,5,7,7,3)
      m(head,'facet',iron,15*s,0,17,16,10,7).rotation.z=s*.22
    }
    if(id===5){
      m(head,'jewel',0xb188df,20*s,28,-2,7,23,5).rotation.z=-s*.65
      m(head,'globe',0xffbeff,24*s,38,-2,4,4,4,true)
      m(head,'jewel',0x542581,16*s,3,15,18,23,10)
    }
    if(bard){
      m(head,'facet',f,29*s,10,0,15,7,6).rotation.z=s*.43
      m(head,'barrel',gold,15*s,27,0,3,29,3).rotation.z=-s*.4
      m(head,'barrel',gold,22*s,30,0,2,17,2).rotation.z=-s*1.02
      m(head,'stud',sun,29*s,34,0,3,3,3)
      m(head,'stud',ivory,18*s,10,16,3,3,3)
    }
    const lens=id===3||owl
    const eye=joint(head,12*s,0,22)
    eye.rotation.y=.35*s
    if(lens) m(eye,'globe',gold,0,0,1,9.3,9,5.4)
    m(eye,'globe',iron,0,0,2,lens?8:6.4,lens?7.8:5.2,5.4)
    m(eye,'globe',eyes[id],-s,0,6.7,lens?4.7:3.8,lens?4.5:3.3,1.4)
    if(id!==3) m(eye,'globe',iron,-s,0,7.8,1.9,2.9,1)
    m(eye,'stud',0xffffff,-2.2,1.6,8.5,1.15,1.15,.8,true)
    if(!bard && id!==3){
      m(eye,'box',owl?0xe19437:id===4?ivory:iron,0,lens?8:5.5,6,17,3.8,4).rotation.z=s*.24
    }
    if(!owl && id!==5) m(head,'globe',ivory,6*s,-10,23,9,7,8)
    if(id===4||id===3){
      m(head,'barrel',gold,10*s,19,17,10,7,10).rotation.x=1.45
      m(head,'globe',0x167898,10*s,19,21,8,8,4)
      m(head,'stud',0xaaffff,10*s-2,22,25,2,2,1,true)
    }
  }
  if(owl){
    m(head,'jewel',gold,0,-8,27,7,13,9)
    m(head,'jewel',gold,0,19,19,10,18,5)
    m(head,'jewel',c,0,20,23,6,12,4,true)
  } else m(head,'facet',id===5?gold:iron,0,-8,id===5?25:31,5,4,4)
  if([0,5,6,7].includes(id))m(head,'jewel',id===0||bard?ivory:c,0,13,23,4,12,3)
  if(id===2){
    m(head,'barrel',0xdd263e,0,14,0,29,7,25)
    m(head,'jewel',sun,0,14,26,7,7,4)
    m(head,'ring',gold,-28,-10,7,6,6,7)
  }
  return head
}

function kit(w:Workshop,hand:Group,id:number,s:number){
  const m=w.make.bind(w), c=colors[id], tool=joint(hand)
  // Palm and curled digits share the prop pivot, including during IK.
  if(s>0 || id===2 || id===4){
    const pinch=[-1,0,1,-1,1,0,0,1][id]
    m(tool,'stud',0x9b6244,pinch*3,5,4,4,4,4)
    for(const x of [-4,1])m(tool,'box',0x734038,x,-2,6,4,7,4).rotation.z=.22*pinch
  }
  if(id===0&&s<0){
    m(tool,'barrel',iron,0,0,0,3,25,3)
    for(const y of [-12,12])m(tool,'box',gold,0,y,2,9,6,9)
    tool.scale.set(1.13,1.2,1)
    m(tool,'barrel',gold,0,0,9,26,7,26).rotation.x=1.57
    m(tool,'barrel',0x955328,0,0,12,23,6,23).rotation.x=1.57
    m(tool,'stud',gold,0,0,16,10,10,5)
    m(tool,'ring',gold,0,0,17,16,16,12)
    m(tool,'jewel',sun,0,0,18,8,19,6)
    m(tool,'jewel',sun,0,0,18,17,6,6)
  }else if(id===4&&s>0){
    // Split jaws leave the center of the wrench open.
    m(tool,'box',0x98b7cf,9,0,0,42,8,7)
    for(const d of sides){
      m(tool,'box',ivory,28,d*6,0,15,7,7).rotation.z=d*.66
      m(tool,'box',0x9fbad1,36,d*9,0,11,6,6)
    }
    m(tool,'stud',gold,26,0,5,4,4,3)
  }else if(id===0||id===2||id===4){
    const size=id===0?66:id===2?44:32
    m(tool,'barrel',iron,0,0,0,4,26,4).rotation.z=1.57
    m(tool,'box',gold,9,0,0,6,id===0?29:19,9)
    m(tool,'jewel',ivory,10+size*.5,0,0,size*.62,id===0?12:8,5)
    m(tool,'jewel',id===4?0xffbe3c:0x95d6ff,10+size*.5,-3,2,size*.57,6,3)
    m(tool,'jewel',c,10,0,5,6,6,3,true)
    if(id===4)m(tool,'barrel',gold,27,6,0,4,17,4).rotation.z=-.6
  }else if(s<0){
    if(id===1)m(tool,'box',0x983f22,0,1,1,22,27,10).rotation.z=.34
    if(id===3||id===5){
      m(tool,'globe',id===5?0xc1b8ff:iron,0,2,0,12,12,12)
      if(id===5){
        m(tool,'ring',ivory,0,2,0,13,13,15,true).rotation.y=.8
        m(tool,'stud',0x67446d,0,-6,9,8,4,5)
      }
      m(tool,'ring',c,0,2,0,12,12,14,true)
      m(tool,'stud',c,0,2,10,6,6,5,true)
    }
  }else if(id===1||id===5){
    m(tool,'barrel',id===1?0x935328:0x986fb2,0,0,0,3,109,3).rotation.z=1.57
    m(tool,'stud',c,-53,0,0,5,5,5,true)
    if(id===1){
      // A brass orrery, in contrast to Yva's two-pronged conductor.
      m(tool,'ring',gold,51,0,0,18,18,18)
      m(tool,'ring',ivory,51,0,0,15,15,16).rotation.y=1
      m(tool,'globe',c,51,0,0,8,8,8,true)
    }else{
      m(tool,'ring',0xf3afff,55,0,0,17,17,21,true)
      m(tool,'jewel',c,49,0,0,14,7,8,true)
      for(const d of sides){
        m(tool,'barrel',gold,40,9*d,0,3,23,3).rotation.z=d*.82
        m(tool,'jewel',ivory,58,16*d,0,22,6,6)
        m(tool,'jewel',c,69,16*d,0,12,4,4,true)
      }
    }
  }else if(id===3){
    m(tool,'box',iron,4,-8,0,9,19,8).rotation.z=-.26
    m(tool,'box',gold,21,11,0,14,5,4)
    m(tool,'barrel',0x355862,17,0,0,11,45,11).rotation.z=1.57
    for(const x of [6,33])m(tool,'barrel',gold,x,0,0,13,6,13).rotation.z=1.57
    m(tool,'box',c,20,0,10,19,6,4,true)
    for(const d of sides)m(tool,'box',0xaad0d5,42,12*d,0,17,6,6).rotation.z=d*.42
  }else if(id===6){
    for(const d of sides){
      m(tool,'barrel',gold,7,16*d,0,3,37,3).rotation.z=-d*.43
      m(tool,'barrel',indigo,9,36*d,0,3,23,3).rotation.z=d*.72
      m(tool,'jewel',c,10,29*d,1,6,14,3).rotation.z=d*.44
      m(tool,'stud',c,2,45*d,0,3,3,3,true)
    }

  }else{
    m(tool,'facet',gold,-7,0,1,21,17,9)
    m(tool,'globe',0x9d4822,-7,0,6,18,14,6)
    m(tool,'barrel',iron,-4,0,12,6,3,6).rotation.x=1.57
    for(const d of sides){
      m(tool,'box',0xc17b35,23,d*13,5,47,5,7).rotation.z=d*.16
      m(tool,'stud',sun,46,d*17,6,5,5,5)
    }
    for(const x of [17,26,35])m(tool,'box',ivory,x,0,5,1.2,28,2)
    m(tool,'ring',sun,-4,0,13,9,9,5)
    for(const y of [-1,1])m(tool,'stud',gold,42,y*7,3,4,4,4)
    m(tool,'box',gold,25,0,3,50,8,6)
    for(const i of [-3,0,3])m(tool,'box',ivory,12,i,12,65,1,1)
    m(tool,'jewel',c,51,0,4,11,8,4)
  }
  return tool
}

export function recruit(w:Workshop,id:number){
  const m=w.make.bind(w), c=colors[id], coat=coats[id]
  const root=joint(w.root), hip=joint(root,0,55,0), chest=joint(hip)
  const neck=joint(chest,0,56,2), head=face(w,neck,id)
  const cape=joint(chest,0,36,-13)
  // Read the occupation from the back as well as from the held object.
  // Leave the short jackets open so the legs show through on a step.
  if(id===0||id===1||id===6||id===7){
    m(cape,'cuff',coat,0,-21,-6,26,49,10).rotation.x=.33
    for(const d of sides)m(cape,'jewel',id===0?gold:c,21*d,-25,-12,6,30,4).rotation.z=d*.22
  }
  if(id===2||id===6){
    m(cape,'facet',c,-26,2,0,34,6,4).rotation.z=-.12
    m(cape,'cone',c,-52,7,0,6,27,3).rotation.z=1.08
  }
  m(chest,'cuff',coat,0,16,0,22,42,16)
  m(chest,'barrel',iron,0,5,0,20,9,15)
  m(chest,'box',gold,0,5,16,13,10,5)
  m(chest,'box',gold,0,21,16,4,24,3)
  const collar=[0x28738b,ivory,0xc82b39,0xffedc3,0x815837,0xd4a0f4,0xecd9b2,0xffd791][id]
  m(chest,'barrel',collar,0,37,0,24,11,19)
  if(id===3||id===4){
    m(chest,'box',coat,0,20,17,29,23,4)
    for(const d of sides)m(chest,'box',0x512c1d,d*12,28,17,5,20,6).rotation.z=-d*.24
    m(chest,'ring',sun,1,20,20,8,8,8)
  }
  if(id===5||id===6)for(const d of sides){
    m(chest,'facet',collar,d*16,34,11,18,10,11).rotation.z=d*.46
  }
  m(chest,'jewel',sun,0,30,19,8,10,6)
  const tail=joint(hip,0,2,-13)
  if(id===5)for(const d of sides) {
    m(tail,'facet',0x6a34a0,40*d,30,-5,20,50,7).rotation.z=-d*.63
    m(tail,'jewel',c,42*d,32,1,11,34,5).rotation.z=-d*.63
  }
  else if(id===1){
    for(const k of [-1,0,1]){
      const vane=joint(tail,-8,4,-12)
      vane.rotation.z=.82+.42*k
      m(vane,'jewel',indigo,0,25,0,13,31,6)
      m(vane,'jewel',c,0,45,2,7,16,5)
    }
  }else if(id===2){
    // Hooked cat tail with a single brass band.
    m(tail,'barrel',fur[id],-21,0,-9,5,45,5).rotation.z=1.57
    m(tail,'barrel',fur[id],-46,11,-9,5,30,5).rotation.z=.34
    m(tail,'barrel',gold,-51,23,-9,6,6,6).rotation.z=.34
    m(tail,'jewel',0x916493,-58,30,-9,14,7,6).rotation.z=-.58
  }else if(id===3||id===7)m(tail,'globe',ivory,-9,0,-11,15,15,15)
  else if(id===4){
    for(let i=0;i<5;i++){
      m(tail,'cuff',i%2?fur[id]:iron,-12*i-9,i*i*1.9,-12,13,18,12).rotation.z=1.57-i*.23
    }
  }else{
    m(tail,'facet',fur[id],-22,5,-12,32,12,13).rotation.z=-.33
    m(tail,'cone',id===6?indigo:ivory,-45,15,-14,12,29,12).rotation.z=1
  }
  // The outline is part of the role, even in a thumbnail. Fit the
  // equipment to moving joints so it follows weight shifts and recoil.
  const breadth=[1.11,.96,.8,1,.91,.85,.82,1][id]
  neck.position.y+=[0,5,-2,-4,-7,0,2,0][id]
  cape.scale.set([.95,1,.56,.63,.54,.42,.7,.95][id],[.87,1.26,.5,.75,.48,.95,1.2,1.06][id],1)
  if(id===0){
    // Overlapping keel plates, with a bright V above the belt.
    for(const s of sides){
      m(chest,'jewel',gold,12*s,22,14,7,22,5).rotation.z=-s*.69
      m(cape,'jewel',0xac2b20,28*s,-7,-4,13,30,10).rotation.z=-s*.52
    }
  }else if(id===1){
    for(const s of sides){
      m(cape,'jewel',ivory,s*31,3,-4,11,26,5).rotation.z=-s*1.13
      m(chest,'jewel',indigo,19*s,6,-3,19,44,12).rotation.z=s*.28
      m(chest,'jewel',c,22*s,2,8,5,39,4).rotation.z=s*.28
      m(chest,'cuff',ivory,s*19,31,0,12,18,16)
    }
  }else if(id===2){
    for(const j of [0,1]){
      const streamer=joint(cape,-15,-j*7,-5)
      streamer.rotation.z=.1+j*.35
      m(streamer,'jewel',j?0xe9465c:0xff9f64,-33,0,0,40,7,4)
    }
  }else if(id===3){
    m(chest,'globe',iron,-25,19,-18,28,30,19)
    m(chest,'barrel',gold,-32,19,-4,22,9,22).rotation.x=1.57
    m(chest,'globe',0x2ba389,-32,19,0,18,18,9)
    m(chest,'ring',c,-32,19,9,11,11,10,true)
    m(chest,'cuff',gold,-34,47,-13,9,18,9)
    m(chest,'barrel',iron,-34,57,-13,7,15,7)
    m(chest,'barrel',c,-34,64,-13,9,4,9,true)
    m(chest,'box',ivory,-35,23,10,3,14,3).rotation.z=.62
    m(chest,'stud',gold,-32,19,11,4,4,3)
  }else if(id===4){
    for(const s of sides){
      m(hip,'barrel',0xd52e1e,s*28,4,12,6,26,6).rotation.z=-s*.2
      m(hip,'stud',sun,s*31,19,12,4,4,4,true)
      m(hip,'box',0x743c1f,s*23,2,4,16,21,24)
      m(hip,'box',gold,s*23,2,18,12,6,3)
      m(chest,'barrel',iron,s*18,32,-14,8,42,8).rotation.z=-s*.48
    }
    m(chest,'jewel',gold,0,22,19,6,34,4).rotation.z=-.9
  }else if(id===5){
    for(const s of sides){
      m(tail,'jewel',0xca56f5,37*s,5,-12,16,35,6).rotation.z=-s*1.72
      m(tail,'facet',indigo,54*s,47,3,12,16,4).rotation.z=-s*.63
      m(tail,'jewel',0xffd5fc,54*s,47,8,7,11,3,true).rotation.z=-s*.63
      m(tail,'jewel',ivory,63*s,60,-7,5,16,3).rotation.z=-s*.63
    }
  }else if(id===6){
    m(chest,'box',0x512e21,0,19,19,6,45,5).rotation.z=.97
    const sling=joint(chest,-21,25,-21)
    sling.rotation.z=.64
    m(sling,'cuff',0x174d50,0,0,0,12,54,10)
    m(sling,'barrel',gold,0,26,0,12,6,12)
    for(const s of [-1,0,1]){
      m(sling,'barrel',ivory,7*s,34,0,1.3,29,1.3)
      m(sling,'jewel',s?c:gold,7*s,47,0,4,12,3)
    }
  }else if(id===7){
    m(head,'cuff',0x90472c,0,20,0,35,6,30).rotation.z=-.07
    m(head,'facet',0xb0532d,0,23,-4,26,14,24)
    m(head,'jewel',ivory,-22,35,9,6,20,4).rotation.z=.91
    for(const s of sides){
      m(head,'jewel',gold,24*s,43,0,3,13,4).rotation.z=-s*.28
      m(cape,'jewel',c,28*s,-4,0,8,34,6).rotation.z=s*.9
      m(hip,'jewel',0xc58a37,21*s,-2,0,14,34,15).rotation.z=s*.52
      m(hip,'stud',gold,34*s,-24,8,5,5,5)
      m(chest,'jewel',ivory,13*s,31,15,6,18,6).rotation.z=-s*.7
    }
  }
  const arms=sides.map(s=>{
    const shoulder=joint(chest,s*21*breadth,30,2)
    if(id===0){
      m(shoulder,'cuff',gold,2*s,2,0,17,17,18)
      m(shoulder,'cuff',0xc08238,2*s,7,0,16,16,17)
      m(shoulder,'jewel',sun,2*s,5,15,7,10,5)
    }
    m(shoulder,'globe',gold,0,0,0,11,11,11)
    m(shoulder,'facet',coat,0,2,4,10,10,10)
    m(shoulder,'barrel',indigo,12*s,0,0,7,25,7).rotation.z=1.57
    const elbow=joint(shoulder,24*s,0,0)
    m(elbow,'globe',iron,0,0,0,8,8,8)
    m(elbow,'cuff',coat,11*s,0,0,7.8,22,7.8).rotation.z=1.57
    m(elbow,'barrel',gold,18*s,0,0,8,4,8).rotation.z=1.57
    const hand=joint(elbow,24*s,0,0)
    m(hand,'facet',0x51384b,0,0,0,7.5,7.5,7.5)
    return {shoulder,elbow,hand,tool:kit(w,hand,id,s)}
  })
  const grip=arms[1].tool
  const bow=id===6?{
    cords:sides.map(()=>m(grip,'barrel',ivory,0,0,0,1,1,1)),
    arrow:joint(grip)
  }:undefined
  if(bow){
    m(bow.arrow,'box',ivory,33,0,0,66,2,2)
    m(bow.arrow,'jewel',c,68,0,0,11,5,5,true)
    m(bow.arrow,'jewel',gold,9,0,0,9,5,3)
  }
  const moving=joint(grip)
  if(id===1){
    moving.position.x=51
    m(moving,'ring',c,0,0,0,23,23,20,true)
    m(moving,'stud',ivory,0,23,0,4,4,4)
  }else if(id===3){
    m(moving,'barrel',iron,41,0,0,8,19,8).rotation.z=1.57
    m(moving,'barrel',c,50,0,0,9,4,9,true).rotation.z=1.57
  }else if(id===5){
    moving.position.x=64
    m(moving,'jewel',ivory,0,0,0,8,8,8,true)
  }else if(id===4){
    m(moving,'cone',gold,32,12,0,6,16,5).rotation.z=1.3
  }else if(id===7){
    for(const y of [-5,0,5])m(moving,'box',c,10,y,14,55,1.3,1,true)
  }
  const legs=sides.map(s=>{
    const boot=joint(root,s*16,6,0)
    boot.scale.x=breadth
    m(boot,'box',iron,0,0,3,17,10,23)
    m(boot,'box',gold,0,-4,3,18,3,24)
    m(boot,'cuff',coat,0,10,-2,9,14,9)
    m(boot,'barrel',gold,0,16,-2,10,4,10)
    return {boot,thigh:m(root,'cuff',indigo,0,0,0,1,1,1),shin:m(root,'barrel',iron,0,0,0,1,1,1),
      knee:m(root,'facet',coat,0,0,0,10,10,10)}
  })
  return {id,root,hip,chest,cape,neck,head,tail,arms,legs,bow,moving}
}
export type Hero=ReturnType<typeof recruit>
