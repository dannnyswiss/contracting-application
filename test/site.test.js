const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const app = require('../app');

const root = path.join(__dirname, '..');

let server;
let base;

before(async () => {
    server = app.listen(0);
    await new Promise(resolve => server.once('listening', resolve));
    base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

async function page() {
    return (await fetch(`${base}/`)).text();
}

test('serves the home page', async () => {
    assert.match(await page(), /Quality Comes Standard/);
});

test('every local file the page refers to is served', async () => {
    const refs = [...(await page()).matchAll(/(?:src|href|data-src)="(\.?\/[^"#]+)"/g)].map(m => m[1]);
    assert.ok(refs.length > 10);
    for (const ref of refs) {
        const response = await fetch(new URL(ref, `${base}/`));
        assert.strictEqual(response.status, 200, ref);
    }
});

test('the page publishes no email addresses or placeholder text', async () => {
    const html = await page();
    assert.doesNotMatch(html, /mailto:|[\w.]+@[\w.]+\.com/);
    assert.doesNotMatch(html, /lorem ipsum/i);
});

test('nothing on the page or in its readme names the original company or a client', async () => {
    const text = (await page()) + fs.readFileSync(path.join(root, 'README.md'), 'utf8');
    assert.doesNotMatch(text, /mwd|home ?depot|421-0448|39\.136/i);
});

test('no image carries camera or location data', () => {
    const folder = path.join(root, 'public', 'assets');
    for (const name of fs.readdirSync(folder)) {
        assert.ok(!fs.readFileSync(path.join(folder, name)).includes('Exif\0\0'), name);
    }
});

test('every image in the assets folder is used', async () => {
    const used = (await page()) + fs.readFileSync(path.join(root, 'public', 'css', 'styles.css'), 'utf8');
    for (const name of fs.readdirSync(path.join(root, 'public', 'assets'))) {
        assert.ok(used.includes(name), name);
    }
});
