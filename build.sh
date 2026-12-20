#!/usr/bin/env bash
# Build on Linux with JDK 17+ and Android SDK platform and build tools 36.
set -euo pipefail
cd "$(dirname "$0")"
SDK_ROOT="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/Android/Sdk}}"
BT="${BT:-$SDK_ROOT/build-tools/36.0.0}"
JAR="${JAR:-$SDK_ROOT/platforms/android-36/android.jar}"
KEYDIR="${APOLOGIA_KEY_DIR:-$HOME/.apologia-feed-signing}"
read -r code version < <(python3 - <<'VERSION'
from xml.etree import ElementTree
m=ElementTree.parse("AndroidManifest.xml").getroot()
print(*(m.get('{http://schemas.android.com/apk/res/android}version'+k) for k in ['Code','Name']))
VERSION
)
out="${1:-ApologiaSancta-$version.apk}"
[ -r "$JAR" ] && [ -x "$BT/aapt2" ] || { echo 'Android API 36 and Build Tools 36 required.';exit 1; }
expected="c3fb9b958c790ba59ed2584be0b1756e91d3e73b4c94642eb8b90dbf959027e9"
[ -s "$KEYDIR/local.p12" ] && [ -s "$KEYDIR/pass" ] || { echo 'Missing original signing material. No update created.' >&2;exit 1; }
actual="$(keytool -exportcert -keystore "$KEYDIR/local.p12" -storepass:file "$KEYDIR/pass" -alias sanctalocal | sha256sum | cut -d' ' -f1)"
[ "$actual" = "$expected" ] || { echo 'The signer differs from the Feed release key. No update created.' >&2;exit 1; }
umask 077
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/classes" "$work/dex"
"$BT/aapt2" compile --dir res -o "$work/res.zip"
"$BT/aapt2" link -0 mp4 -o "$work/base.apk" -I "$JAR" --manifest AndroidManifest.xml -A assets "$work/res.zip"
node tests/duel_bank.cjs >"$work/Duel.java"
java -m jdk.compiler/com.sun.tools.javac.Main -encoding UTF-8 -source 8 -target 8 -Xlint:-options \
  -bootclasspath "$BT/core-lambda-stubs.jar:$JAR" -d "$work/classes" "$work/Duel.java" $(find src -name '*.java' -type f)
"$BT/d8" --release --min-api 26 --lib "$JAR" --output "$work/dex" $(find "$work/classes" -type f -name '*.class')
python3 - "$work" <<'PY'
from pathlib import Path
import sys,zipfile
root=Path(sys.argv[1])
with zipfile.ZipFile(root/'base.apk','a',compression=zipfile.ZIP_DEFLATED) as z:
    for item in (root/'dex').glob('classes*.dex'):z.write(item,item.name)
PY
"$BT/zipalign" -f 4 "$work/base.apk" "$work/aligned.apk"
"$BT/apksigner" sign --ks "$KEYDIR/local.p12" --ks-key-alias sanctalocal \
 --ks-pass "file:$KEYDIR/pass" --v4-signing-enabled false --out "$work/signed.apk" "$work/aligned.apk"
"$BT/apksigner" verify --verbose --print-certs "$work/signed.apk"
"$BT/zipalign" -c 4 "$work/signed.apk"
"$BT/aapt" dump badging "$work/signed.apk" | grep -E "^(package|sdkVersion|targetSdkVersion|uses-permission|launchable-activity):"
"$BT/apksigner" verify --print-certs "$work/signed.apk" | grep -Fx "Signer #1 certificate SHA-256 digest: $expected" >/dev/null
"$BT/aapt" dump badging "$work/signed.apk" | grep -F "package: name='za.co.docheng.apologiasancta.feed' versionCode='$code' versionName='$version'" >/dev/null
cp "$work/signed.apk" "$out"
chmod 644 "$out"
sha256sum "$out"
