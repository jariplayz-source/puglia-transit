#!/bin/sh
# obbuild.sh <out.apk>: Out & Back from the repo's app/ folder
set -e
R=${REPO:-/home/claude/puglia-transit}/app;J=/home/claude/apk/android-34.jar;B=$(mktemp -d)
mkdir -p $B/obj $B/gen
aapt package -f -m -J $B/gen -M $R/AndroidManifest.xml -S $R/res -I $J
javac -source 8 -target 8 -nowarn -Xlint:-options -encoding UTF-8 -cp $J -d $B/obj $(find $R/src $B/gen -name '*.java') > $B/javac.log 2>&1 || { cat $B/javac.log; echo "JAVA COMPILE FAILED"; exit 1; }
dalvik-exchange --dex --output=$B/classes.dex $B/obj
aapt package -f -M $R/AndroidManifest.xml -S $R/res -A $R/assets -I $J -F $B/unsigned.apk
(cd $B && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f 4 $B/unsigned.apk $B/aligned.apk
apksigner sign --ks /home/claude/apk/key.jks --ks-key-alias pt --ks-pass pass:pugliatransit --out "$1" $B/aligned.apk
rm -rf $B; ls -l "$1"
