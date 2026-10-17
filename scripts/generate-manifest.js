#!/usr/bin/env node
/**
 * Writes update.json for downloads/app-release.apk.
 *
 *   node scripts/generate-manifest.js --notes "What changed"
 *   node scripts/generate-manifest.js --notes "What changed" --domain https://my-app.onrender.com
 *
 * The version comes from the APK. Installed apps refuse a download whose version is not exactly
 * the one in update.json, so typing it by hand would only be a chance to get it wrong.
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { readVersion } = require('./apk');

const ROOT = path.resolve(__dirname, '..');

function manifestFor(apk, { domain, notes }) {
  return {
    ...readVersion(apk),
    apkUrl: `${domain.replace(/\/+$/, '')}/downloads/app-release.apk`,
    sha256: crypto.createHash('sha256').update(apk).digest('hex'),
    size: apk.length,
    releaseNotes: notes,
  };
}

function options(args) {
  const found = {};
  for (let i = 0; i < args.length; i += 2) {
    const name = args[i].replace(/^--/, '');
    if (!['notes', 'domain'].includes(name) || args[i + 1] === undefined) throw new Error('Use --notes "What changed", and --domain https://… if the address changed.');
    found[name] = args[i + 1];
  }
  return found;
}

if (require.main === module) {
  try {
    const file = path.join(ROOT, 'update.json');
    const old = JSON.parse(fs.readFileSync(file, 'utf8'));
    const given = options(process.argv.slice(2));
    const domain = given.domain ?? new URL(old.apkUrl).origin;
    if (!domain.startsWith('https://')) throw new Error('The address must start with https://, or the app will refuse it.');
    const apk = fs.readFileSync(path.join(ROOT, 'downloads', 'app-release.apk'));
    const next = manifestFor(apk, { domain, notes: given.notes ?? old.releaseNotes });
    fs.writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`);
    console.log(next);
    if (next.sha256 !== old.sha256 && next.versionCode <= old.versionCode) console.warn(`\nThe APK is build ${next.versionCode}, and build ${old.versionCode} was published before. Raise versionCode in the app, or nobody will be offered this update.`);
  } catch (error) {
    console.error(error.code === 'ENOENT' ? `Not found: ${error.path}` : error.message);
    process.exitCode = 1;
  }
}

module.exports = { manifestFor };
