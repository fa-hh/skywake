'use strict';

const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const { open, url, metal } = require('./browser.cjs');

async function controls(browser) {
  const { p, press, load, close } = await open(browser, 320, 568, { reducedMotion: 'reduce' });
  const state = () => p.evaluate(() => g ? pack(g) : null);
  const title = () => p.locator('dialog[open] #modalTitle').innerText();
  const tap = async selector => {
    const target = p.locator(selector);
    const bounds = await target.boundingBox();
    assert.ok(bounds && bounds.x >= -1 && bounds.y >= -1 &&
      bounds.x + bounds.width <= 321 && bounds.y + bounds.height <= 569 &&
      bounds.width >= 44 && bounds.height >= 44, selector + ' ' + JSON.stringify(bounds));
    await p.touchscreen.tap(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await p.waitForFunction(() => !busy);
  };
  async function checkMenu(key, name, topic, selector) {
    const before = await state();
    await p.keyboard.press(key);
    assert.equal(await title(), name);
    const hint = p.locator(`[data-tip="${topic}"]`);
    assert.equal(await hint.count(), 1);
    // Shortcut keys must stay scoped to the main surface, even inside read-only dialogs.
    await p.keyboard.press('1');
    await p.keyboard.press('v');
    assert.equal(await title(), name);
    assert.equal(await state(), before);
    await hint.locator('button').tap();
    assert.equal(await hint.count(), 0);
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('dialog[open]').count(), 0);
    await tap(selector);
    assert.equal(await title(), name);
    assert.equal(await hint.count(), 0);
    await p.keyboard.press('Escape');
  }

  try {
    await p.goto(url);
    const guide = require('node:fs').readFileSync(require('node:path').join(__dirname, '../docs/shortcuts.md'),'utf8');
    const printed = [...guide.matchAll(/^\| (.) \| ([^|]+) \|$/gm)].map(([,key,name]) => [key,name]);
    assert.deepEqual(printed,await p.evaluate(() => shortcuts.map(([key,name]) => [key,name])));
    await tap('[data-do=release]');
    assert.match(await title(),/Skywake · 7\.2/);
    assert.match(await p.locator('.versions').innerText(),/Format 11 · voyage rules 2/);
    await p.keyboard.press('Escape');
    await p.keyboard.press('?');
    assert.equal(await title(), 'Field guide');
    assert.deepEqual(await p.locator('.shortcutList div').evaluateAll(nodes=>nodes.map(el=>[el.querySelector('kbd').textContent,el.querySelector('dd').textContent])),printed);
    assert.equal(await p.locator('[data-tip=guide]').count(), 1);
    await p.locator('[data-tip=guide] button').tap();
    await p.keyboard.press('Escape');
    await p.keyboard.press('v');
    assert.equal(await title(), 'Saved voyages');
    await p.keyboard.press('Escape');

    await press('fair');
    await press('pace', 1);
    await press('recruit');
    await press('local', 1);
    await press('sail');
    assert.ok(await p.evaluate(() => g.pass));
    const handoff = await state();
    for (const key of ['1','2','3','4','a','s','e','i','p']) await p.keyboard.press(key);
    assert.equal(await state(), handoff);
    await p.keyboard.press('r');
    assert.equal(await p.evaluate(() => g.pass), false);
    await press('enter', 0);
    if (await p.evaluate(() => g.pass)) await press('ready');
    await p.evaluate(() => window.scrollTo(0, 0));

    await p.keyboard.press('?');
    assert.equal(await title(), 'Field guide');
    await p.keyboard.press('Escape');
    await checkMenu('m', 'Game menu', 'menu', 'header [data-do=menu]');
    await checkMenu('g', 'Crew gear', 'gear', 'header [data-do=pack]');
    await checkMenu('l', 'Voyage log', 'log', 'header [data-do=log]');
    await checkMenu('v', 'Saved voyages', 'save', 'header [data-do=saves]');
    await p.keyboard.press('i');
    assert.match(await title(), /Intent/);
    assert.equal(await p.locator('[data-tip=intel]').count(), 1);
    await p.keyboard.press('Escape');
    await tap('.timeline [data-do=intent]');
    assert.match(await title(), /Intent/);
    await p.keyboard.press('Escape');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    await p.keyboard.press('1');
    assert.equal(await p.evaluate(() => g.waiting?.op), 'strike');
    const spent = await state();
    await p.keyboard.press('1');
    assert.equal(await state(), spent);
    await p.keyboard.press('e');
    assert.ok(await p.evaluate(() => g.pass));
    await p.locator('.curtain [data-do=ready]').tap();
    assert.equal(await p.evaluate(() => g.pass), false);
    await p.evaluate(() => new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    await tap('[data-order=strike]');
    assert.equal(await p.evaluate(() => g.waiting?.op), 'strike');
    await tap('[data-order=endTurn]');
    assert.ok(await p.evaluate(() => g.pass));

    await p.reload();
    await press('resume');
    await p.keyboard.press('m');
    assert.equal(await p.locator('[data-tip=menu]').count(), 0);
    await press('guide');
    await press('resetHints');
    await p.keyboard.press('Escape');
    await p.keyboard.press('m');
    assert.equal(await p.locator('[data-tip=menu]').count(), 1);
    await p.keyboard.press('Escape');
    await load('rocket-garden');
    const beforeStep = await state();
    await p.keyboard.press('s');
    assert.match(await title(), /^Step/);
    await p.keyboard.press('Escape');
    assert.equal(await state(), beforeStep);
    await p.keyboard.press('4');
    assert.match(await title(), /Rimeglass/);
    await p.keyboard.press('Escape');
    assert.equal(await state(), beforeStep);
    await p.keyboard.press('a');
    assert.equal(await p.evaluate(() => g.actions.at(-1)[0]), 'aim');
    await p.keyboard.press('2');
    assert.equal(await p.evaluate(() => g.waiting?.op), 'guard');
    await load('rocket-garden');
    const beforeDisabled = await state();
    await p.keyboard.press('3');
    assert.equal(await state(), beforeDisabled);
    await p.keyboard.press('4');
    await press('element', 1);
    await p.keyboard.press('e');
    await press('teaPicker');
    await press('confirmTea', 1);
    await press('tea', 1);
    await p.keyboard.press('3');
    assert.equal(await p.evaluate(() => g.waiting?.op), 'skill');

    await load('rocket-garden');
    // Probe the same event path with native text inputs and editable descendants.
    const before = await state();
    await p.evaluate(() => {
      const probe = document.createElement('div');
      probe.id = 'edit-probes';
      // Do not resize the battlefield or let the mobile browser pan to
      // an editor that the test removes halfway through a scroll.
      probe.style.cssText='position:fixed;inset:0 auto auto 0;width:250px;z-index:20';
      probe.innerHTML = '<input><textarea></textarea><div contenteditable><span>edit</span></div>';
      document.querySelector('#app').prepend(probe);
    });
    for (const tag of ['input','textarea','[contenteditable]']) {
      const field = p.locator('#edit-probes ' + tag);
      await field.focus();
      await p.keyboard.press('End');
      await p.keyboard.type('mgv1as');
      const value = await field.evaluate(el => el.value ?? el.textContent);
      assert.match(value, /mgv1as/);
      assert.equal(await p.locator('dialog[open]').count(), 0);
      assert.equal(await state(), before);
    }
    await p.locator('#edit-probes').evaluate(el => {
      document.activeElement.blur();
      el.remove();
    });
    await p.evaluate(() => {
      const event = new KeyboardEvent('keydown', { key: '1', bubbles: true, isComposing: true });
      document.body.dispatchEvent(event);
    });
    assert.equal(await state(), before);
    console.log(browser.browserType().name(), browser.version(), '320x568 controls passed');
  } finally {
    await close();
  }
}

// Keep a real key down as it crosses the input lock and a player
// boundary. A second down event for that key is a browser auto-repeat.
async function held(browser, pace) {
  const {p,press,close}=await open(browser,320,568,{hasTouch:true,deviceScaleFactor:3});
  const down=key=>p.keyboard.down(key);
  const up=key=>p.keyboard.up(key);
  const state=()=>p.evaluate(()=>pack(g));
  try {
    await p.goto(url);
    await p.evaluate(pace=>{
      const s=voyageSeven([0,3,1,500,0,1,2,3],pace);
      action(s,['ready']); action(s,['enter',0]); start(s);
    },pace);
    await down('1');
    assert.ok(await p.evaluate(()=>busy));
    const once=await state();
    for(const key of ['r','e','m','g','v','a','p','?','2'])await down(key);
    for(let i=0;i<3;i++)await down('1');
    await p.waitForFunction(()=>!busy);
    for(const key of ['1','e','r','m','g','v','a','p','?','2'])await down(key);
    assert.equal(await state(),once);
    assert.ok(!await p.evaluate(()=>modal.open));
    if(pace) {
      await up('e');await down('e');
      await p.waitForFunction(()=>!busy);
    }
    assert.ok(await p.evaluate(()=>g.pass));
    const handoff=await state();
    await down('r'); await down('1');await down('e');
    assert.equal(await state(),handoff);
    await up('r');await down('r');
    assert.ok(!await p.evaluate(()=>g.pass));
    const next=await state();
    for(const key of ['1','e','r','m','g','v','a','p','?','2']){
      await down(key);await up(key);
    }
    assert.equal(await state(),next);
    assert.ok(!await p.evaluate(()=>modal.open));
    await p.reload();await press('resume');
    assert.equal(await state(),next);
    console.log(browser.browserType().name(),pace?'Turn-based':'Quick play','held keys across animation, handoff and reload passed');
  } finally {await close()}
}

(async () => {
  for (const type of [chromium, webkit]) {
    const browser = await type.launch(type===chromium?{args:metal}:{});
    try { await controls(browser); for(const pace of [0,1])await held(browser,pace); } finally { await browser.close(); }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
