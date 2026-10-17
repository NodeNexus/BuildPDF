# The APK

`app-release.apk` is the file the page offers and the app downloads as an update.

To publish a new version:

1. Raise `versionCode` in the app. Android refuses an update with the same or a lower number.
2. Build the release APK in Android Studio, signed with the same key as before. With another key, Android refuses to install it over the old version.
3. Put it here as `app-release.apk`.
4. Run `node scripts/generate-manifest.js --notes "What changed"`. It reads the version from the APK and writes `update.json`.
5. Run `npm test`, then commit and push.
