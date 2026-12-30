#!/bin/sh
# shplay.sh <out.aab> <versionCode>: Shards for Google Play (Android App Bundle).
# Same code as shbuild.sh, but: targetSdk 36, no self-updater, no permissions Play would refuse or ask about,
# and the services Shards doesn't need left out. Signed with the upload key (alias pt).
set -e
OUT=$1; VC=${2:?versionCode}
R=${REPO:-/home/claude/puglia-transit};S=$R/shards-app;J=/home/claude/apk/android-34.jar;BT=/home/claude/apk/bundletool.jar
KS=${KS:-/home/claude/apk/key.jks}
B=$(mktemp -d); mkdir -p $B/obj $B/gen $B/assets/map $B/mod/manifest $B/mod/dex
VN=$(sed -n 's/.*android:versionName="\([^"]*\)".*/\1/p' $S/android/AndroidManifest.xml)
# --- manifest for Play ---
sed -e '/REQUEST_INSTALL_PACKAGES\|SEND_SMS\|SET_WALLPAPER\|ACTIVITY_RECOGNITION\|FOREGROUND_SERVICE_LOCATION\|FOREGROUND_SERVICE_DATA_SYNC\|FOREGROUND_SERVICE_REMOTE_MESSAGING\|REQUEST_IGNORE_BATTERY_OPTIMIZATIONS/d' \
    -e '/.LocationShareService\|\.UpdateJob\|\.DownloadService\|\.InstantService/d' \
    -e '/permission.FOREGROUND_SERVICE"/d' \
    -e "s/android:versionCode=\"[0-9]*\"/android:versionCode=\"$VC\"/" \
    -e 's/android:targetSdkVersion="[0-9]*"/android:targetSdkVersion="36"/' \
    -e 's/android:minSdkVersion="[0-9]*"/android:minSdkVersion="24"/' \
    $S/android/AndroidManifest.xml > $B/AndroidManifest.xml
# --- assets, with the self-updater switched off ---
cp $S/web/index.html $S/web/games.js $S/web/room.js $S/web/shards.js $S/web/provinces.js $S/web/puzzles.js $B/assets/
sed -i 's/async function checkUpdate(){/async function checkUpdate(){return;\/*play*\//' $B/assets/index.html
grep -q 'checkUpdate(){return;' $B/assets/index.html || { echo "updater not switched off"; exit 1; }
cp -r $R/app/assets/sh $B/assets/sh; cp -r $S/web/sh/. $B/assets/sh/
A=$R/app/assets/map;cp -r $A/fonts $A/sprites $A/maplibre-gl.js $A/maplibre-gl.css $A/style.js $A/style-dark.js $A/coast.js $A/MAPLIBRE-LICENSE.txt $B/assets/map/
# --- resources (proto format for the bundle) + R.java ---
aapt2 compile --dir $S/android/res -o $B/res.zip
aapt2 link --proto-format -o $B/base.apk -I $J --manifest $B/AndroidManifest.xml -A $B/assets \
  --java $B/gen --rename-manifest-package it.puglia.shards --min-sdk-version 24 --target-sdk-version 36 \
  --version-code $VC --version-name $VN --auto-add-overlay $B/res.zip
javac -source 8 -target 8 -nowarn -Xlint:-options -encoding UTF-8 -cp $J -d $B/obj $(find $R/app/src $B/gen -name '*.java') > $B/javac.log 2>&1 || { cat $B/javac.log; echo "JAVA COMPILE FAILED"; exit 1; }
dalvik-exchange --dex --output=$B/mod/dex/classes.dex $B/obj
# --- module layout: manifest/, dex/, res/, assets/, resources.pb ---
(cd $B && mkdir x && cd x && unzip -q ../base.apk && mv AndroidManifest.xml ../mod/manifest/ && mv resources.pb res assets ../mod/)
(cd $B/mod && zip -qr ../base.zip .)
rm -f "$OUT"
java -jar $BT build-bundle --modules=$B/base.zip --output="$OUT" 2>/dev/null
jarsigner -keystore $KS -storepass pugliatransit -keypass pugliatransit -sigalg SHA256withRSA -digestalg SHA-256 "$OUT" pt >/dev/null
rm -rf $B; ls -l "$OUT"
