#!/usr/bin/env node
/*
 * Layout check: makes sure nothing on the board is cut off on many phones and tablets.
 *
 *   npm run check:layout        (builds the app first, then runs this script)
 *
 * Needs Playwright with Chromium. It is preinstalled in Claude Code cloud sessions; elsewhere run
 * `npm i -D playwright && npx playwright install chromium` once (not added as a dependency to keep
 * CI and Docker builds small).
 *
 * Checks:
 *  1. Portrait on 15 emulated devices, with and without simulated safe areas (status bar, home
 *     indicator), in colour and in the black outline mode, with 3 Meldungen per team (two rows of
 *     chips after a tie): every button, score, chip and win counter lies fully inside its half.
 *  2. Landscape phones (both rotation directions): the board is rotated back to portrait and fully
 *     on screen; tablets stay in landscape; the points dialog fits.
 *  3. iPhone home-screen app bug: the page reports a height without the status bar – the board,
 *     the points dialog and the "Gleiche Meldung" screen still cover the real screen height.
 */
const { spawn } = require('node:child_process');
const path = require('node:path');
const http = require('node:http');

let playwright;
try {
  playwright = require('playwright');
} catch {
  console.error('Playwright not found. Run: npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}
const { chromium, devices } = playwright;

const PORT = 4179;
const URL = `http://127.0.0.1:${PORT}/`;
const root = path.resolve(__dirname, '..');

const PORTRAIT_DEVICES = [
  'iPhone SE', 'iPhone 12 Mini', 'iPhone 13', 'iPhone 15 Pro', 'iPhone 15 Pro Max',
  'Pixel 5', 'Pixel 7', 'Galaxy S8', 'Galaxy S9+', 'Galaxy S5', 'Moto G4', 'Nexus 5', 'Galaxy Note 3',
  'Galaxy Tab S4', 'iPad Mini',
];
// real safe areas in portrait [top, bottom]: Face-ID iPhones have a status bar + home indicator
const SAFE_AREAS = {
  'iPhone SE': [20, 0], 'iPhone 12 Mini': [50, 34], 'iPhone 13': [47, 34], 'iPhone 15 Pro': [59, 34],
  'iPhone 15 Pro Max': [59, 34], 'iPad Mini': [24, 20],
};

const problems = [];
const fail = (msg) => {
  problems.push(msg);
  console.log('  ✗ ' + msg);
};

function waitForServer(timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tryOnce = () => {
      http
        .get(URL, (res) => {
          res.resume();
          resolve();
        })
        .on('error', () => {
          if (Date.now() - start > timeoutMs) reject(new Error('vite preview did not start'));
          else setTimeout(tryOnce, 300);
        });
    };
    tryOnce();
  });
}

/**
 * Elements that are cut off: not fully inside their team half or inside any container between them
 * and the half that clips its content (overflow hidden/auto/scroll, e.g. the list of Meldungen).
 */
function clippedInHalves(page) {
  return page.evaluate(() => {
    const out = [];
    const inside = (r, b) => r.left >= b.left - 0.5 && r.right <= b.right + 0.5 && r.top >= b.top - 0.5 && r.bottom <= b.bottom + 0.5;
    for (const team of document.querySelectorAll('.team')) {
      for (const el of team.querySelectorAll('button, .team__total, .team__stats span, .team__wins, .chip')) {
        const r = el.getBoundingClientRect();
        let node = el.parentElement;
        let ok = inside(r, team.getBoundingClientRect());
        while (ok && node && node !== team) {
          const style = getComputedStyle(node);
          if (style.overflowX !== 'visible' || style.overflowY !== 'visible') ok = inside(r, node.getBoundingClientRect());
          node = node.parentElement;
        }
        if (!ok) out.push(`${team.dataset.testid}: ${el.textContent.trim().slice(0, 25)}`);
      }
    }
    return out;
  });
}

async function meld(page, team, name) {
  await page.getByTestId(`team-${team}`).getByRole('button', { name: 'Melden' }).click();
  await page.getByRole('button', { name, exact: true }).click();
}

