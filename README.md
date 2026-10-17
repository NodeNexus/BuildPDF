# BuildPDF

A PDF app for Android that never uploads a file. This is its download page and the service that brings its updates.

**[Project page](https://nodenexus.github.io/BuildPDF/)** · **[Open the live app](https://buildpdf-5ui9.onrender.com)**

[![BuildPDF: the library, a document and the tools](https://nodenexus.github.io/BuildPDF/preview.png)](https://nodenexus.github.io/BuildPDF/)

## What it does

- Reads PDFs with zoom, search, bookmarks and night colours, and opens them where you stopped.
- Adds text, pictures and your signature, and fills in forms.
- Merges, splits, turns and shrinks documents, and sets or removes a password.
- Copies the text out of a scan or a photo.
- Works without the internet. The only thing it looks for online is a new version of itself.

## Run it

Version 0.1.0 is an early one: it cannot show documents or save results. Version 1.0.1 repairs that. The download page says which one it offers.

1. On your phone, open [the download page](https://buildpdf-5ui9.onrender.com) and tap **Download for Android**. You need Android 9 or newer.
2. Allow the installation from your browser when Android asks.

## Publish a new version

Put the signed file at `downloads/app-release.apk`, then let the script write `update.json`:

```bash
node scripts/generate-manifest.js --notes "What changed"
```

It reads the version from the file, so you cannot type a wrong one. Commit both files. [Render](https://render.com) publishes them by itself, and installed apps offer the update when its `versionCode` is higher than theirs.

## What is in update.json

| Field | Meaning |
|---|---|
| `versionCode` | a whole number that grows with every version |
| `versionName` | the version people see |
| `apkUrl` | where the app downloads the file |
| `sha256`, `size` | checksum and size of that file; the app refuses anything else |
| `releaseNotes` | what changed |

## Try the page on your computer

```bash
node scripts/serve.js
```

It has no packages to install.

## Tested

The tests compare `update.json` with the app file: version, size and checksum have to match.

```bash
npm test
```

## Good to know

- This repository holds the page and the finished app, not the source code of the app.
- Highlights and notes stay in the app. They are not written into the PDF.
- Keep the signing key safe and out of Git. Without it, installed apps cannot be updated.

## Licence

[MIT](LICENSE)
