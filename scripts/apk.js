/** Reads the version of an Android app from the APK file itself. Needs no other packages. */
const zlib = require('zlib');

const VERSION_CODE = 0x0101021b, VERSION_NAME = 0x0101021c; // attribute numbers fixed by Android

/** Finds one file in a ZIP archive and unpacks it. */
function unzip(archive, wanted) {
  let end = archive.length - 22;
  while (end >= 0 && archive.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error('This file is not an APK.');
  let at = archive.readUInt32LE(end + 16);
  for (let left = archive.readUInt16LE(end + 10); left > 0; left--) {
    const [method, size] = [archive.readUInt16LE(at + 10), archive.readUInt32LE(at + 20)];
    const [nameLength, extraLength, commentLength] = [28, 30, 32].map((offset) => archive.readUInt16LE(at + offset));
    if (archive.toString('utf8', at + 46, at + 46 + nameLength) === wanted) {
      const local = archive.readUInt32LE(at + 42);
      const start = local + 30 + archive.readUInt16LE(local + 26) + archive.readUInt16LE(local + 28);
      const data = archive.subarray(start, start + size);
      return method === 0 ? data : zlib.inflateRawSync(data);
    }
    at += 46 + nameLength + extraLength + commentLength;
  }
  throw new Error(`The APK has no ${wanted}.`);
}

/** The strings of Android's binary XML, stored as UTF-8 or UTF-16. */
function readStrings(xml, at) {
  const count = xml.readUInt32LE(at + 8), utf8 = (xml.readUInt32LE(at + 16) & 0x100) !== 0, start = at + xml.readUInt32LE(at + 20);
  return Array.from({ length: count }, (_, i) => {
    let from = start + xml.readUInt32LE(at + 28 + i * 4);
    if (utf8) {
      from += xml[from] & 0x80 ? 2 : 1; // length in characters, not needed
      const long = xml[from] & 0x80, length = long ? ((xml[from] & 0x7f) << 8) | xml[from + 1] : xml[from];
      from += long ? 2 : 1;
      return xml.toString('utf8', from, from + length);
    }
    const length = xml.readUInt16LE(from);
    return xml.toString('utf16le', from + 2, from + 2 + length * 2);
  });
}

function readVersion(apk) {
  const xml = unzip(apk, 'AndroidManifest.xml');
  let strings = [], numbers = [];
  for (let at = xml.readUInt16LE(2); at < xml.length; at += xml.readUInt32LE(at + 4)) {
    const type = xml.readUInt16LE(at);
    if (type === 0x0001) strings = readStrings(xml, at);
    if (type === 0x0180) numbers = Array.from({ length: (xml.readUInt32LE(at + 4) - 8) / 4 }, (_, i) => xml.readUInt32LE(at + 8 + i * 4));
    if (type !== 0x0102) continue;
    // The first element is <manifest>. It holds both values.
    const body = at + 16, found = {};
    for (let i = 0; i < xml.readUInt16LE(body + 12); i++) {
      const attribute = body + xml.readUInt16LE(body + 8) + i * xml.readUInt16LE(body + 10);
      found[numbers[xml.readUInt32LE(attribute + 4)]] = xml.readUInt32LE(attribute + 16);
    }
    if (!(VERSION_CODE in found) || !(VERSION_NAME in found)) break;
    return { versionCode: found[VERSION_CODE], versionName: strings[found[VERSION_NAME]] };
  }
  throw new Error('The APK does not say its version.');
}

module.exports = { readVersion };
