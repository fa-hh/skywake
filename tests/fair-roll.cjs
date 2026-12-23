'use strict';

const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const { open, url } = require('./browser.cjs');
const { order } = require('./voyage-seven-matrix.cjs');
const { rules } = require('../scripts/build.cjs');
const g = new Function(rules()+'\nreturn {action,pack,unpack,rolesVoyage,lootVoyage}')();

const names = ['Brin', 'Orris', 'Nix', 'Pip', 'Kit', 'Yva', 'Tao', 'Una'];

function replay(route, create) {
  let s = create([0, 3, 1, 13, 2, 5, 7], 1);
  const saves = {};
  let reloads = 0;
  while (s.phase !== 'end') {
    assert.ok(++reloads < 400);
    const command = order(s, 'counter', route);
    if (command[0] === 'roomLeave' && s.floor === 1) saves.choice = g.pack(s);
    g.action(s, command);
    const saved = g.pack(s);
    const restored = g.unpack(saved);
    assert.deepEqual(restored, s);
    assert.equal(g.pack(restored), saved);
    s = restored;
    if (command[0] === 'roomLeave' && s.floor === 1) saves.firstLanding = saved;
    if (command[0] === 'roomLeave' && s.floor === 2) saves.callback = saved;
  }
  assert.equal(s.result, 'won');
  assert.equal(s.finale.route, Number(route[2]));
  assert.deepEqual(s.routeLedger, Array.from(route.slice(0, 2), Number));
  saves.ending = g.pack(s);
  console.log('Format', JSON.parse(saves.ending).version, route, 'won with', reloads, 'command-by-command save checks');
  return saves;
}

async function browserReplay(type, width, height, route, saves) {
  const lane = Number(route[0]);
  const browser = await type.launch();
  const { p, press, close } = await open(browser, width, height, { reducedMotion: 'reduce' });
  const state = () => p.evaluate(() => pack(g));
  async function importSave(text) {
    await press('saves');
    await press('import');
    await p.locator('#import').setInputFiles({
      name: 'fair-roll.json', mimeType: 'application/json', buffer: Buffer.from(text),
    });
    await press('restore');
    assert.equal(await state(), text);
  }
  async function resume(expected) {
    await p.reload();
    await press('resume');
    assert.equal(await state(), expected);
  }
  async function revealHandoff() {
    if (await p.evaluate(() => g.pass)) await press('ready');
  }
  try {
    await p.goto(url);
    await importSave(saves.choice);
    const chosen = p.locator(`[data-do=roomLeave][data-i="${lane}"]`);
    const voice = chosen.locator('[data-roll-keeper]');
    const speaker = await voice.getAttribute('data-roll-keeper');
    assert.ok(['2', '5', '7'].includes(speaker));
    assert.match(await voice.innerText(), new RegExp(names[speaker]));
    assert.notEqual(await p.locator(`[data-do=roomLeave][data-i="${1-lane}"] [data-roll-keeper]`)
      .getAttribute('data-roll-keeper'), speaker);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (process.env.MEDIA) {
      await chosen.scrollIntoViewIfNeeded();
      await p.screenshot({path: `${process.env.MEDIA}/${type.name()}-${route}-choice.png`});
    }
    await press('roomLeave', lane);
    assert.equal(await state(), saves.firstLanding);
    await resume(saves.firstLanding);

    await importSave(saves.callback);
    await resume(saves.callback);
    await revealHandoff();
    const callback = p.locator(`[data-fair-roll="${lane}"]`);
    assert.match(await callback.innerText(), new RegExp(names[speaker]));
    assert.match(await callback.innerText(), lane ? /hangs the wreck bell/ : /pins the glass roll/);
    if (process.env.MEDIA) await p.screenshot({path: `${process.env.MEDIA}/${type.name()}-${route}-callback.png`});

    await importSave(saves.ending);
    await resume(saves.ending);
    assert.match(await p.locator('.epilogue h1').innerText(), route[2] === '1' ? /beacon/i : /still wheel/i);
    assert.match(await callback.innerText(), lane ? /families on the quay/ : /harbour clerk/);
    assert.match(await callback.innerText(), new RegExp(names[speaker]));
    if (process.env.MEDIA) {
      await callback.scrollIntoViewIfNeeded();
      await p.screenshot({path: `${process.env.MEDIA}/${type.name()}-${route}-ending.png`});
    }

    // Check that every hero can speak in at least one route and that only
    // recruited heroes speak. The roster is unchanged by later turn order.
    const speakers = await p.evaluate(() => {
      const covered = new Set(), voices = new Set();
      for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) {
        const s = lootVoyage([0, 3, 0, 13, a, b], 1);
        for (const route of [0, 1]) {
          const id = rollKeeper(s, route);
          if (id !== a && id !== b) throw Error('Speaker is not in the crew');
          covered.add(id);
          voices.add(rollVoices[id][route]);
        }
      }
      return [covered.size, voices.size];
    });
    assert.equal(speakers[0], 8);
    assert.ok(speakers[1] >= 8);
    console.log(type.name(), width, route, names[speaker], 'choice, callback, ending and roster coverage passed');
  } finally {
    try { await close(); } finally { await browser.close(); }
  }
}

async function main() {
  for (const route of ['000', '111', '011', '100']) {
    replay(route, g.rolesVoyage);
    const saves = replay(route, g.lootVoyage);
    await browserReplay(chromium, 1376, 733, route, saves);
    await browserReplay(webkit, 320, 568, route, saves);
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
