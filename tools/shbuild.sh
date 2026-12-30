#!/bin/sh
# shbuild.sh <out.apk>: the stand-alone Shards app (shared Java code, Shards' own page, manifest and icons)
set -e
R=${REPO:-/home/claude/puglia-transit};S=$R/shards-app;J=/home/claude/apk/android-34.jar;B=$(mktemp -d)
mkdir -p $B/obj $B/gen $B/assets/map
cp $S/web/index.html $S/web/games.js $S/web/room.js $S/web/shards.js $S/web/provinces.js $S/web/puzzles.js $B/assets/
cp -r $R/app/assets/sh $B/assets/sh; cp -r $S/web/sh/. $B/assets/sh/
A=$R/app/assets/map;cp -r $A/fonts $A/sprites $A/maplibre-gl.js $A/maplibre-gl.css $A/style.js $A/style-dark.js $A/coast.js $A/MAPLIBRE-LICENSE.txt $B/assets/map/
aapt package -f -m -J $B/gen -M $S/android/AndroidManifest.xml -S $S/android/res -I $J
javac -source 8 -target 8 -nowarn -Xlint:-options -encoding UTF-8 -cp $J -d $B/obj $(find $R/app/src $B/gen -name '*.java') > $B/javac.log 2>&1 || { cat $B/javac.log; echo "JAVA COMPILE FAILED"; exit 1; }
dalvik-exchange --dex --output=$B/classes.dex $B/obj
aapt package -f -M $S/android/AndroidManifest.xml -S $S/android/res -A $B/assets -I $J -F $B/unsigned.apk --rename-manifest-package it.puglia.shards
(cd $B && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f 4 $B/unsigned.apk $B/aligned.apk
apksigner sign --ks /home/claude/apk/key.jks --ks-key-alias pt --ks-pass pass:pugliatransit --out "$1" $B/aligned.apk
rm -rf $B; ls -l "$1"
