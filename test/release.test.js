const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { readVersion } = require('../scripts/apk');
const { manifestFor } = require('../scripts/generate-manifest');

const root = path.join(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name));
const release = JSON.parse(read('update.json'));

// The app downloads the APK and then refuses it unless version, size and checksum are exactly these.
test('update.json describes the APK next to it', () => {
  const apk = read('downloads/app-release.apk');
  const { origin } = new URL(release.apkUrl);
  assert.deepEqual(release, manifestFor(apk, { domain: origin, notes: release.releaseNotes }));
});

test('the app can use the address', () => {
  const url = new URL(release.apkUrl);
  assert.equal(url.protocol, 'https:');
  assert.ok(fs.existsSync(path.join(root, url.pathname)), `${url.pathname} is not in this repository`);
});

test('a file that is not an APK is refused with a clear message', () => {
  assert.throws(() => readVersion(Buffer.from('hello')), /APK/);
});

test('every file the page uses is here', () => {
  const page = read('index.html').toString();
  const local = [...page.matchAll(/(?:href|src)="(?!https?:|#|\.\/")([^"]+)"/g)].map((match) => match[1]);
  assert.ok(local.length >= 6);
  for (const file of local) assert.ok(fs.existsSync(path.join(root, file)), `${file} is missing`);
});
