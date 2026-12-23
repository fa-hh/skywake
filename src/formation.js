// Both renderers, the path planner and the hit areas share these coordinates.
// Seats are indexed by saved ID. Screen order belongs to seatRows.
const deckPlans={
 wide:{w:1100,h:880,k:.66,scale:1.04,span:244,left:326,top:168,pitch:220,
  foes:[[],[[909,412]],[[909,184],[909,624]],[[909,130],[909,422],[909,714]]]},
 tall:{w:832,h:844,k:.64,scale:.94,span:196,left:246,top:160,pitch:211,
  foes:[[],[[698,398]],[[698,181],[698,604]],[[698,115],[698,396],[698,677]]]}
}
for(const plan of Object.values(deckPlans)){
 plan.seats=Array.from({length:berths.length},(_,q)=>[plan.left+columnOf(q)*plan.span,plan.top+station(q)*plan.pitch])
}
