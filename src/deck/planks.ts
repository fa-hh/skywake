import { Workshop, joint, deckPoint, gold, tilt, type Layout } from './shop'

// A planked flight deck. All dimensions map to the same berth centers as
// the interface and the illustrated edition.
export function ship(w:Workshop,l:Layout){
  const m=w.make.bind(w)
  const deck=joint(w.root)
  const aft=l.seats.length?125:138, far=deckPoint([0,aft],l).z
  const depth=(l.h-aft)/Math.sin(tilt)
  const wood=[0x30293c,0x382e41,0x423344,0x3c3040,0x332c42]
  const trim=0x9e6030
  m(deck,'box',0x101324,0,-13,far+depth/2,l.w,10,depth)
  const rows=l.seats.length?24:16
  const pitch=depth/rows
  for(let i=0;i<rows;i++){
    const z=far+pitch*(i+.5)
    const cut=l.w*((i*7%13)/18-.34)
    for(const s of [-1,1]){
      const width=l.w/2-cut*s
      m(deck,'box',wood[(i+(s+1)*2)%5],cut+s*width/2,-6,z,width-3,6,pitch-4)
      m(deck,'barrel',trim,cut+s*10,-3,z,3,2,3)
      m(deck,'box',0x735049,cut+s*width/2,-3,z+pitch*.45,width-5,1.2,2)
    }
  }
  m(deck,'box',0x41213a,0,9,far,l.w,20,19)
  m(deck,'box',gold,0,20,far,l.w,3,21)
  const posts=l.tall?6:10
  for(let i=0;i<=posts;i++){
    const x=(i/posts-.5)*l.w
    m(deck,'barrel',trim,x,20,far,7,32,8)
    m(deck,'globe',0xffd683,x,37,far,7,7,7,true)
    m(deck,'cuff',gold,x,30,far,9,5,9)
  }
  const rings=l.seats.map(pos=>{
    const v=deckPoint(pos,l)
    const base=joint(deck,v.x,0,v.z)
    base.scale.x=.84
    m(base,'barrel',0x855536,0,-2,0,84,5,65)
    m(base,'barrel',0x162638,0,.1,0,81,3,62)
    m(base,'ring',0x69808a,0,2,0,75,56,40).rotation.x=-Math.PI/2
    for(const s of [-1,1])m(base,'jewel',gold,75*s,4,0,10,3,9)
    const active=joint(base)
    m(active,'ring',0x6ef7dc,0,4,0,81,64,46,true).rotation.x=-Math.PI/2
    return active
  })
  if(l.seats.length){
    // Infer rail and seam positions from the layout.
    // The seat array is in save ID order, not physical order.
    const [left,right]=[...new Set(l.seats.map(pos=>pos[0]))].sort((a,b)=>a-b)
    const span=right-left
    for(let i=0;i<=2;i++){
      const x=left+(i-.5)*span-l.w/2
      m(deck,'box',0x10162a,x,-2,far+depth/2,10,6,depth)
      m(deck,'box',trim,x,1,far+depth/2,3,2,depth)
      for(let j=1;j<=6;j++)m(deck,'stud',gold,x,2,far+j*depth/7,4,4,4)
    }
    for(let j=1;j<4;j++){
      const v=deckPoint([(left+right)/2,l.h*j/4],l)
      m(deck,'box',trim,v.x,1,v.z,2*span,2,7)
    }
  }
  return rings
}
