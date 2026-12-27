#!/bin/sh
# playpush.sh <bundle.aab> <versionName> <versionCode>: put the newest Play bundle on the 'play' branch (one commit, force-pushed, so history never grows).
set -e
A=$1; VN=$2; VC=$3; T=$(mktemp -d); R=${REPO:-/home/claude/puglia-transit}
cd $T && git init -q -b play && cp "$A" Shards-play.aab
printf '# Shards for Google Play\n\n`Shards-play.aab` is the newest bundle for the Play Console, signed with the upload key.\n\n- Version: %s (versionCode %s)\n- Upload it to the internal test track and roll it out.\n\nThis branch only ever holds the newest bundle.\n' "$VN" "$VC" > README.md
git add . && git -c user.name=jariplayz-source -c user.email=jariplayz-source@users.noreply.github.com commit -qm "Shards Play bundle $VN (versionCode $VC)"
git push -q -f "$(cd $R && git remote get-url github)" play
rm -rf $T