async function checkPortrait(browser) {
  console.log('1. Portrait (15 devices × with/without safe areas × colour/black)');
  for (const dev of PORTRAIT_DEVICES) {
    for (const insets of [false, true]) {
      const ctx = await browser.newContext({ ...devices[dev] });
      const page = await ctx.newPage();
      await page.clock.install();
      await page.goto(URL);
      if (insets) {
        const [top, bottom] = SAFE_AREAS[dev] || [24, 0];
        await page.addStyleTag({ content: `.app-frame { --inset-top: ${top}px !important; --inset-bottom: ${bottom}px !important; }` });
      }
      for (const m of ['Vierblatt', 'Dreiblatt', 'Steck']) await meld(page, 0, m);
      for (const m of ['Dreiblatt', 'Steck', 'Vierblatt']) await meld(page, 1, m);
      // both have a Vierblatt → tie screen; choosing cards makes the chips longer ("Vierblatt bis König")
      await page.getByTestId('tie-0').getByRole('button', { name: 'Vierblatt bis Ass' }).click();
      await page.getByTestId('tie-1').getByRole('button', { name: 'Vierblatt bis König' }).click();
      for (const mode of ['colour', 'black']) {
        if (mode === 'black') {
          await page.clock.fastForward(31000);
          await page.waitForTimeout(1300);
        }
        const clipped = await clippedInHalves(page);
        const label = `${dev} ${insets ? 'with safe areas' : 'no safe areas'} ${mode}`;
        if (clipped.length) fail(`${label}: cut off ${clipped.join(', ')}`);
      }
      await ctx.close();
    }
  }
}

async function checkLandscape(browser) {
  console.log('2. Landscape (rotation back to portrait on phones)');
  const cases = [
    ['iPhone 13 landscape', 90, true], ['iPhone 13 landscape', 270, true], ['Pixel 7 landscape', 90, true],
    ['Galaxy S8 landscape', 270, true], ['iPad Mini landscape', 90, false],
  ];
  for (const [dev, angle, shouldRotate] of cases) {
    const ctx = await browser.newContext({ ...devices[dev] });
    const page = await ctx.newPage();
    const vp = devices[dev].viewport;
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: true,
      screenOrientation: { type: angle === 90 ? 'landscapePrimary' : 'landscapeSecondary', angle },
    });
    await page.goto(URL);
    await meld(page, 1, 'Dreiblatt');
    const label = `${dev} (${angle}°)`;
    const transform = await page.getByTestId('app-frame').evaluate((el) => el.style.transform || '');
    if (shouldRotate !== Boolean(transform)) fail(`${label}: rotation expected ${shouldRotate}, got "${transform}"`);
    const off = await page.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll('.tafel button, .team__total, .team__wins, .chip, .round')) {
        const r = el.getBoundingClientRect();
        if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) out.push(el.textContent.trim().slice(0, 15));
      }
      return out;
    });
    const clipped = await clippedInHalves(page);
    if (off.length || clipped.length) fail(`${label}: off screen ${off.join(', ')} / cut off ${clipped.join(', ')}`);
    await page.getByTestId('team-1').getByRole('button', { name: 'Punkte' }).click();
    const d = await page.getByRole('dialog').boundingBox();
    if (!(d.x >= 0 && d.y >= 0 && d.x + d.width <= vp.width + 0.5 && d.y + d.height <= vp.height + 0.5)) fail(`${label}: points dialog does not fit`);
    await ctx.close();
  }
}

async function checkIosStandalone(browser) {
  console.log('3. iPhone home-screen app (reported height without status bar)');
  for (const standalone of [true, false]) {
    const ctx = await browser.newContext({ ...devices['iPhone 15 Pro'], viewport: { width: 393, height: 793 }, screen: { width: 393, height: 852 } });
    if (standalone) await ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
    const page = await ctx.newPage();
    await page.goto(URL);
    const expected = standalone ? 852 : 793;
    const label = standalone ? 'home-screen app' : 'Safari';
    const board = (await page.getByTestId('tafel').boundingBox()).height;
    if (Math.abs(board - expected) > 0.5) fail(`${label}: board height ${board}, expected ${expected}`);
    await page.getByTestId('team-1').getByRole('button', { name: 'Punkte' }).click();
    const overlay = (await page.locator('.overlay').boundingBox()).height;
    if (Math.abs(overlay - expected) > 0.5) fail(`${label}: points overlay height ${overlay}, expected ${expected}`);
    await page.getByRole('button', { name: 'Schliessen' }).click();
    await meld(page, 0, 'Dreiblatt');
    await meld(page, 1, 'Dreiblatt');
    const tie = (await page.getByRole('dialog', { name: 'Gleiche Meldung' }).boundingBox()).height;
    if (Math.abs(tie - expected) > 0.5) fail(`${label}: "Gleiche Meldung" height ${tie}, expected ${expected}`);
    await ctx.close();
  }
}

(async () => {
  const server = spawn(process.execPath, [path.join(root, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(PORT), '--strictPort'], {
    cwd: root,
    stdio: 'ignore',
  });
  let browser;
  try {
    await waitForServer();
    browser = await chromium.launch();
    await checkPortrait(browser);
    await checkLandscape(browser);
    await checkIosStandalone(browser);
  } catch (e) {
    fail(`error: ${e.message}`);
  } finally {
    await browser?.close();
    server.kill();
  }
  if (problems.length) {
    console.log(`\n${problems.length} problem(s) found.`);
    process.exit(1);
  }
  console.log('\nLayout check passed: nothing cut off.');
})();
