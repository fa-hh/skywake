import { Workshop, joint, gold, iron, ivory, sun, sides } from './shop'

export function hatch(w:Workshop,type:number,boss:boolean) {
  const m=w.make.bind(w), root=joint(w.root), body=joint(root), skull=joint(body,0,9,13)
  const shell=[0xd54a20,0x296a9a,0x693caa][type], lit=[0xff8832,0x43fafa,0xff75dd][type]
  const carapace=[0x75251a,0x113154,0x361b61][type]
  m(body,'facet',carapace,0,0,-8,40,44,35)
  m(body,'facet',iron,0,-12,6,33,38,33)
  m(body,'jewel',lit,0,-27,34,11,20,9,true)
  m(skull,'facet',iron,0,1,7,37,29,25)
  m(skull,'facet',shell,0,15,7,40,25,25)
  m(skull,'jewel',type===1?gold:lit,0,-5,34,10,type===1?30:18,16)
  const jaw=joint(skull,0,-14,22)
  m(jaw,'facet',carapace,0,-8,0,23,14,18)
  for(const s of sides){
    const mask=joint(skull,16*s,4,30)
    mask.rotation.z=s*.28
    m(mask,'box',lit,0,0,1,20,7,6,true)
    m(mask,'box',ivory,0,0,5,11,3,3,true)
    m(mask,'jewel',gold,0,7,3,20,5,6)
    m(mask,'jewel',shell,6*s,-12,1,12,17,9)
    m(jaw,'cone',ivory,15*s,0,12,5,20,5).rotation.z=s*.24
    if(boss){
      m(skull,'cone',gold,18*s,37,7,12,42,12).rotation.z=-s*.51
      m(skull,'stud',sun,29*s,55,7,4,4,4,true)
    }
  }
  if(boss)m(skull,'jewel',lit,0,39,12,11,25,11,true)
  if(type===0){
    body.scale.set(1.12,.84,1.08)
    for(const s of sides){
      m(body,'facet',carapace,41*s,-29,0,22,18,24)
      m(body,'cuff',iron,46*s,-47,3,18,19,22)
      m(body,'box',shell,46*s,-55,13,35,10,32)
    }
    m(skull,'cone',gold,0,30,31,9,42,10).rotation.x=.64
    m(body,'facet',shell,0,1,-29,42,48,31)
  }
  if(type===1){
    body.scale.set(1.05,.95,1)
    m(skull,'jewel',gold,0,-6,39,10,14,26)
    for(const s of sides)m(skull,'jewel',lit,22*s,31,2,7,30,7).rotation.z=-s*.45
  }else if(type===2){
    body.scale.set(.74,1.04,.9)
    m(body,'ring',gold,0,34,-8,44,44,36).rotation.x=1.16
    for(const s of [-1,0,1]){
      m(body,'jewel',s?shell:lit,18*s,-36,0,8,s?32:44,8).rotation.z=.22*s
    }
  }
  const fins=sides.map(s=>{
    const wing=joint(body,30*s,10,-10)
    const tip=joint(wing,s*35,14,0)
    if(type===0){
      m(wing,'facet',carapace,18*s,3,9,29,44,21).rotation.z=-s*.52
      m(wing,'jewel',lit,15*s,0,29,16,32,5).rotation.z=-s*.52
      m(wing,'facet',shell,18*s,7,0,24,36,19).rotation.z=-s*.52
      m(wing,'jewel',lit,21*s,13,16,10,28,5).rotation.z=-s*.52
      m(tip,'cone',carapace,9*s,2,-3,14,49,10).rotation.z=-s*1.1
      m(tip,'jewel',gold,11*s,3,7,9,26,4).rotation.z=-s*1.1
    }else if(type===1){
      wing.scale.x=1.16
      m(tip,'jewel',ivory,28*s,12,2,26,6,6)
      m(wing,'barrel',gold,s*19,7,0,5,43,5).rotation.z=-s*1.22
      for(let j=0;j<4;j++){
        m(tip,'jewel',j%2?shell:carapace,(20-11*j)*s,-5-j*7,1-j*4,11,35,7).rotation.z=-s*(1.12-.12*j)
        m(tip,'jewel',lit,(23-11*j)*s,-5-j*7,7-j*4,4,24,3).rotation.z=-s*(1.12-.12*j)
      }
    }else{
      m(wing,'jewel',shell,20*s,6,0,40,23,10)
      m(tip,'cone',shell,16*s,-12,1,19,64,10).rotation.z=-s*2.15
      m(tip,'jewel',lit,12*s,-9,10,8,33,4).rotation.z=-s*2.15
      m(wing,'jewel',carapace,14*s,25,0,14,39,8).rotation.z=-s*.92
      m(wing,'jewel',lit,14*s,25,8,5,33,4).rotation.z=-s*.92
    }
    const claw=joint(body,s*29,-12,9)
    m(claw,'facet',shell,7*s,-8,0,13,17,12)
    m(claw,'barrel',gold,9*s,-18,0,11,5,11)
    for(const k of sides)m(claw,'cone',ivory,9*s+5*k,-30,3,5,25,5).rotation.x=2.8
    return {wing,tip,claw}
  })
  return {root,body,skull,jaw,fins,type,boss,lit}
}
export type Monster=ReturnType<typeof hatch>
