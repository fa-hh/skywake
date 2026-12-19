'use strict'

const assert = require('node:assert/strict')
const { rules } = require('../scripts/build.cjs')
const { hero, slot, cap, trapLive } = new Function(
  "'use strict';\n" + rules() + '\nreturn {hero, slot, cap, trapLive}'
)()

// A fixed route and policy make both turn styles directly comparable.
function decide(s) {
  if (s.pass) return ['ready']
  if (s.waiting) return ['endTurn']
  switch (s.phase) {
    case 'map': {
      const route = s.mode === 2 ? [7, 8, 15, 16, 23, 17, 11, 18, 19] : [7, 8, 15, 16, 17, 11, 18, 19]
      return ['move', route[s.moves]]
    }
    case 'landing': return ['enter', s.floor ? 1 : 0]
    case 'room': return s.room.result ? ['roomLeave'] : ['roomPick', 0]
    case 'loot': {
      if (!s.loot.length) return ['continue']
      const k = slot(s.loot[0].id)
      const recipient = s.party.findIndex(h => h.gear[k] == null || h.gear[k] >= 9)
      return ['collect', recipient < 0 ? 1 : recipient]
    }
    case 'research': return ['research', (s.turn + s.seed) % 2]
    case 'inn': {
      const wounded = s.party.findIndex(h => h.hp < cap(s, h))
      return wounded < 0 ? ['leave'] : ['care', wounded]
    }
    case 'shop': return ['take', s.coins >= 9 ? 0 : 3]
    case 'site':
    case 'cache': return ['take', 1]
    case 'battle': {
      if (s.battle.side || s.used) return [hero(s).focus >= 2 ? 'skill' : 'strike']
      const wounded = s.party.findIndex(h => h.hp <= 14)
      if (wounded >= 0 && s.tonics) return ['drink', wounded]
      if (trapLive(s.battle) && hero(s).id === 4) return ['snip']
      return ['aim']
    }
    default: assert.fail('Unexpected phase ' + s.phase)
  }
}

module.exports = { decide }
