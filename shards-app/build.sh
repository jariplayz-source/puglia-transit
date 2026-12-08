#!/bin/sh
# usage: shbuild.sh <out.apk>   builds the stand-alone Shards app from the shared Java code and Shards' own assets
set -e
S=/home/claude/shards-apk;M=/home/claude/puglia-transit;J=/home/claude/apk/android-34.jar;B=$(mktemp -d)
rm -rf $S/src $S/assets;cp -r /home/claude/apk/src $S/src
mkdir -p $S/assets/map
cp /home/claude/shards-app/index.html $S/assets/
cp $M/games.js $M/room.js $M/shards.js $M/provinces.js $S/assets/
cp -r $M/sh $S/assets/sh
A=/home/claude/apk/assets/map;cp -r $A/fonts $A/sprites $A/maplibre-gl.js $A/maplibre-gl.css $A/style.js $A/style-dark.js $A/coast.js $A/MAPLIBRE-LICENSE.txt $S/assets/map/
mkdir -p $B/obj $B/gen
aapt package -f -m -J $B/gen -M $S/AndroidManifest.xml -S $S/res -I $J
javac -source 8 -target 8 -nowarn -Xlint:-options -encoding UTF-8 -cp $J -d $B/obj $(find $S/src $B/gen -name '*.java') 2>&1 | grep -v "^Note:" || true
dalvik-exchange --dex --output=$B/classes.dex $B/obj
aapt package -f -M $S/AndroidManifest.xml -S $S/res -A $S/assets -I $J -F $B/unsigned.apk --rename-manifest-package it.puglia.shards
(cd $B && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f 4 $B/unsigned.apk $B/aligned.apk
apksigner sign --ks /home/claude/apk/key.jks --ks-key-alias pt --ks-pass pass:pugliatransit --out "$1" $B/aligned.apk
rm -rf $B; ls -l "$1"
