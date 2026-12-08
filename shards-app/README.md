# Shards (stand-alone app)

The Shards card game as its own Android app (`it.puglia.shards`), next to Out & Back.

- `web/`: the app's own start page `index.html` (friends list, updates, collection import, back button) and the game files of this Shards release (`games.js`, `room.js`, `shards.js`, `provinces.js`; shared with Out & Back, but Shards can be ahead). Pictures and map files come from `app/assets/sh` and `app/assets/map`; files in `web/sh/` replace those for the Shards app.
- `android/`: manifest and resources (name, icon). The Java code is Out & Back's (`app/src`); the package is renamed when the APK is packed (`aapt --rename-manifest-package it.puglia.shards`).
- `build.sh`: how the APK is put together.
- Releases: `dist/shards/` (`latest.json`, `Shards.apk`).
