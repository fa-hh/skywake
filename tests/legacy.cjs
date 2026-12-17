'use strict'
// Portable mid-fight saves recorded with seed 5 after the first Strike.
const saves=[
  [1, 3831441297, [['ready'], ['move', 14], ['strike'], ['ready']]],
  [2, 1195953121, [['ready'], ['move', 14], ['strike']], 1],
  [3, 3686084879, [['ready'], ['move', 14], ['strike']], 1, -1],
  [4, 15277441,   [['ready'], ['move', 14], ['strike']], 1, -1, -1]
]
module.exports=saves.map(([version,check,...tail])=>JSON.stringify({
  game:'Skywake',version,check,data:[[0,0,1,5,0,1,2,3],...tail]
}))
