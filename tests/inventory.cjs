'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, webkit } = require('playwright');
const { open, url } = require('./browser.cjs');

const lantern = [
  ['strike'], ['endTurn'], ['skill'], ['endTurn'], ['target', 1], ['aim'],
  ['strike'], ['endTurn'], ['element'], ['endTurn'], ['riposte'], ['skill'],
];

async function replay(browser, fixture, width, height) {
  const { p, press, load, close } = await open(browser, width, height, {
    deviceScaleFactor: 1, reducedMotion: 'reduce',
  });
  const dir = process.env.INVENTORY_CAPTURES;
  const capture = async name => {
    if (dir) await p.screenshot({ path: path.join(dir, `${fixture}-${browser.browserType().name()}-${width}-${name}.png`) });
  };
  const state = () => p.evaluate(() => ({
    save: pack(g), gear: g.party.map(hero => [...hero.gear]), stash: [...g.bag],
    pending: g.loot.map(item => item.id), draws: g.draws, actions: g.actions.length,
  }));
  async function resume(expected) {
    await p.reload();
    await press('resume');
    assert.deepEqual(await state(), expected);
    assert.equal(await p.locator('dialog[open] .treasure').count(), Number(expected.pending.length > 0));
  }
  async function checkRows(region, count, touchCheck = false) {
    const rows = region.locator('tr[data-stat]');
    assert.equal(await rows.count(), count);
    if (touchCheck && width === 320 && browser.browserType().name() === 'chromium') {
      const session = await p.context().newCDPSession(p);
      const rect = await region.boundingBox();
      const x = Math.round(rect.x + rect.width / 2);
      const y = Math.round(rect.y + rect.height * 0.8);
      try {
        await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        for (let step = 1; step <= 8; step++) {
          await session.send('Input.dispatchTouchEvent', {
            type: 'touchMove', touchPoints: [{ x, y: y - Math.round(rect.height * step / 16) }],
          });
        }
        await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await p.waitForFunction(el => el.scrollTop > 15, await region.elementHandle());
      } finally {
        await session.detach();
      }
    }
    for (const row of await rows.all()) {
      await row.scrollIntoViewIfNeeded();
      assert.ok(await row.evaluate(el => {
        const bounds = el.getBoundingClientRect();
        const content = el.closest('.tradeContent,.rewardStats,.overview');
        const region = content.getBoundingClientRect();
        const bar = content.matches('.overview') && innerWidth>850 ? region : content.parentElement.querySelector('.lootActions').getBoundingClientRect();
        return bounds.top >= region.top - 1 && bounds.bottom <= Math.min(bar===region?bar.bottom:bar.top, region.bottom) + 1 &&
          el.contains(document.elementFromPoint(bounds.left + bounds.width/2, bounds.top + bounds.height/2));
      }), await row.innerText());
    }
  }
  async function transfer(from, to, slot, scenario) {
    const before = await state();
    const displaced = before.gear[to][slot];
    const sent = before.gear[from][slot];
    assert.notEqual(sent, null);
    await press('pack', null, 'header [data-do=pack]');
    await press('owner', from);
    const worn = p.locator('dialog .worn');
    if (!await worn.evaluate(el => el.open)) await press(null, null, 'dialog .worn > summary');
    await press('trade', slot * 4 + from);
    const code = slot * 16 + from * 4 + to;
    await press('previewTrade', code);
    const preview = p.locator('.tradeContent');
    const cards = await preview.locator('.slotCard').evaluateAll(nodes => nodes.map(n => n.dataset.item));
    assert.deepEqual(cards, [sent, displaced, displaced, sent].map(v => v == null ? '' : String(v)));
    assert.deepEqual(await state(), before);
    const footer = p.locator('.tradeConfirm .lootActions');
    assert.equal(await preview.evaluate(el => el === document.activeElement), true);
    if (width > 320) {
      await p.keyboard.press('Tab');
      assert.equal(await footer.locator('[data-do=cancelTrade]').evaluate(el => el === document.activeElement), true);
      await p.keyboard.press('Tab');
      assert.equal(await footer.locator('[data-do=confirmTrade]').evaluate(el => el === document.activeElement), true);
      await p.keyboard.press('Shift+Tab');
      await p.keyboard.press('Shift+Tab');
      assert.equal(await preview.evaluate(el => el === document.activeElement), true);
    }
    await capture(scenario + '-preview-top');
    const heads=preview.locator('section h3');
    const names=await heads.allTextContents();
    assert.equal(names.length,2);
    if(width>320) {
      const first=await heads.first().boundingBox(), second=await heads.last().boundingBox();
      assert.ok(first.x+first.width<second.x && first.y===second.y);
    } else {
      for (const i of [1,0]) {
        await press('jumpOwner',i);
        const title=await heads.nth(i).boundingBox(), box=await preview.boundingBox();
        assert.ok(title.y>=box.y-1 && title.y<box.y+40);
        assert.equal(await p.locator('.exchange').evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('.ownerLinks').getBoundingClientRect().top),true);
        assert.deepEqual(await state(),before);
        await capture(scenario+'-'+names[i]);
      }
    }
    await checkRows(preview, 18, scenario === 'pending-swap');
    await capture(scenario + '-preview-bottom');
    await press('cancelTrade');
    assert.deepEqual(await state(), before);
    if (!await worn.evaluate(el => el.open)) await press(null, null, 'dialog .worn > summary');
    await press('trade', slot * 4 + from);
    await press('previewTrade', code);
    await press('confirmTrade', code);
    const after = await state();
    const expected = before.gear.map(items => [...items]);
    expected[from][slot] = displaced;
    expected[to][slot] = sent;
    assert.deepEqual(after, { ...before, gear: expected, save: after.save, actions: before.actions + 1 });
    await press('close');
    await resume(after);
    return after;
  }

  try {
    await p.goto(url);
    await load(fixture);
    const atPier = fixture === 'lantern-pier';
    if (atPier) {
      for (const [action, target] of lantern) {
        await press(action, target, action === 'target' ? '.aimpoint[data-i="1"]' : undefined);
      }
    }
    const before = await state();
    assert.equal(before.pending.length, atPier ? 2 : 1);
    if(!atPier){
      for(const [i,name] of [[3,'Nix'],[0,'Yva']]){
        if(!i)await press('recipient',i);
        assert.equal(await p.locator('.recipients .chosen').innerText(),name);
        assert.equal(await p.locator('.rewardStats .slotCard').last().getAttribute('data-item'),'2');
        await capture(name+'-drop');
        if(width===320&&i)await press('toggleSheet');
        const panel=p.locator('.overview');
        assert.equal(await panel.isVisible(),true);
        assert.match(await panel.innerText(),new RegExp(name));
        assert.equal(await panel.locator('.outfit div').count(),3);
        assert.equal(await panel.locator('.classNotes small').count(),3);
        if(width>320)assert.equal(await panel.evaluate(el=>el.scrollHeight<=el.clientHeight+1&&el.getBoundingClientRect().left>document.querySelector('.rewardStats').getBoundingClientRect().right),true);
        await capture(name+'-sheet');
        await checkRows(panel,9,true);
        await capture(name+'-last');
        assert.deepEqual(await state(),before);
      }
      if(width===320)await press('toggleSheet');
    }
    await press('recipient', atPier ? 1 : 0);
    const match = p.locator('dialog .match');
    assert.equal(await match.locator('tr[data-stat]').count(), 9);
    assert.deepEqual(await match.locator('[data-stat=elementHit] td').allTextContents(),
      atPier ? ['90%', '102%', '+12 pp'] : ['90%', '78%', '−12 pp']);
    assert.match(await match.innerText(), /Raw hit ratings/);
    await capture('reward-stats-top');
    await checkRows(p.locator('.rewardStats'), 9, true);
    await capture('reward-stats-bottom');
    await press('close');
    assert.equal(await p.locator('.pendingLoot [data-do=pack]').count(), 1);
    await press(null, null, '.pendingLoot [data-do=pack]');
    await press('compareLoot');
    assert.equal(await match.count(), 1);
    await press('close');
    assert.deepEqual(await state(), before);

    await transfer(0, 1, 0, 'pending-swap');
    await press('close');
    await transfer(1, 0, 0, 'pending-swap-back');
    const receiver = atPier ? 1 : 0;
    await press('recipient', receiver);
    await press('collect', receiver);
    if (atPier) await press('collect', 4);
    const collected = await state();
    assert.deepEqual(collected.pending, []);
    const k = atPier ? 2 : 0;
    assert.equal(collected.gear[receiver][k], before.pending[0]);
    assert.deepEqual(collected.stash, atPier ? [before.pending[1]] : [...before.stash, before.gear[0][0]]);
    await resume(collected);
    const next = atPier ? 2 : 1;
    await transfer(receiver, next, k, 'collected-trade');
    const returned = await transfer(next, receiver, k, 'collected-trade-back');
    assert.deepEqual(returned.gear, collected.gear);
    assert.deepEqual(returned.stash, collected.stash);

    if (atPier) {
      await press('continue');
      while (await p.evaluate(() => g.phase === 'research')) {
        await press('study', 0);
        await press('research', 0);
      }
      await press('enter', 1);
      for (let i = 0; i < 4 && await p.evaluate(() => g.turn !== 1); i++) {
        await press('guard');
        await press('endTurn');
      }
      const setup = await p.evaluate(() => {
        const h = hero(g), e = current(g);
        return { hero: who(h), raw: ratings(g,h).elementHit, foe: e.name, evasion: [0,6,3][e.type]+(e.boss?4:0),
          rigging: station(g.battle.seats[g.turn]) === 1 ? 10 : 0 };
      });
      assert.equal(setup.hero, 'Orris');
      assert.equal(setup.raw, 102);
      await press('aim');
      await press('anchor');
      await press('element', 1);
      const roll = await p.evaluate(() => g.dice[0]);
      assert.match(roll.label, /^Rimeglass/);
      assert.equal(roll.chance, Math.min(100, setup.raw - setup.evasion + setup.rigging + 20));
      assert.equal(roll.chance, 100);
      assert.equal(roll.ok, roll.value <= roll.chance);
      console.log(width, JSON.stringify({ ...setup, aim: 20, roll }));
    }
    console.log('passed', fixture, width, height, browser.version());
  } finally {
    await close();
  }
}

async function main() {
  if (process.env.INVENTORY_CAPTURES) fs.mkdirSync(process.env.INVENTORY_CAPTURES, { recursive: true });
  for (const [type, width, height] of [[chromium, 1376, 733], [webkit, 320, 568], [chromium, 320, 568]]) {
    const browser = await type.launch();
    try {
      for (const fixture of ['lantern-pier', 'overload']) await replay(browser, fixture, width, height);
    } finally {
      await browser.close();
    }
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
