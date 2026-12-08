# Shards (stand-alone app)

The Shards card game as its own Android app (`it.puglia.shards`), next to Out & Back.

- `web/index.html`: the app's own start page (friends list, updates, collection import, back button). The game itself is the same `games.js`, `room.js`, `shards.js` and `provinces.js` as Out & Back (in `app/assets`).
- `android/`: manifest and resources (name, icon). The Java code is Out & Back's (`app/src`); the package is renamed when the APK is packed (`aapt --rename-manifest-package it.puglia.shards`).
- `build.sh`: how the APK is put together.
- Releases: `dist/shards/` (`latest.json`, `Shards.apk`).
