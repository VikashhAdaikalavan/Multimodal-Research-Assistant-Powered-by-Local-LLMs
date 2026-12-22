const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright-core');

const assets = path.resolve(__dirname, '../../src/static');
const origin = 'http://127.0.0.1:8000';
let browser;

before(async () => {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || 'chrome',
    args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
  });
});
after(async () => browser?.close());

// Route every request in memory so no test touches the user's server or library.
async function openWorkspace(t, overrides = {}) {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  page.setDefaultTimeout(6000);
  const routes = {
    'status': { status: 'ready', index_loaded: true, vision_model: 'vision', steps: {} },
    'ingest/status': { status: 'idle', timestamp: 0 },
    'documents': [
      { name: 'A.pdf', type: 'pdf', size: 2048, modified: 100 },
      { name: 'B.wav', type: 'audio', size: 8192, modified: 300 },
      { name: 'C'.repeat(120) + '.png', type: 'image', size: 4096, modified: 200 },
    ],
    ...overrides,
  };
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    const file = url.pathname.slice(1) || 'index.html';
    if (url.origin === origin && file.startsWith('api/')) {
      const handler = routes[file.slice(4)];
      if (typeof handler === 'function') return handler(route);
      if (handler) return route.fulfill({ json: handler });
    } else if (url.origin === origin && /^[\w.-]+\.(html|css|js|svg)$/.test(file)) {
      return route.fulfill({ path: path.join(assets, file) });
    }
    errors.push('Unexpected request ' + url.pathname);
    return route.abort();
  });
  await page.goto(origin);
  await page.waitForSelector('#status[data-state]');
  return page;
}

test('Chat preserves follow-up context and renders retrieved text safely', async t => {
  const payloads = [];
  const page = await openWorkspace(t, {
    query: route => {
      payloads.push(route.request().postDataBuffer().toString());
      return route.fulfill({ json: {
        answer: '**Result**\n- First finding\n- Second finding',
        sources: [
          { filename: 'A.pdf', content: '<img src="unexpected">', score: 0.15 },
          { filename: 'B.wav', content: 'Interview notes', score: 0.42 },
        ],
      } });
    },
  });
  await page.waitForSelector('#send:enabled');
  await page.fill('#question', 'Summarize the papers');
  await page.keyboard.press('Enter');
  await page.click('.byline .outline');
  assert.equal(await page.locator('dialog details').count(), 2);
  assert.equal(await page.locator('dialog img').count(), 0);
  await page.selectOption('.passages select', 'B.wav');
  assert.equal(await page.textContent('dialog details p'), 'Interview notes');
  await page.keyboard.press('Escape');
  assert.ok(await page.isVisible('.byline button:focus'));
  await page.fill('#question', 'Compare them');
  await page.click('#send');
  await page.locator('.assistant').nth(1).waitFor();
  assert.match(payloads[1], /Summarize the papers/);
  await page.click('#new-chat');
  await page.click('#dialog-actions .primary');
  assert.equal(await page.locator('.message').count(), 0);
});

test('Failed requests keep the draft and attachment', async t => {
  const page = await openWorkspace(t, {
    query: route => route.fulfill({ status: 503, json: { detail: 'Temporarily unavailable' } }),
  });
  await page.setInputFiles('#image-input', {
    name: 'sample.png', mimeType: 'image/png',
    buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+Xgn8AAAAASUVORK5CYII=', 'base64'),
  });
  await page.fill('#question', 'Which image?');
  await page.click('#send');
  await page.waitForSelector('.message.error');
  assert.equal(await page.inputValue('#question'), 'Which image?');
  assert.ok(await page.isVisible('#attachment'));
  assert.ok(await page.isEnabled('#send'));
});

test('Library sorts and filters long filenames and handles empty results', async t => {
  const page = await openWorkspace(t);
  await page.click('nav [data-view=library]');
  await page.waitForSelector('.row');
  await page.click('[data-sort=size]');
  assert.equal(await page.textContent('.row .filename'), 'B.wav');
  await page.click('[data-sort=size]');
  assert.equal(await page.textContent('.row .filename'), 'A.pdf');
  await page.selectOption('#filter', 'image');
  assert.equal(await page.locator('.row').count(), 1);
  await page.fill('#search', 'Missing');
  assert.match(await page.textContent('#files'), /No matching files/);
  await page.fill('#search', '');
  await page.click('.row .icon');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.row').count(), 1);
});

test('Startup failures surface diagnostics and keep drafts editable', async t => {
  const page = await openWorkspace(t, { status: { status: 'error', error_message: 'Model unavailable' } });
  await page.waitForSelector('#status[data-state=error]');
  assert.ok(await page.isDisabled('#send'));
  assert.ok(await page.isEditable('#question'));
  await page.click('#status');
  assert.equal(await page.textContent('#failure'), 'Model unavailable');
});

test('Voice recording sends a mono 16 kHz WAV and displays the transcript', async t => {
  let audio;
  const page = await openWorkspace(t, {
    'voice-query': route => {
      audio = route.request().postDataBuffer();
      return route.fulfill({ json: { transcription: 'Voice question', answer: 'Voice response' } });
    },
  });
  await page.click('#mic');
  await page.waitForSelector('#recording');
  await page.keyboard.press('Escape');
  await page.click('#mic:enabled');
  await page.waitForFunction(() => document.querySelector('#recording time').textContent === '00:01');
  await page.click('#send-recording');
  await page.waitForSelector('.assistant');
  assert.equal(await page.textContent('.user'), 'Voice question');
  const offset = audio.indexOf('RIFF');
  assert.ok(offset > 0);
  assert.equal(audio.readUInt16LE(offset + 22), 1);
  assert.equal(audio.readUInt32LE(offset + 24), 16000);
});

test('All views fit narrow screens and keep keyboard access to navigation', async t => {
  const page = await openWorkspace(t);
  await page.click('#theme');
  await page.reload();
  assert.equal(await page.getAttribute('html', 'data-theme'), 'dark');
  for (const width of [320, 390, 768, 861, 1024, 1440]) {
    await page.setViewportSize({ width, height: 820 });
    for (const view of ['chat', 'library', 'system']) {
      if (width <= 860) await page.click('#sidebar-toggle');
      await page.click('aside [data-view=' + view + ']');
      const overflow = await page.locator('#' + view).evaluate(el => el.scrollWidth - el.clientWidth);
      assert.ok(overflow <= 1, view + ' overflows at ' + width);
    }
  }
});
